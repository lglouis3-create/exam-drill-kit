/* structure-atlas build step: the course's Atlas data (atlas.js, written by gen_atlas.py),
   its "See it on the structure" figures (exfig.js, by gen_exfig.py, optional) and the
   places that use them, checked before anything is written. DEENT's src/atlas_check.js
   (955e7ba) rules, on what gen_atlas.py puts in each item's `meta`:
   - the Atlas is on (course.js atlas: true) and ATLAS has boards, every section a list of
     items, every item the generator's `meta` (a priority of core, reference or verify;
     a deck that ATLAS.decks names; `assigned` true or false), a drawing in FG, and in FGQ
     the same drawing with nothing that names or points to its answer: every aria-label
     and every <title> "Chemical structure to identify", no shading, and neither the
     item's key nor its name (in full or before " (") anywhere in it, ids and class names
     included;
   - rule 1, verification (verify_pubchem.py --merge): every item has the date of its
     PubChem check (`checked`), a status of exact, exact-pubchem, stereo-unspecified,
     tautomer or teaching-structure (no mismatch, not-found, salt-or-form or
     stereo-differs), a PubChem CID unless it is a teaching structure, a ChEMBL id
     (CHEMBL<digits>) when it is exact (the Atlas, PubChem and ChEMBL keys agree) and
     when it is stereo-unspecified or a tautomer that was cross-checked with ChEMBL
     (`chemblChecked`, from verify_pubchem.py's chembl_checked; both statuses can come
     from PubChem alone; data written before that field, as DEENT's is, has none, and
     is held to DEENT's rule, a ChEMBL id for all three), and a note (`vnote`) when it
     is not exact;
   - every "Deeper understanding" has its text and at least one source with a citation and
     an https: address;
   - rule 2: no excluded item (ATLAS.EXCLUDED) is a tile, by key or by name;
   - rule 3: every comparison (CMP) belongs to an item that says how the drawings differ
     (`discrepancy`, which the generator writes only for an item with a lecture drawing),
     and every such item has one; it has a lecture drawing labelled "(lecture drawing)"
     and a verified drawing labelled "(verified drug structure)", the two are not the
     same drawing, and the canonical isomeric SMILES the generator records for each
     (`lecture_smiles`, `verified_smiles`) are there and differ, so two drawings of one
     structure are refused however differently they were drawn;
   - rule 4: no question shows (fg), compares (cmp) or, through its options, compares
     (the core's cmpNames: a question without cmp whose every option names an Atlas
     structure gets them side by side) a reference-only or unverified structure; names
     are resolved as the core's fgKey does (an FG key, else the index built in FG's own
     order, first word included); options are a comparison only when there are two or
     more of them, as the core's cmpStrip draws none for one; an explicit `cmp` is read
     entry by entry, as DEENT's rule reads it. A question that should not draw its
     options side by side sets `cmp: []`;
   - rule 7: no scored question (not lowYield) shows (fg) or compares (cmp) a structure
     that is not on the assigned pages (assigned: false), as DEENT's rule reads; the
     comparison the core builds from the options is not held to this rule (FEATURES.md
     structure-atlas, Known issues);
   - every <span class="g2-mol" data-fg="KEY"> in Guides, Tell apart or Reference
     names a structure the Atlas draws;
   - every question EXFIG_DATA names exists, has an explanation (`teach`) to put the
     figure in, and its figure exists. */
