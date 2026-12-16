#!/usr/bin/env python3
"""structure-atlas v2: write a course's atlas.js (the Atlas tab's data) from its
atlas_data.json. A course-side tool: the course runs it after changing its data
and commits both files; the page build never runs it.

    cd <course>/src
    python3 -I features/structure-atlas/gen_atlas.py                # atlas_data.json -> atlas.js
    python3 -I features/structure-atlas/gen_atlas.py --png DIR      # also one PNG per structure, to
                                                                    # check each drawing against its slide
    python3 -I features/structure-atlas/gen_atlas.py --data X.json --out Y.js

Needs RDKit (python3 -m pip install rdkit). Ported from DEENT src/gen_atlas.py
(955e7ba); what changed: the paths are arguments, the decks, the default deck and
exam and the course's name come from the data instead of the code, and atlas.js
holds data only (the Atlas's controls are the module's code).

atlas_data.json:

    {"course": "<the course's name, for the header comment>",
     "decks": {"<id>": {"short": "DPAW", "label": "<the deck, named for the legend>",
                        "fold"?: "<the folder's name>", "assignedNote"?: "<which slides are assigned>"}},
     "defaults"?: {"deck": "<deck id>", "exam": "Exam 1"},
     "boards": [{"id", "title", "intro", "note"?,
                 "sections": [{"label", "items": [ITEM, ...]}]}],
     "excluded"?: [{"item", "deck"?, "page", "quote"?, "source"?}]}

ITEM:

    {"key"          the name questions use (fg:, cmp:, option texts) and the guides' data-fg
     "name"         what the tile prints
     "smiles"       the structure, checked against PubChem and ChEMBL (verify_pubchem.py)
     "slide"        the deck page the drawing was checked against
     "tell"         what to look at, with its sources in parentheses: (slide 7; T 683-689)
     "eg"?          more taught facts ("Also in the lecture")
                    tell and eg are plain text, not HTML: the module writes them as text
                    (a "<" is refused; write "less than", or the character as it reads)
     "mark"?        SMARTS of the feature to shade (the Atlas's highlighter, --wash)
     "priority"?    core (default) | reference | verify
     "priority_reason"?, "priority_source"?
     "deck"?, "exam"?   default: "defaults" (a deck must be a key of "decks")
     "assigned"?    false: not on the assigned pages (the tile says so)
     "note"?        a drawing note (shown under Sources)
     "deeper"?      {"text", "sources": [{"cite", "url"}]}: beyond the lecture, never tested;
                    every url an https: address
     "lecture"?     {"smiles", "diff", "slide"?, "primary"?}: a lecture slide draws it otherwise;
                    with "discrepancy": {"lecture_shows", "verified_has", "where", "emphasized",
                    "changes_concept", "verified_diff"} the tile offers Compare structures.
                    lecture.smiles must be another structure than "smiles" (their canonical
                    isomeric SMILES differ), or the script stops: a comparison of a structure
                    with itself is not a slide that draws it otherwise
     "teaching"?    true: a teaching structure, not a drug record (verify_pubchem.py)
     "no_tile_cid"? on a teaching structure only ("teaching": true): a reason not to print
                    the PubChem CID of the record that holds it (verify_pubchem.py); a drug
                    always shows its CID, and the build step refuses a drug without one
     and the fields verify_pubchem.py --merge writes: pubchem_checked, pubchem_cid,
     chembl_id, chembl_rejected, chembl_checked, verification, verification_note,
     verification_date}

Drawings: RDKit SVG at one bond length, bonds in the page's text colour
(currentColor), heteroatoms in the page's --at-* colours, the shaded part in
--wash, so they read in light and dark mode. Every SVG is labelled with the
structure's name (aria-label); atlas.js also builds FGQ, the same drawings with a
neutral label and no shading, which is what a question shows before its answer
(the core's fgShow), so a drawing never names or points to its own answer.

Every structure is checked against its slide by eye before it ships (--png), and
its SMILES against PubChem and ChEMBL (verify_pubchem.py); this script draws only
what the data says.
"""
import json, os, re, sys
from rdkit import Chem, rdBase
from rdkit.Chem import rdDepictor
from rdkit.Chem.Draw import rdMolDraw2D

NEUTRAL = 'Chemical structure to identify'     # the label a question's drawing carries (FGQ)

