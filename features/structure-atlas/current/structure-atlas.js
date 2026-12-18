/* ==========================================================================
   structure-atlas v2: the Atlas of drawn structures as DEENT built it
   (DEENT src/atlas_ui.js, src/mol_ui.js and src/exfig_ui.js at 955e7ba),
   on the core's Atlas tab (views.js renderAtlas), which still draws the tiles.

   Course data (features/structure-atlas/gen_atlas.py writes atlas.js from
   atlas_data.json; gen_exfig.py writes exfig.js): ATLAS {boards, FG, FGQ, CMP,
   EXCLUDED, decks, item}, each item's `meta` (priority, deck, exam, slide
   records, ...), and optionally EXFIG_DATA {figs, byQ}.

   What it adds:
   1. Each tile, rearranged (after the core draws it): a priority badge (Core,
      Reference only, Needs verification), the deck page and exam, "Not on the
      assigned pages" where the data says so; the main text headed by its
      priority with its inline citations moved to Sources; "Also in the lecture"
      as a list; "Compare structures" where a lecture slide draws it otherwise;
      "Deeper understanding" (collapsed, sourced, not tested); "Sources"
      (collapsed): slide and transcript citations, priority reason, PubChem and
      ChEMBL records, drawing note.
   2. The study controls: "Show reference-only (n)" (reference-only tiles hidden
      by default, option referenceHidden) and "Hide key features" (the shaded
      part), each with one label and its state in aria-pressed, each kept in this
      browser under <ns>:atlas:ref and <ns>:atlas:shade as "1" or "0" (written only
      when the student presses the button; any other value reads as the default); a legend; a count that
      follows the search and the filter; a message when nothing matches.
   3. Folders (option folders): one closed folder per deck and exam (the active
      exam's open), each board a closed entry inside it, its heading still an h3
      that holds the button opening it (aria-expanded); a search opens what
      holds a match and clearing it puts back what the reader had open (page
      memory only). A jump to a board (data-jump="atlas:at-<board>") opens its
      folders first.
   4. In Hide names mode no added part names a structure: the page line, the
      lists, Sources and Compare are hidden (CSS; the core hides the names and
      the board headings), and the Compare drawings are named by their captions,
      which name no structure, never by the generator's label.
   5. A structure inside a reading tab: <span class="g2-mol" data-fg="KEY"></span>
      in a guide, Tell apart or Reference section is drawn with ATLAS.FG[KEY].
   6. "See it on the structure": a question listed in EXFIG_DATA.byQ gets its
      annotated figure under "The concept behind this", only once it is answered
      (the drill; a finished paper's review), never on a running exam paper.

   Tiles of items without `meta` (a board added by a check) are left as the core
   drew them and are not put into folders.
   ========================================================================== */
const STORE_KEY = k => (typeof NS === 'string' ? NS : String(COURSE.ns)) + ':atlas:' + k;
const setting = {
  // '1' is on, '0' off; anything else (nothing stored, or a value this code did not write) is the default
  get(k, d){ try { const v = store.get(STORE_KEY(k)); return v === '1' ? true : v === '0' ? false : d; } catch(e){ return d; } },
  set(k, v){ try { store.set(STORE_KEY(k), v ? '1' : '0'); } catch(e){} },
};
const esc_ = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const el = (tag, cls, html) => { const e = document.createElement(tag); if(cls) e.className = cls; if(html !== undefined) e.innerHTML = html; return e; };
// a link that opens in a new tab says so in its own text, so its name tells a screen reader too
const newTab = (url, html) => '<a href="' + esc_(url) + '" target="_blank" rel="noopener">' + html + '<span class="atnewtab"> (opens in a new tab)</span></a>';
const DECKS = () => (typeof ATLAS !== 'undefined' && ATLAS && ATLAS.decks) || {};
const deckOf = id => DECKS()[id] || {short: id || '', label: id || ''};

/* ---- citations: kept apart from the page code so the test can read it -------
   A parenthesis is a citation when every ";"-separated part is a slide
   reference ("slide 7", "slides 48-49") or a transcript reference
   ("T 683–689, 665–668", "T@20426, T@20690", "11/04 T@2989–@3430, @4330–@4410").
   A leading "Slide 54: " is a citation too. Any other parenthesis stays. */