const errs = [];
const LIM = 8;
const say = m => errs.push(m);
const NEUTRAL = 'Chemical structure to identify';
const STATUSES = ['exact', 'exact-pubchem', 'stereo-unspecified', 'tautomer', 'teaching-structure'];
const CHEMBL_IF_CHECKED = ['stereo-unspecified', 'tautomer'];   // exact always has its ChEMBL record
const CHEMBL_ID = /^CHEMBL\d+$/;
const plainOf = s => String(s || '').replace(/<[^>]+>/g, '').trim();
const unlabel = s => String(s || '').replace(/\saria-label="[^"]*"/g, '').replace(/<[^>]*var\(--wash\)[^>]*>(<\/[a-z]+>)?/g, '');
if(typeof COURSE !== 'undefined' && COURSE.atlas === false) say('course.js has atlas: false; the module enhances the Atlas tab, so set atlas: true');
const A = typeof ATLAS === 'undefined' ? null : ATLAS;
const items = [];
if(!A || !Array.isArray(A.boards) || !A.boards.length) say('ATLAS has no boards: write atlas.js with features/structure-atlas/gen_atlas.py from atlas_data.json');
else {
  const decks = A.decks && typeof A.decks === 'object' ? A.decks : null;
  if(!decks) say('ATLAS.decks is missing: atlas.js was not written by features/structure-atlas/gen_atlas.py');
  if(!A.FG || !A.FGQ) say('ATLAS has no FG or no FGQ: atlas.js was not written by features/structure-atlas/gen_atlas.py');
  const seen = new Set();
  const item = (b, it) => {
    const k = it && it.plain;
    if(typeof k !== 'string' || !k){ say(`board ${b.id} has an item without a key`); return; }
    if(seen.has(k)) say(`the key "${k}" is used twice`);
    seen.add(k); items.push(it);
    const m = it.meta;
    if(!m || typeof m !== 'object'){ say(`"${k}" has no meta: atlas.js was not written by features/structure-atlas/gen_atlas.py`); return; }
    if(!['core', 'reference', 'verify'].includes(m.priority)) say(`"${k}" has priority ${JSON.stringify(m.priority)}, not core, reference or verify`);
    if(decks && !decks[m.deck]) say(`"${k}" names the deck ${JSON.stringify(m.deck)}, which ATLAS.decks does not have`);
    if(typeof m.assigned !== 'boolean') say(`"${k}" has assigned ${JSON.stringify(m.assigned)}, not true or false`);
    if(it.slide === undefined || it.slide === '') say(`"${k}" has no slide`);
    // rule 1: the PubChem and ChEMBL check, as verify_pubchem.py --merge writes it
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(m.checked || ''))) say(`"${k}" has no date of a PubChem check: run features/structure-atlas/verify_pubchem.py --merge, then gen_atlas.py`);
    if(!STATUSES.includes(m.verification)) say(`"${k}" has the verification status ${JSON.stringify(m.verification)}, not one of ${STATUSES.join(', ')}`);
    else {
      if(m.verification !== 'teaching-structure' && !/^\d+$/.test(String(m.pubchem || ''))) say(`"${k}" is a drug (${m.verification}) without a PubChem CID`);
      const chembl = CHEMBL_ID.test(String(m.chembl || ''));
      if(m.chemblChecked !== undefined && typeof m.chemblChecked !== 'boolean') say(`"${k}" has chemblChecked ${JSON.stringify(m.chemblChecked)}, not true or false`);
      if(m.verification === 'exact' && !chembl) say(`"${k}" is exact, which means its ChEMBL record agrees with the Atlas and PubChem, but has no ChEMBL id (CHEMBL and digits)`);
      if(CHEMBL_IF_CHECKED.includes(m.verification) && !chembl){
        if(m.chemblChecked === true) say(`"${k}" is ${m.verification} and was cross-checked with ChEMBL (chembl_checked) but has no ChEMBL id (CHEMBL and digits)`);
        else if(m.chemblChecked === undefined) say(`"${k}" is ${m.verification} without a ChEMBL id, and its data does not say whether ChEMBL was cross-checked: run features/structure-atlas/verify_pubchem.py --merge, which writes chembl_checked, then gen_atlas.py`);
      }
      if(m.verification !== 'exact' && !String(m.vnote || '').trim()) say(`"${k}" is ${m.verification}, not exact, without a note (vnote) saying why`);
    }
    if(m.deeper !== undefined){
      const d = m.deeper;
      if(!d || typeof d.text !== 'string' || !d.text.trim() || !Array.isArray(d.sources) || !d.sources.length ||
         d.sources.some(x => !x || !String(x.cite || '').trim() || !/^https:\/\/[^\s"<>]+$/.test(String(x.url || ''))))
        say(`"${k}": Deeper understanding needs its text and at least one source with a citation and an https: address`);
    }
    const svg = A.FG && A.FG[k], q = A.FGQ && A.FGQ[k];
    if(typeof svg !== 'string' || !/^<svg[\s>]/.test(svg)) say(`"${k}" has no drawing in FG`);
    if(typeof q !== 'string' || !/^<svg[\s>]/.test(q)) { say(`"${k}" has no drawing in FGQ`); return; }
    const labs = [...q.matchAll(/aria-label="([^"]*)"/g)].map(x => x[1]);
    if(!labs.length || labs.some(l => l !== NEUTRAL)) say(`FGQ "${k}" is labelled ${JSON.stringify(labs.find(l => l !== NEUTRAL) || '')}, not "${NEUTRAL}": a question's drawing would name its answer`);
    const titles = [...q.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/g)].map(x => x[1].trim());
    if(titles.some(t => t && t !== NEUTRAL)) say(`FGQ "${k}" has the title ${JSON.stringify(titles.find(t => t && t !== NEUTRAL))}: a question's drawing would name its answer`);
    if(/var\(--wash\)/.test(q)) say(`FGQ "${k}" keeps its shading: a question's drawing would point to its answer`);
    const full = plainOf(it.n), low = q.toLowerCase();
    for(const nm of new Set([k, full, full.split(' (')[0].trim()]))
      if(nm.length > 2 && low.includes(nm.toLowerCase())) say(`FGQ "${k}" contains "${nm}" (in a label, a title, an id, a class name or its text): a question's drawing would name its answer`);
  };
  A.boards.forEach((b, bi) => {
    if(!b || typeof b.id !== 'string' || !b.id || !Array.isArray(b.sections)){ say(`board ${bi + 1} has no id or sections`); return; }
    b.sections.forEach((s, si) => {
      if(!s || typeof s !== 'object' || !Array.isArray(s.items)){ say(`board ${b.id}: section ${si + 1} is not {label, items: [...]}`); return; }
      s.items.forEach(it => item(b, it));
    });
  });
  // rule 2: what the professor excluded is not a tile
  for(const x of Array.isArray(A.EXCLUDED) ? A.EXCLUDED : []){
    const name = plainOf(x && x.item).toLowerCase();
    if(!name){ say('an EXCLUDED entry has no item'); continue; }
    const hit = items.find(it => it.plain.toLowerCase() === name || plainOf(it.n).toLowerCase() === name);
    if(hit) say(`"${hit.plain}" is a tile, but ATLAS.EXCLUDED lists it as left out on the professor's instruction`);
  }
  // rule 3: comparisons
  const CMP = A.CMP && typeof A.CMP === 'object' ? A.CMP : {};
  for(const k of Object.keys(CMP)){
    const it = items.find(x => x.plain === k), c = CMP[k];
    if(!it) say(`CMP "${k}" is not an Atlas item`);
    else if(!it.meta || !it.meta.discrepancy) say(`CMP "${k}" belongs to an item without a lecture drawing (no discrepancy saying how the drawings differ)`);
    if(!c || !/^<svg[\s>]/.test(c.lecture || '') || !/^<svg[\s>]/.test(c.verified || '')){ say(`CMP "${k}" needs a lecture and a verified drawing`); continue; }
    if(!/aria-label="[^"]*\(lecture drawing\)"/.test(c.lecture)) say(`CMP "${k}": the lecture drawing is not labelled "(lecture drawing)"`);
    if(!/aria-label="[^"]*\(verified drug structure\)"/.test(c.verified)) say(`CMP "${k}": the verified drawing is not labelled "(verified drug structure)"`);
    if(unlabel(c.lecture) === unlabel(c.verified)) say(`CMP "${k}": the lecture drawing and the verified drawing are the same drawing`);
    if(typeof c.lecture_smiles !== 'string' || !c.lecture_smiles || typeof c.verified_smiles !== 'string' || !c.verified_smiles)
      say(`CMP "${k}" has no canonical SMILES for its two drawings (lecture_smiles, verified_smiles): atlas.js was not written by features/structure-atlas/gen_atlas.py`);
    else if(c.lecture_smiles === c.verified_smiles) say(`CMP "${k}": the lecture drawing and the verified drawing are the same structure (canonical SMILES ${c.lecture_smiles})`);
  }
  for(const it of items) if(it.meta && it.meta.discrepancy && !CMP[it.plain]) say(`"${it.plain}" has a discrepancy but no comparison (CMP)`);
}
/* the core's own resolution of a name (views.js FG_INDEX and fgKey: FG's keys in their own
   order, each full key and, the first time it is seen, its first word) and of what a
   question compares (cmpNames, drawn by cmpStrip only when it names two or more) */