# sentinel colours, replaced by CSS variables after drawing
_c = lambda r, g, b: (r / 255.0, g / 255.0, b / 255.0)
SENT = {
    'bond': _c(0, 0, 0),
    'O': _c(204, 0, 1), 'N': _c(0, 0, 205), 'S': _c(204, 204, 2),
    'P': _c(153, 0, 156), 'X': _c(0, 153, 4), 'B': _c(153, 102, 5),
    'wash': _c(254, 204, 205),
}
HEX = lambda c: '#%02X%02X%02X' % tuple(int(round(v * 255)) for v in c)
CSS = {HEX(SENT['bond']): 'currentColor', HEX(SENT['O']): 'var(--at-o)',
       HEX(SENT['N']): 'var(--at-n)', HEX(SENT['S']): 'var(--at-s)',
       HEX(SENT['P']): 'var(--at-p)', HEX(SENT['X']): 'var(--at-x)',
       HEX(SENT['B']): 'var(--at-s)', HEX(SENT['wash']): 'var(--wash)'}
ELEM = {8: 'O', 7: 'N', 16: 'S', 15: 'P', 9: 'X', 17: 'X', 35: 'X', 53: 'X', 5: 'B'}


def draw(smiles, mark=None, label='Chemical structure'):
    mol = Chem.MolFromSmiles(smiles)
    if mol is None:
        raise ValueError('bad SMILES: ' + smiles)
    rdDepictor.SetPreferCoordGen(True)
    rdDepictor.Compute2DCoords(mol)
    d = rdMolDraw2D.MolDraw2DSVG(-1, -1, -1, -1, True)  # sized to the molecule; labels as <text>
    o = d.drawOptions()
    o.fixedBondLength = 24                          # every structure at one scale
    o.clearBackground = False
    o.bondLineWidth = 1.6
    o.minFontSize = 11
    o.padding = 0.06
    o.flagCloseContactsDist = -1                    # no red close-contact boxes
    o.addStereoAnnotation = False
    pal = {-1: SENT['bond'], 6: SENT['bond'], 1: SENT['bond']}
    for z, k in ELEM.items():
        pal[z] = SENT[k]
    o.updateAtomPalette(pal)
    hl_atoms, hl_bonds = [], []
    if mark:
        patt = Chem.MolFromSmarts(mark)
        if patt is None:
            raise ValueError('bad mark SMARTS: ' + mark)
        for match in mol.GetSubstructMatches(patt):
            hl_atoms += list(match)
        hl_atoms = sorted(set(hl_atoms))
        for b in mol.GetBonds():
            if b.GetBeginAtomIdx() in hl_atoms and b.GetEndAtomIdx() in hl_atoms:
                hl_bonds.append(b.GetIdx())
        if not hl_atoms:
            raise ValueError('mark matched nothing: %s in %s' % (mark, smiles))
    rdMolDraw2D.PrepareAndDrawMolecule(
        d, mol, highlightAtoms=hl_atoms, highlightBonds=hl_bonds,
        highlightAtomColors={i: SENT['wash'] for i in hl_atoms},
        highlightBondColors={i: SENT['wash'] for i in hl_bonds})
    d.FinishDrawing()
    svg = d.GetDrawingText()
    svg = re.sub(r'<\?xml[^>]*\?>\s*', '', svg)
    svg = re.sub(r'<!-- END OF HEADER -->\s*', '', svg)
    svg = re.sub(r"<rect[^>]*style='opacity:1.0;fill:#FFFFFF[^>]*>\s*</rect>\s*", '', svg)
    for hexc, css in CSS.items():
        svg = svg.replace(hexc, css).replace(hexc.lower(), css)
    left = re.findall(r'#[0-9A-Fa-f]{6}', svg)
    if left:
        raise ValueError('unmapped colour(s) %s in drawing of %s' % (sorted(set(left)), smiles))
    svg = re.sub(r"width='(\d+)px' height='(\d+)px'", r"width='\1' height='\2'", svg, count=1)
    svg = svg.replace('<svg ', '<svg role="img" aria-label="%s" ' % label.replace('"', '').replace('<', '').replace('&', 'and'), 1)
    svg = re.sub(r'(\d+\.\d)\d+', r'\1', svg)            # coordinates to 0.1 px
    svg = re.sub(r"<!--.*?-->", '', svg, flags=re.S)
    svg = re.sub(r"\s+class='[^']*'", '', svg)               # RDKit's per-element classes
    svg = re.sub(r"style='([^']*)'", _short_style, svg)       # keep only what draws
    svg = re.sub(r" (version|baseProfile|xml:space|xmlns:rdkit|xmlns:xlink)='[^']*'", '', svg)
    return re.sub(r'\s*\n\s*', ' ', svg).strip(), mol