const CITE = (() => {
  const RNG = '@?\\d+(?:[–-]@?\\d+)?';
  const PART = new RegExp('^(?:slides? \\d+(?:[–-]\\d+)?|(?:\\d{2}/\\d{2} )?T ?' + RNG +
    '(?:, ?(?:T ?)?' + RNG + ')*)$');
  const isCite = inner => inner.split(';').every(p => PART.test(p.trim()));
  function strip(text){
    const cites = [];
    let out = String(text || '').replace(/\s*\(([^()]*)\)/g, (m, inner) => {
      if(isCite(inner)){ cites.push(inner.trim()); return ''; }
      return m;
    });
    // a leading "Slide 55: " starts its own list item (marked \u0002)
    out = out.replace(/(^|[.;]\s+)Slide (\d+): (.)/g, (m, pre, n, ch) => { cites.push('slide ' + n); return pre + '\u0002' + ch.toUpperCase(); });
    out = out.replace(/\s+([.,;:])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    const marked = out; out = out.replace(/\u0002/g, '');
    // a citation left in the text means the parser did not understand it
    const clean = !/\((?:[^()]*?)\b(?:slides? \d|T ?@?\d)/.test(out) && !/\bT ?@\d/.test(out) && !/\bT \d+[–-]\d+/.test(out);
    return {text: out, marked, cites, clean};
  }
  // sentences, without regex lookbehind (older Safari)
  const sentences = text => String(text).replace(/\.\s+(?=[A-Z0-9"“\u0002])/g, '.\u0001').replace(/\u0002/g, '\u0001')
    .split('\u0001').map(s => s.trim()).filter(Boolean);
  return {strip, sentences, isCite};
})();

const LABEL = {core: 'Core', reference: 'Reference only', verify: 'Needs verification'};
const TITLE = {
  core: 'Taught or emphasized in lecture: study this structure.',
  reference: 'Shown in lecture to illustrate a concept; the whole structure need not be memorized. The concept stays examinable.',
  verify: 'On a slide but not confirmed as taught in the recordings; kept out of questions.',
};
// heading over the main text: follows the priority, so a reference or unverified tile never reads "Core learning"
const HEAD = {core: 'Core learning', reference: 'Reference', verify: 'Needs verification'};

/* ---- folders: one per deck and exam, one entry per board -------------------
   What is open lives in FOLD.user (page memory; nothing is stored). */
const FOLD = {view: null, folders: [], boards: [], user: new Map(), auto: new Set(), key: '', want: null};
const setOpen = (d, on) => { if(d.open !== on){ FOLD.auto.add(d); d.open = on; } };   // a change made here is not the reader's choice
const searching = () => { const q = FOLD.view && FOLD.view.querySelector('#atq'); return !!(q && q.value.trim()); };
const toolLabel = f => {
  const live = f.boards.filter(b => !b.sec.classList.contains('at-none'));
  const t = live.length && live.every(b => b.d.open) ? 'Close all boards' : 'Open all boards';
  if(f.btn.textContent !== t) f.btn.textContent = t;
};
const onToggle = d => {
  if(FOLD.auto.has(d)) FOLD.auto.delete(d);
  else if(!searching()) FOLD.user.set(d, d.open);
  FOLD.folders.forEach(toolLabel);
};
const setText = (n, t) => { if(n.textContent !== t) n.textContent = t; };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const norm = s => String(s || '').replace(/\s+/g, '').toLowerCase();
function activeExam(){
  const id = (typeof COURSE !== 'undefined' && COURSE && COURSE.activeExam) || '';
  const ex = ((typeof COURSE !== 'undefined' && COURSE && COURSE.exams) || []).find(e => e && e.id === id);
  return new Set([norm(id), ex ? norm(ex.name) : ''].filter(Boolean));
}
function fold(view, secs, items){
  FOLD.view = view; FOLD.folders = []; FOLD.boards = []; FOLD.key = ''; FOLD.user = new Map(); FOLD.auto = new Set();
  const active = activeExam();
  const byKey = new Map();
  secs.forEach((sec, i) => {
    const first = ATLAS.boards[i].sections.map(s => s.items[0]).filter(Boolean)[0], m = first && first.meta;
    if(!m) return;                                     // a board without the generator's data stays as drawn
    const deck = m.deck || '', exam = m.exam || '', key = deck + '|' + exam;
    let f = byKey.get(key);
    if(!f){
      const dk = deckOf(deck);
      const d = el('details', 'atfold'); d.id = 'atfold-' + norm(deck + '-' + exam).replace(/[^a-z0-9-]/g, ''); d.dataset.deck = deck; d.dataset.exam = exam;
      const sm = el('summary'), tt = el('span', 'atft'), nm = el('span', 'atfname'), n = el('span', 'atfn');
      nm.textContent = (exam ? exam + ' · ' : '') + (dk.fold || dk.label);
      tt.append(nm, n); sm.append(tt);
      const body = el('div', 'atfbody'), tools = el('div', 'atftools'), btn = el('button', 'chip');
      btn.type = 'button'; tools.append(btn); body.append(tools); d.append(sm, body);
      f = {d, n, body, btn, boards: []};
      btn.onclick = () => {
        const live = f.boards.filter(b => !b.sec.classList.contains('at-none'));
        const on = !(live.length && live.every(b => b.d.open));
        live.forEach(b => { if(b.d.open !== on){ b.d.open = on; if(!searching()) FOLD.user.set(b.d, on); else FOLD.auto.add(b.d); } });
        toolLabel(f);
      };
      d.addEventListener('toggle', () => onToggle(d));
      FOLD.user.set(d, active.has(norm(exam)));          // the active exam's folder starts open
      d.open = FOLD.user.get(d);
      sec.before(d);
      byKey.set(key, f); FOLD.folders.push(f);
    }
    // the board: its heading stays a heading (h3), its text inside a button that opens and
    // closes the board (aria-expanded); the rest goes into a <details> whose own summary is
    // not drawn, so the board still opens with `open` and with the page's find
    const bd = el('details', 'atbfold'), bs = el('summary', 'atbsum'), bn = el('span', 'atbn'), bb = el('div', 'atbbody');
    const h = sec.querySelector('h3') || el('h3'), tog = el('button', 'atbtog');
    tog.type = 'button'; bb.id = 'atbb-' + (sec.id || FOLD.boards.length);
    tog.setAttribute('aria-controls', bb.id); tog.setAttribute('aria-expanded', 'false');
    bs.setAttribute('aria-hidden', 'true'); bs.tabIndex = -1;
    while(sec.firstChild){ const c = sec.firstChild; if(c === h) sec.removeChild(c); else bb.append(c); }
    while(h.firstChild) tog.append(h.firstChild);
    h.classList.add('atbh'); tog.append(bn); h.append(tog);
    bd.append(bs, bb); sec.append(h, bd);
    tog.onclick = () => { bd.open = !bd.open; };
    bd.addEventListener('toggle', () => { tog.setAttribute('aria-expanded', String(bd.open)); onToggle(bd); });
    // the toggle event comes a task later (WebKit can draw and be read in between), so the button's
    // aria-expanded also follows `open` as soon as it changes, whoever changes it (a jump, Open all, the page's find)
    if(typeof MutationObserver === 'function') new MutationObserver(() => tog.setAttribute('aria-expanded', String(bd.open))).observe(bd, {attributes: true, attributeFilter: ['open']});
    FOLD.user.set(bd, false);
    const rec = {sec, d: bd, n: bn, tiles: [...bb.querySelectorAll('.attile')], f};
    f.boards.push(rec); FOLD.boards.push(rec);
    f.body.append(sec);
  });
}
/* counts on the folders and boards; a search (or a change of the reference filter
   during one) opens what holds a match, and clearing it restores the reader's own
   open and closed folders. Writes only what changed. */
function foldUpdate(view, vis, term, refOff){
  if(FOLD.view !== view || !FOLD.folders.length || !FOLD.folders[0].d.isConnected) return;
  const key = term ? term + '|' + refOff : '', force = key !== FOLD.key;
  FOLD.key = key;
  FOLD.folders.forEach(f => {
    let shown = 0, avail = 0, liveB = 0, refHid = 0;
    f.boards.forEach(b => {
      const s = b.tiles.filter(vis).length, ref = refOff ? b.tiles.filter(t => t.classList.contains('is-ref')).length : 0, a = b.tiles.length - ref;
      shown += s; avail += a; refHid += ref; if(s) liveB++;
      setText(b.n, term ? s + ' of ' + a + (s === 1 ? ' matches' : ' match') : plural(s, 'structure'));
      b.sec.classList.toggle('at-none', !s);
      if(force) setOpen(b.d, term ? s > 0 : !!FOLD.user.get(b.d));
    });
    f.d.classList.toggle('at-none', !liveB);
    setText(f.n, term ? liveB + ' of ' + plural(f.boards.length, 'board') + ' · ' + shown + ' of ' + plural(avail, 'structure') + (shown === 1 ? ' matches' : ' match')
      : plural(liveB, 'board') + ' · ' + plural(shown, 'structure') + (refHid ? ' · ' + refHid + ' reference-only hidden' : ''));
    if(force) setOpen(f.d, term ? liveB > 0 : !!FOLD.user.get(f.d));
    if(f.btn.parentElement.hidden !== !!term) f.btn.parentElement.hidden = !!term;   // a search opens every board with a match itself
    toolLabel(f);
  });
}
/* open the folders around a board, a tile or anything inside one */
function reveal(target){
  const t = typeof target === 'string' ? document.getElementById(target) : target;
  if(!t || !t.closest || !t.closest('#v-atlas')) return false;
  for(let d = t.closest('details.atbfold, details.atfold'); d; d = d.parentElement && d.parentElement.closest('details.atbfold, details.atfold')) d.open = true;
  if(t.matches('section.atboard')){ const d = t.querySelector(':scope > details.atbfold'); if(d) d.open = true; }
  return true;
}

/* ---- the Atlas tab, after the core draws it --------------------------------- */
let unparsedSaid = false, GEN = 0;
function enhance(view){
  const tiles = [...view.querySelectorAll('.attile')];
  if(!tiles.length || tiles[0].dataset.sat === '1') return;          // not drawn yet, or done
  const items = [];
  for(const b of ATLAS.boards) for(const s of b.sections) for(const it of s.items) items.push(it);
  const secs = [...view.querySelectorAll(':scope > section.atboard')];
  if(tiles.length !== items.length || secs.length !== ATLAS.boards.length){
    console.warn('Atlas: drawn otherwise than its data (' + tiles.length + ' tiles for ' + items.length + ' items); its study controls are not added.');
    return;
  }
  tiles.forEach(t => { t.dataset.sat = '1'; });
  const gen = ++GEN;                                   // a later drawing of the Atlas replaces this one's count and observer
  if(view.satObserver){ try { view.satObserver.disconnect(); } catch(e){} view.satObserver = null; }
  const unparsed = [];

  tiles.forEach((t, i) => {
    const it = items[i], m = it.meta;
    if(!m) return;                                     // an item without the generator's data: as the core drew it
    const pr = LABEL[m.priority] ? m.priority : 'core';
    t.dataset.key = it.plain;
    t.classList.add('pri-' + pr);
    if(pr === 'reference') t.classList.add('is-ref');
    const name = t.querySelector('.atname'), tell = t.querySelector('.attell'), eg = t.querySelector('.ateg');
    const dk = deckOf(m.deck);

    // 1. badge and page: every tile names its deck page and its exam
    const row = el('p', 'atmeta');
    const badge = el('span', 'atpri p-' + pr);
    badge.textContent = LABEL[pr];
    badge.title = TITLE[pr];
    const pg = el('span', 'atpg');
    pg.textContent = (dk.short ? dk.short + ' p. ' : 'p. ') + it.slide + (m.exam ? ' · ' + m.exam : '');
    if(pr === 'core' && m.assigned !== false) pg.classList.add('atonexam');
    row.append(badge, pg);
    if(m.assigned === false){                         // names nothing, so it stays in Hide names
      const na = el('span', 'atunassigned');
      na.textContent = 'Not on the assigned pages';
      na.title = 'Outside the assigned pages' + (m.exam ? ' for ' + m.exam : '') + (dk.assignedNote ? ' (' + dk.assignedNote + ')' : '');
      row.append(na);
    }
    t.insertBefore(row, name || t.firstChild);

    // 2. the main text, headed by the priority, its citations moved to Sources
    const cites = [];
    const pt = CITE.strip(it.t);
    if(tell){
      if(pt.clean){ tell.textContent = pt.text; pt.cites.forEach(c => cites.push([HEAD[pr], c])); }
      else unparsed.push(it.plain + ' (main text)');
      const lbl = el('p', 'atlbl'); lbl.textContent = HEAD[pr];
      t.insertBefore(lbl, tell);
    }

    // 3. also in the lecture
    let anchor = tell || name;
    if(it.e){
      const pe = CITE.strip(it.e);
      let lines;
      if(pe.clean){ lines = CITE.sentences(pe.marked); pe.cites.forEach(c => cites.push(['Also in the lecture', c])); }
      else { lines = [it.e]; unparsed.push(it.plain + ' (also in the lecture)'); }
      const box = el('div', 'atalso');
      box.innerHTML = '<p class="atlbl">Also in the lecture</p><ul>' + lines.map(l => '<li>' + esc_(l) + '</li>').join('') + '</ul>';
      if(eg) eg.replaceWith(box); else if(anchor) anchor.after(box); else t.append(box);
      anchor = box;
    } else if(eg) eg.remove();

    // 4. compare structures: the lecture's drawing beside the verified structure
    const c = ATLAS.CMP && ATLAS.CMP[it.plain];
    if(c && m.discrepancy){
      const d = m.discrepancy;
      const btn = el('button', 'chip atcmpbtn');
      btn.type = 'button'; btn.textContent = 'Compare structures';
      btn.setAttribute('aria-expanded', 'false');
      const box = el('div', 'atcmp'); box.hidden = true;
      box.id = 'atcmp-' + i; btn.setAttribute('aria-controls', box.id);
      box.innerHTML = `<div class="atcmpgrid">
          <figure>${c.lecture}<figcaption id="${box.id}-l">As drawn in lecture (${esc_(dk.short || 'p.')} p. ${esc_(c.slide)})${c.lecture_cid ? ': this drawing is PubChem CID ' + esc_(c.lecture_cid) : ''}</figcaption></figure>
          <figure>${c.verified}<figcaption id="${box.id}-v">Verified drug structure${m.pubchem ? ' (PubChem CID ' + esc_(m.pubchem) + (m.chembl ? '; ChEMBL ' + esc_(m.chembl) : '') + ')' : (m.chembl ? ' (ChEMBL ' + esc_(m.chembl) + ')' : '')}</figcaption></figure>
        </div>
        <dl><dt>Lecture drawing</dt><dd>${esc_(d.lecture_shows || '')}</dd>
        <dt>Verified structure</dt><dd>${esc_(d.verified_has || '')}</dd>
        <dt>Where</dt><dd>${esc_(d.where || '')}</dd>
        <dt>What the lecture emphasized</dt><dd>${esc_(d.emphasized || '')}</dd>
        <dt>Does it change the concept?</dt><dd>${esc_(d.changes_concept || '')}</dd></dl>`;
      // each drawing is named by its caption, which names no structure, so the box never
      // names the answer in Hide names mode (the generator labels them with the name)
      box.querySelectorAll('.atcmpgrid > figure').forEach(f => { const s = f.querySelector('svg'), cap = f.querySelector('figcaption');
        if(s && cap){ s.removeAttribute('aria-label'); s.setAttribute('aria-labelledby', cap.id); } });
      btn.onclick = () => { box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); t.classList.toggle('cmp-open', !box.hidden); };
      t.append(btn, box);
      badge.textContent += c.primary === 'lecture' ? ' · lecture drawing differs from drug' : ' · one slide draws it differently';
    }

    // 5. deeper understanding (optional, sourced, not tested)
    if(m.deeper && m.deeper.text){
      const dp = el('details', 'atdeep');
      dp.innerHTML = '<summary>Deeper understanding <small>· beyond the lecture, not tested</small></summary>' +
        '<p>' + esc_(m.deeper.text) + '</p>' +
        (Array.isArray(m.deeper.sources) ? m.deeper.sources : []).filter(s => s && s.cite).map(s => '<p>Source: ' + esc_(s.cite) + '.' +
          (/^https:\/\//.test(String(s.url || '')) ? ' ' + newTab(s.url, esc_(s.url)) : '') + '</p>').join('');
      t.appendChild(dp);
    }

    // 6. sources
    const rows = [];
    rows.push(['Lecture', esc_(dk.label) + ' p. ' + esc_(it.slide) + (m.exam ? ' · ' + esc_(m.exam) + ' lecture' : '') +
      (m.assigned === false ? '; not on the assigned pages' : '')]);
    if(cites.length) rows.push(['Cited in this tile', '<ul>' + cites.map(([part, x]) => '<li>' + esc_(part) + ': ' + esc_(x) + '</li>').join('') + '</ul>']);
    rows.push(['Priority', esc_(LABEL[pr]) + (m.reason ? ': ' + esc_(m.reason) : '') + (m.psrc ? ' (' + esc_(m.psrc) + ')' : '')]);
    const recs = [];
    if(m.pubchem) recs.push('PubChem CID ' + newTab('https://pubchem.ncbi.nlm.nih.gov/compound/' + encodeURIComponent(m.pubchem), esc_(m.pubchem)));
    if(m.chembl) recs.push('ChEMBL ' + newTab('https://www.ebi.ac.uk/chembl/explore/compound/' + encodeURIComponent(m.chembl), esc_(m.chembl)));
    if(recs.length) rows.push(['Records', recs.join(' · ')]);
    // the record check (PubChem, ChEMBL) is a build-time check, not something a learner studies: no "Verification" row
    if(m.note) rows.push(['Drawing note', esc_(m.note)]);
    const sd = el('details', 'atsrcs');
    sd.innerHTML = '<summary>Sources</summary><dl>' + rows.map(([k, v]) => '<dt>' + k + '</dt><dd>' + v + '</dd>').join('') + '</dl>';
    t.appendChild(sd);
  });
  if(unparsed.length && !unparsedSaid){ unparsedSaid = true; console.warn('Atlas: citations left in place on', unparsed.join('; ')); }

  if(OPT.folders){ try { fold(view, secs, items); } catch(e){ console.error('Atlas folders:', e); } }
  else { FOLD.view = null; FOLD.folders = []; FOLD.boards = []; }

  // toolbar toggles, legend, empty message
  const bar = view.querySelector('.atbar');
  const refBtn = el('button', 'chip atrefbtn'), shBtn = el('button', 'chip atshadebtn');
  refBtn.type = shBtn.type = 'button';
  const nRef = tiles.filter(t => t.classList.contains('is-ref')).length;
  const marked = tiles.some(t => t.dataset.key && /var\(--wash\)/.test((ATLAS.FG || {})[t.dataset.key] || ''));
  const decks = [], seenDk = new Set();
  Object.keys(DECKS()).filter(k => items.some(it => it.meta && it.meta.deck === k)).map(k => deckOf(k))
    .forEach(d => { const id = d.short + '\u0001' + d.label; if(!seenDk.has(id)){ seenDk.add(id); decks.push(d); } });
  const legend = el('p', 'atlegend', (decks.length ? 'Each tile\'s label gives its deck, slide number and exam (' +
      decks.map(d => '<b>' + esc_(d.short) + '</b>: ' + esc_(d.label)).join('; ') + '). ' : '') +
    (OPT.legendNote ? esc_(OPT.legendNote) + ' ' : '') +
    '<b>Core</b>: taught or emphasized; study the structure. ' +
    '<b>Reference only</b>: shown to illustrate a concept; ' + (OPT.referenceHidden ? 'hidden by default, ' : '') + 'the concept stays examinable. ' +
    '<b>Needs verification</b>: on a slide but not confirmed as taught; kept out of questions.');
  const empty = el('p', 'atempty'); empty.hidden = true; empty.setAttribute('role', 'status');
  if(bar){ bar.after(legend); legend.after(empty); }
  const q = view.querySelector('#atq'), count$ = view.querySelector('#atCount');

  // a tile is shown when nothing hides it: the core's search (`hidden`), the reference
  // filter or a class from elsewhere on the page (the core's ux_test.js hides one so); a
  // closed folder or board does not hide it, so it is still counted. The style is read
  // with this module's own `.at-none` lifted for that moment: WebKit reports display none
  // for a tile inside a folder this code hid, so after a search that hid every folder no
  // tile came back (the kit's WebKit CI, 2026-12-16). update() sets every `.at-none` again.
  let styled = new Set();
  const vis = t => !t.hidden && !(view.classList.contains('ref-off') && t.classList.contains('is-ref')) && !styled.has(t);
  const update = () => {
    if(gen !== GEN || !view.isConnected) return;
    view.querySelectorAll('.at-none').forEach(e => e.classList.remove('at-none'));
    styled = new Set(tiles.filter(t => !t.hidden && getComputedStyle(t).display === 'none'));
    const refOff = view.classList.contains('ref-off'), namesOff = view.classList.contains('namesoff');
    view.querySelectorAll('.atgrid').forEach(g => {
      const any = [...g.querySelectorAll('.attile')].some(vis);
      g.classList.toggle('at-none', !any);
      const lab = g.previousElementSibling;
      if(lab && lab.classList.contains('atsub')) lab.classList.toggle('at-none', !any);
    });
    view.querySelectorAll('section.atboard').forEach(b => b.classList.toggle('at-none', ![...b.querySelectorAll('.attile')].some(vis)));
    const shown = tiles.filter(vis).length, total = tiles.length;
    const refHid = refOff ? tiles.filter(t => !t.hidden && t.classList.contains('is-ref')).length : 0;
    const revealed = tiles.filter(t => vis(t) && t.classList.contains('shown')).length;
    if(count$){
      // the core's wording (views.js recount), with what the module hides added
      const W = typeof atlasWords === 'function' ? atlasWords() : {one: 'structure', many: 'structures'};
      const base = shown === total ? `${total} ${total === 1 ? W.one : W.many}`
        : (COURSE.atlasNoun ? `${shown} of ${total} ${W.many}` : `${shown} of ${total}`);
      setText(count$, base + (refHid ? ' · ' + refHid + ' reference-only hidden' : '') + (namesOff ? ' · ' + revealed + ' revealed' : ''));
    }
    const term = q ? q.value.trim() : '';
    foldUpdate(view, vis, term, refOff);
    // the class changes above are this function's own: they need no second run
    if(view.satObserver) view.satObserver.takeRecords();
    empty.hidden = shown > 0;
    if(!shown) setText(empty, (term ? 'No structure matches “' + term + '”.' : 'No structure is shown.') +
      (refHid ? ' ' + refHid + ' reference-only ' + (refHid === 1 ? 'structure matches' : 'structures match') + '; use “Show reference-only” to see ' + (refHid === 1 ? 'it' : 'them') + '.' : ' Clear the search to see all structures.'));
  };

  // each button keeps one label and says its state with aria-pressed (as the core's Hide names does):
  // "Show reference-only (n)" pressed while those tiles are shown, "Hide key features" pressed while the shading is hidden
  refBtn.textContent = 'Show reference-only (' + nRef + ')';
  shBtn.textContent = 'Hide key features';
  const showRef = on => { view.classList.toggle('ref-off', !on); refBtn.setAttribute('aria-pressed', String(on)); update(); };
  const showShade = on => { view.classList.toggle('shade-off', !on); shBtn.setAttribute('aria-pressed', String(!on)); };
  // written only when the student presses the button
  refBtn.onclick = () => { const on = view.classList.contains('ref-off'); setting.set('ref', on); showRef(on); };
  shBtn.onclick = () => { const on = view.classList.contains('shade-off'); setting.set('shade', on); showShade(on); };
  if(bar){ const sp = bar.querySelector('.spacer');
    if(nRef) bar.insertBefore(refBtn, sp);
    if(marked) bar.insertBefore(shBtn, sp); }
  // the core's own search handler, then this count (the core's count leaves out tiles in a closed folder)
  if(q && typeof q.oninput === 'function' && !q.oninput.satWrapped){
    const core = q.oninput;
    q.oninput = function(){ const r = core.apply(this, arguments); try { update(); } catch(e){ console.error('Atlas count:', e); } return r; };
    q.oninput.satWrapped = true;
  }
  showRef(nRef ? setting.get('ref', !OPT.referenceHidden) : true);
  showShade(setting.get('shade', true));

  // the count follows Hide names, Reveal and anything else that changes a class
  let pending = false;
  view.satObserver = new MutationObserver(() => { if(pending) return; pending = true;
    Promise.resolve().then(() => { pending = false; update(); }); });
  view.satObserver.observe(view, {attributes: true, attributeFilter: ['class'], subtree: true});
  update();

  if(FOLD.want){            // a jump that arrived before the folders existed
    const id = FOLD.want; FOLD.want = null;
    if(reveal(id)) setTimeout(() => { const t = document.getElementById(id); if(t && typeof scrollToEl === 'function') scrollToEl(t); }, 0);
  }

  if(ATLAS.EXCLUDED && ATLAS.EXCLUDED.length){
    const p = el('p', 'atexcl');
    p.textContent = 'Not in the Atlas, on the professor\'s instruction: ' +
      ATLAS.EXCLUDED.map(x => x.item + ' (' + (deckOf(x.deck).short || '') + ' p. ' + x.page + ')').join('; ') + '.';
    view.appendChild(p);
  }
}

/* a jump to a board (the core's data-jump="atlas:at-<id>"): open its folders first, so
   the core scrolls to a board that is on screen; if the Atlas is not drawn yet, the
   board opens once the folders are made */
X.start(() => {
  document.addEventListener('click', e => {
    if(!FX.on('structure-atlas')) return;
    const j = e.target && e.target.closest && e.target.closest('[data-jump^="atlas:"]'); if(!j) return;
    const id = j.dataset.jump.split(':')[1]; if(!id) return;
    if(!reveal(id) || !FOLD.folders.length) FOLD.want = id;
  }, true);
});

/* ---- "See it on the structure" -------------------------------------------- */
const XF = (typeof EXFIG_DATA !== 'undefined' && EXFIG_DATA && EXFIG_DATA.figs && EXFIG_DATA.byQ) ? EXFIG_DATA : {figs: {}, byQ: {}};
const figOf = id => (XF.byQ[id] && XF.figs[XF.byQ[id]]) || null;
const xfGet = id => {
  const f = figOf(id); if(!f) return '';
  return `<figure class="fig exfig" data-xf="${esc_(XF.byQ[id])}"><div class="xfscroll" tabindex="0" role="group" aria-label="${esc_(f.title)}">${f.svg}</div>` +
    `<figcaption><b>${esc_(f.title)}.</b> ${esc_(f.caption)}</figcaption>` +
    `<div class="anim xfctl" data-anim="xf-${esc_(XF.byQ[id])}"><button type="button" class="btn ghost" data-go="big" aria-pressed="false">Enlarge</button></div></figure>`;
};
const xfBlock = id => `<div class="xfwrap" data-xfq="${esc_(id)}"><h5 class="tsec">See it on the structure</h5>${xfGet(id)}</div>`;
const xfPut = (teach, id) => {
  if(!teach || !id || !figOf(id)) return;
  const old = teach.querySelector(':scope > .xfwrap');
  if(old && old.dataset.xfq === id) return;
  if(old) old.remove();
  teach.insertAdjacentHTML('beforeend', xfBlock(id));
};
function exfig(pane, view){
  if(view === 'quiz'){
    // one question at a time: the explanation of the question on screen, once answered
    if(typeof Q !== 'undefined' && Q && Q.current && Q.revealed && !Q.examMode)
      pane.querySelectorAll(':scope > .qcard .why > .teach').forEach(t => xfPut(t, Q.current.id));
  } else if(view === 'exam'){
    // a finished paper's review: card i is EX.qs[i]; a running paper gets nothing
    if(typeof EX !== 'undefined' && EX && Array.isArray(EX.qs) && EX.done === true && !EX.running){
      const cards = [...pane.querySelectorAll(':scope > .qcard')];
      if(cards.length === EX.qs.length) cards.forEach((c, i) => { const t = c.querySelector('.teach'); if(t && EX.qs[i]) xfPut(t, EX.qs[i].id); });
    }
  }
}

/* ---- a structure inside a reading tab ------------------------------------- */
const MOL = /<span class="g2-mol" data-fg="([^"]*)"><\/span>/g;
const unAttr = s => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
X.reading(html => html.replace(MOL, (m, k) => {
  const svg = ATLAS.FG && ATLAS.FG[unAttr(k)];
  return svg ? `<span class="g2-mol" data-fg="${k}" data-done="1">${svg}</span>` : m;
}));

X.rendered((pane, view) => {
  if(view === 'atlas') enhance(pane);
  else if(view === 'quiz' || view === 'exam') exfig(pane, view);
});

X.api({
  keys: {ref: STORE_KEY('ref'), shade: STORE_KEY('shade')},
  cite: CITE, reveal,
  exfig: {has: id => !!figOf(id), get: xfGet, ids: () => Object.keys(XF.byQ)},
  folders: () => FOLD.folders.map(f => ({id: f.d.id, open: f.d.open, boards: f.boards.map(b => ({id: b.sec.id, open: b.d.open}))})),
});