const byKey = Object.fromEntries(items.map(it => [it.plain, it]));
const FGO = typeof FG !== 'undefined' && FG ? FG : (A && A.FG) || {};
const ix = {};
Object.keys(FGO).forEach(k => { const lc = k.toLowerCase(); ix[lc] = k; const f = lc.split(' ')[0]; if(!(f in ix)) ix[f] = k; });
const resolve = n => !n ? null : (FGO[n] ? n : ix[String(n).toLowerCase().trim()] || null);
const IMPLICIT = 'compares, from its options,';
const shownBy = q => {
  const out = [];
  if(q.fg){ const k = resolve(q.fg); if(k) out.push([k, 'shows']); }
  // an explicit cmp is held to the rule entry by entry, as DEENT's atlas_check.js reads it
  if(Array.isArray(q.cmp)) q.cmp.forEach(n => { const k = resolve(n); if(k) out.push([k, 'compares']); });
  else {
    const opts = (Array.isArray(q.options) ? q.options : []).map(o => resolve(o && o.t));
    if(opts.length >= 2 && opts.every(Boolean)) opts.forEach(k => out.push([k, IMPLICIT]));
  }
  return out;
};
const qs = typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS.filter(Boolean) : [];
for(const q of qs){
  for(const [k, how] of shownBy(q)){
    const m = byKey[k] && byKey[k].meta;
    if(!m) continue;
    if(m.priority !== 'core')
      say(`question ${q.id} ${how} the ${m.priority === 'reference' ? 'reference-only' : 'unverified'} structure "${k}"; questions use core structures only`);
    if(m.assigned === false && !q.lowYield && how !== IMPLICIT)
      say(`question ${q.id} ${how} "${k}", which is not on the assigned pages; only a lowYield question may`);
  }
}
const reading = [typeof GUIDE_HTML === 'string' ? GUIDE_HTML : '', typeof TELL_HTML === 'string' ? TELL_HTML : '', typeof REFERENCE_HTML === 'string' ? REFERENCE_HTML : ''].join('\n');
const unAttr = s => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
let mols = 0;
for(const m of reading.matchAll(/<span class="g2-mol" data-fg="([^"]*)"><\/span>/g)){
  mols++;
  if(!(A && A.FG && A.FG[unAttr(m[1])])) say(`a reading tab draws "${unAttr(m[1])}" (g2-mol), which the Atlas does not have`);
}
let figs = 0, figQs = 0;
if(typeof EXFIG_DATA !== 'undefined'){
  const D = EXFIG_DATA;
  if(!D || typeof D.figs !== 'object' || typeof D.byQ !== 'object') say('EXFIG_DATA must be {figs, byQ}: write exfig.js with features/structure-atlas/gen_exfig.py');
  else {
    const byId = Object.fromEntries(qs.map(q => [q.id, q]));
    figs = Object.keys(D.figs).length;
    for(const [id, f] of Object.entries(D.byQ)){
      figQs++;
      const fig = D.figs[f];
      if(!fig){ say(`EXFIG_DATA gives question ${id} the figure "${f}", which it does not have`); continue; }
      if(!/^<svg[\s>]/.test(fig.svg || '') || !fig.title) say(`figure "${f}" has no drawing or no title`);
      if(!byId[id]) say(`EXFIG_DATA names question ${id}, which the bank does not have`);
      else if(!byId[id].teach) say(`question ${id} has a figure but no explanation (teach) to show it in`);
    }
  }
}
for(const o of ['referenceHidden', 'folders']) if(typeof OPT[o] !== 'boolean') say(`option ${o} must be true or false`);
if(typeof OPT.legendNote !== 'string') say('option legendNote must be text');
if(errs.length) throw new Error(errs.slice(0, LIM).join('; ') + (errs.length > LIM ? ` (and ${errs.length - LIM} more)` : ''));
STEP = {items: items.length, boards: A.boards.length, compare: Object.keys(A.CMP || {}).length, mols, figures: figs, figureQuestions: figQs};