KEEP = ('fill', 'stroke', 'stroke-width', 'font-size', 'text-anchor')


def _short_style(m):
    """RDKit writes the same long style on every bond; keep the properties that
    change the drawing and write them as presentation attributes."""
    props = dict(p.split(':', 1) for p in m.group(1).split(';') if ':' in p)
    out = []
    for k in KEEP:
        v = props.get(k)
        if v is None:
            continue
        if k == 'stroke-width':
            v = v.replace('px', '')
            if v in ('0', '0.0'):
                continue
        out.append("%s='%s'" % (k, v))
    if props.get('font-size'):
        out.append("font-family='sans-serif'")
    return ' '.join(out)


PRIORITIES = ('core', 'reference', 'verify')


def canonical(smiles):
    """RDKit's canonical isomeric SMILES: one string per structure, however the SMILES is written"""
    m = Chem.MolFromSmiles(smiles)
    if m is None:
        raise ValueError('bad SMILES: ' + smiles)
    return Chem.MolToSmiles(m)


def arg(name, default):
    if name not in sys.argv:
        return default
    i = sys.argv.index(name)
    if i + 1 >= len(sys.argv) or sys.argv[i + 1].startswith('--'):
        sys.exit('gen_atlas.py: %s needs a value (%s PATH)' % (name, name))
    return sys.argv[i + 1]


def need(obj, field, where, kind=None):
    """obj[field], or a ValueError that names what is missing and where."""
    if not isinstance(obj, dict) or field not in obj or obj[field] in (None, ''):
        raise ValueError('%s has no "%s"' % (where, field))
    v = obj[field]
    if kind is not None and not isinstance(v, kind):
        raise ValueError('"%s" of %s must be %s' % (field, where, {list: 'a list', dict: 'an object', str: 'text'}.get(kind, kind)))
    return v


def https(url):
    from urllib.parse import urlparse
    u = urlparse(str(url))
    return u.scheme == 'https' and bool(u.netloc) and not re.search(r'[\s"<>]', str(url))


def build(data, png_dir=None):
    """The atlas.js text for this data (raises ValueError on bad data)."""
    decks = data.get('decks') or {}
    if not isinstance(decks, dict) or not decks:
        raise ValueError('"decks" must name at least one deck: {"<id>": {"short", "label"}}')
    for dk, dv in decks.items():
        if not isinstance(dv, dict) or not dv.get('short') or not dv.get('label'):
            raise ValueError('deck %s needs "short" and "label"' % dk)
    dflt = data.get('defaults') or {}
    d_deck, d_exam = dflt.get('deck', next(iter(decks))), dflt.get('exam', 'Exam 1')
    if d_deck not in decks:
        raise ValueError('defaults.deck %s is not one of the decks' % d_deck)
    if png_dir:
        os.makedirs(png_dir, exist_ok=True)
        from rdkit.Chem import Draw
    boards, fg, cmp, seen, bids, names = [], {}, {}, set(), set(), {}
    n = 0
    for bi, b in enumerate(need(data, 'boards', 'atlas_data.json', list)):
        bid = need(b, 'id', 'board %d' % (bi + 1))
        if bid in bids:
            raise ValueError('duplicate board id ' + bid)
        bids.add(bid)
        for f in ('title', 'intro'):
            need(b, f, 'board ' + bid)
        secs = []
        for si, s in enumerate(need(b, 'sections', 'board ' + bid, list)):
            items = []
            need(s, 'label', 'board %s section %d' % (bid, si + 1))
            for ii, it in enumerate(need(s, 'items', 'board %s section %d' % (bid, si + 1), list)):
                k = need(it, 'key', 'board %s section %d item %d' % (bid, si + 1, ii + 1))
                for f in ('name', 'smiles', 'slide', 'tell'):
                    need(it, f, k)
                for f in ('tell', 'eg'):
                    if '<' in str(it.get(f, '')):
                        raise ValueError('%s of %s has a "<": tell and eg are plain text, not HTML' % (f, k))
                names[k.lower()] = k
                names[re.sub(r'<[^>]+>', '', str(it['name'])).strip().lower()] = k
                if k in seen:
                    raise ValueError('duplicate key ' + k)
                seen.add(k)
                pr = it.get('priority', 'core')
                if pr not in PRIORITIES:
                    raise ValueError('priority of %s must be one of %s' % (k, PRIORITIES))
                deck = it.get('deck', d_deck)
                if deck not in decks:
                    raise ValueError('deck of %s is %s, which "decks" does not name' % (k, deck))
                lec = it.get('lecture')
                if lec and not it.get('discrepancy'):
                    raise ValueError('%s has a lecture drawing but no "discrepancy" saying how it differs' % k)
                if lec:
                    need(lec, 'smiles', k + ' lecture')
                    need(lec, 'diff', k + ' lecture')
                    need(it['discrepancy'], 'verified_diff', k + ' discrepancy')
                    # the two drawings of a comparison are two structures, however each SMILES is written
                    lcan, vcan = canonical(lec['smiles']), canonical(it['smiles'])
                    if lcan == vcan:
                        raise ValueError('%s: its lecture drawing (lecture.smiles) is the same structure as its verified '
                                         'one (smiles), canonical SMILES %s; a comparison needs a slide that draws it otherwise'
                                         % (k, lcan))
                if lec and lec.get('primary', True):
                    # the lecture's only drawing differs from the drug: it is the
                    # primary picture, with the verified structure beside it
                    fg[k], mol = draw(lec['smiles'], it.get('mark'), it['name'] + ' (as drawn in lecture)')
                elif lec:
                    # another lecture slide draws it correctly: that drawing (the
                    # verified SMILES) is primary; the differing slide is compared
                    fg[k], mol = draw(it['smiles'], it.get('mark'), it['name'])
                else:
                    fg[k], mol = None, None
                if lec:
                    lsvg, _ = draw(lec['smiles'], lec['diff'], it['name'] + ' (lecture drawing)')
                    vsvg, _ = draw(it['smiles'], it['discrepancy']['verified_diff'], it['name'] + ' (verified drug structure)')
                    cmp[k] = {'lecture': lsvg, 'verified': vsvg, 'slide': lec.get('slide', it['slide']),
                              'lecture_cid': lec.get('pubchem_cid'), 'lecture_title': lec.get('pubchem_title'),
                              'primary': 'lecture' if lec.get('primary', True) else 'verified',
                              # canonical isomeric SMILES (RDKit) of each drawing: the build step
                              # refuses a comparison whose two are equal
                              'lecture_smiles': lcan, 'verified_smiles': vcan}
                if fg[k] is None:
                    fg[k], mol = draw(it['smiles'], it.get('mark'), it['name'])
                if png_dir:
                    Draw.MolToFile(mol, os.path.join(png_dir, k.replace('/', '_').replace(' ', '_') + '.png'), size=(500, 380))
                meta = {'priority': pr, 'reason': it.get('priority_reason', ''),
                        'verification': it.get('verification', ''), 'chembl': it.get('chembl_id', ''),
                        'pubchem': it.get('pubchem_cid', ''),
                        # the date of the check only when the check ran (verify_pubchem.py --merge)
                        'checked': it.get('verification_date', '') if it.get('pubchem_checked') is True else '',
                        'exam': it.get('exam', d_exam), 'deck': deck,
                        'psrc': it.get('priority_source', ''), 'vnote': it.get('verification_note', ''),
                        'note': it.get('note', ''),
                        'assigned': it.get('assigned', True)}
                if isinstance(it.get('chembl_checked'), bool):
                    # whether verify_pubchem.py read the item's ChEMBL record (DEENT's own data,
                    # written before the field existed, has none)
                    meta['chemblChecked'] = it['chembl_checked']
                if it.get('deeper'):
                    dp = it['deeper']
                    if not isinstance(dp, dict) or not dp.get('text') or not isinstance(dp.get('sources'), list) or not dp['sources'] or \
                            not all(isinstance(x, dict) and x.get('cite') and x.get('url') for x in dp['sources']):
                        raise ValueError('deeper of %s needs text and sources with cite and url' % k)
                    for x in dp['sources']:
                        if not https(x['url']):
                            raise ValueError('deeper of %s: the source address %s is not an https: address' % (k, x['url']))
                    meta['deeper'] = {'text': dp['text'], 'sources': [{'cite': x['cite'], 'url': x['url']} for x in dp['sources']]}
                if lec:
                    d = it['discrepancy']
                    meta['discrepancy'] = {kk: d[kk] for kk in ('lecture_shows', 'verified_has', 'where', 'emphasized', 'changes_concept') if kk in d}
                items.append({'plain': k, 'n': it['name'], 't': it['tell'],
                              'e': it.get('eg', ''), 'slide': it['slide'], 'meta': meta})
                n += 1
            secs.append({'label': s['label'], 'items': items})
        boards.append({'id': b['id'], 'title': b['title'], 'intro': b['intro'],
                       'note': b.get('note', ''), 'sections': secs})
    excl = data.get('excluded') or []
    for x in excl:
        if not isinstance(x, dict) or not x.get('item') or 'page' not in x:
            raise ValueError('every "excluded" entry needs "item" and "page"')
        hit = names.get(re.sub(r'<[^>]+>', '', str(x['item'])).strip().lower())
        if hit:
            raise ValueError('%s is excluded ("excluded": %s) but is also a tile' % (hit, x['item']))
        if x.get('deck', d_deck) not in decks:
            raise ValueError('excluded %s names deck %s, which "decks" does not name' % (x['item'], x.get('deck')))
    course = str(data.get('course', '')).replace('*/', '')
    dumps = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    js = ('/* Atlas of drawn structures%s. GENERATED by features/structure-atlas/gen_atlas.py\n'
          '   (RDKit %s) from atlas_data.json: edit that and rerun; do not edit this file by hand.\n'
          '   The structure-atlas module draws its controls; FGQ (neutral label, no shading) is\n'
          '   what a question shows before its answer. */\n'
          'const ATLAS = (() => {\n'
          '  const BOARDS = %s;\n'
          '  const FG = %s;\n'
          '  const CMP = %s;\n'
          '  const EXCLUDED = %s;\n'
          '  const DECKS = %s;\n'
          '  const FGQ = {};\n'
          '  for (const k in FG) FGQ[k] = FG[k].replace(/aria-label="[^"]*"/, \'aria-label="%s"\').replace(/<[^>]*var\\(--wash\\)[^>]*>(<\\/[a-z]+>)?/g, \'\');\n'
          '  const ITEM = {};\n'
          '  for (const b of BOARDS) for (const s of b.sections) for (const it of s.items) ITEM[it.plain] = it;\n'
          '  return {boards: BOARDS, FG, FGQ, CMP, EXCLUDED, decks: DECKS, item: k => ITEM[k] || null};\n'
          '})();\n'
          'const FG = ATLAS.FG, FGQ = ATLAS.FGQ;\n') % (
        (' for ' + course) if course else '', rdBase.rdkitVersion,
        dumps(boards), dumps(fg), dumps(cmp),
        dumps([{'item': x['item'], 'deck': x.get('deck', d_deck), 'page': x['page']} for x in excl]),
        dumps({k: {kk: v[kk] for kk in ('short', 'label', 'fold', 'assignedNote') if v.get(kk)} for k, v in decks.items()}),
        NEUTRAL)
    return js, n, len(boards), len(cmp)


def main():
    data_path = arg('--data', 'atlas_data.json')
    out_path = arg('--out', 'atlas.js')
    png_dir = arg('--png', None)
    try:
        with open(data_path, encoding='utf-8') as f:
            data = json.load(f)
    except (OSError, ValueError) as e:
        sys.exit('gen_atlas.py: cannot read %s: %s' % (data_path, e))
    if not isinstance(data, dict):
        sys.exit('gen_atlas.py: %s is not a JSON object' % data_path)
    try:
        js, n, nb, nc = build(data, png_dir)
    except ValueError as e:
        sys.exit('gen_atlas.py: %s' % e)
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print('wrote %s: %d structures on %d boards, %d lecture/verified comparisons (%d KB)' % (
        out_path, n, nb, nc, len(js) // 1024))


if __name__ == '__main__':
    main()
