/* structure-atlas build step: the course's Atlas data (atlas.js, written by gen_atlas.py),
   its "See it on the structure" figures (exfig.js, by gen_exfig.py, optional) and the
   places that use them, checked before anything is written:
   - the Atlas is on (course.js atlas: true) and ATLAS has boards, every item the
     generator's `meta` (a priority of core, reference or verify; a deck that
     ATLAS.decks names), a drawing in FG, and in FGQ the same drawing with the
     neutral label and no shading, so a question's drawing never names or points to
     its answer (including its aria-label);
   - every comparison (CMP) belongs to an item that says how the drawings differ;
   - no question shows (fg) or compares (cmp) a reference-only or unverified structure;
   - every <span class="g2-mol" data-fg="KEY"> in Guides, Tell apart or Reference
     names a structure the Atlas draws;
   - every question EXFIG_DATA names exists, has an explanation (`teach`) to put the
     figure in, and its figure exists. */
const errs = [];
const LIM = 8;
const say = m => errs.push(m);
const NEUTRAL = 'Chemical structure to identify';
if(typeof COURSE !== 'undefined' && COURSE.atlas === false) say('course.js has atlas: false; the module enhances the Atlas tab, so set atlas: true');
const A = typeof ATLAS === 'undefined' ? null : ATLAS;
const items = [];
if(!A || !Array.isArray(A.boards) || !A.boards.length) say('ATLAS has no boards: write atlas.js with features/structure-atlas/gen_atlas.py from atlas_data.json');
else {
  const decks = A.decks && typeof A.decks === 'object' ? A.decks : null;
  if(!decks) say('ATLAS.decks is missing: atlas.js was not written by features/structure-atlas/gen_atlas.py');
  if(!A.FG || !A.FGQ) say('ATLAS has no FG or no FGQ: atlas.js was not written by features/structure-atlas/gen_atlas.py');
  const seen = new Set();
  A.boards.forEach((b, bi) => {
    if(!b || typeof b.id !== 'string' || !b.id || !Array.isArray(b.sections)){ say(`board ${bi + 1} has no id or sections`); return; }
    b.sections.forEach(s => (s.items || []).forEach(it => {
      const k = it && it.plain;
      if(typeof k !== 'string' || !k){ say(`board ${b.id} has an item without a key`); return; }
      if(seen.has(k)) say(`the key "${k}" is used twice`);
      seen.add(k); items.push(it);
      const m = it.meta;
      if(!m || typeof m !== 'object'){ say(`"${k}" has no meta: atlas.js was not written by features/structure-atlas/gen_atlas.py`); return; }
      if(!['core', 'reference', 'verify'].includes(m.priority)) say(`"${k}" has priority ${JSON.stringify(m.priority)}, not core, reference or verify`);
      if(decks && !decks[m.deck]) say(`"${k}" names the deck ${JSON.stringify(m.deck)}, which ATLAS.decks does not have`);
      if(it.slide === undefined || it.slide === '') say(`"${k}" has no slide`);
      const svg = A.FG && A.FG[k], q = A.FGQ && A.FGQ[k];
      if(typeof svg !== 'string' || !/^<svg[\s>]/.test(svg)) say(`"${k}" has no drawing in FG`);
      if(typeof q !== 'string' || !/^<svg[\s>]/.test(q)) say(`"${k}" has no drawing in FGQ`);
      else {
        const lab = (q.match(/aria-label="([^"]*)"/) || [])[1];
        if(lab !== NEUTRAL) say(`FGQ "${k}" is labelled ${JSON.stringify(lab)}, not "${NEUTRAL}": a question's drawing would name its answer`);
        if(/var\(--wash\)/.test(q)) say(`FGQ "${k}" keeps its shading: a question's drawing would point to its answer`);
        const nm = String(it.n || '').replace(/<[^>]+>/g, '').trim();
        if(nm.length > 2 && q.toLowerCase().includes(nm.toLowerCase())) say(`FGQ "${k}" contains the name "${nm}"`);
      }
    }));
  });
  for(const k of Object.keys(A.CMP || {})){
    const it = items.find(x => x.plain === k), c = A.CMP[k];
    if(!it) say(`CMP "${k}" is not an Atlas item`);
    else if(!it.meta || !it.meta.discrepancy) say(`CMP "${k}" has no discrepancy saying how the drawings differ`);
    if(!c || !/^<svg[\s>]/.test(c.lecture || '') || !/^<svg[\s>]/.test(c.verified || '')) say(`CMP "${k}" needs a lecture and a verified drawing`);
  }
}
/* the core's own resolution of a question's fg (views.js fgKey) */
const byKey = Object.fromEntries(items.map(it => [it.plain, it]));
const ix = {};
items.forEach(it => { const lc = it.plain.toLowerCase(); ix[lc] = it.plain; const f = lc.split(' ')[0]; if(!(f in ix)) ix[f] = it.plain; });
const resolve = n => !n ? null : (byKey[n] ? n : ix[String(n).toLowerCase().trim()] || null);
const qs = typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS) ? QUESTIONS : [];
for(const q of qs){
  const names = [].concat(q.fg ? [q.fg] : [], Array.isArray(q.cmp) ? q.cmp : []);
  for(const n of names){
    const k = resolve(n), it = k && byKey[k];
    if(it && it.meta && it.meta.priority !== 'core')
      say(`question ${q.id} shows the ${it.meta.priority === 'reference' ? 'reference-only' : 'unverified'} structure "${k}"; questions use core structures only`);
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
      if(!fig) { say(`EXFIG_DATA gives question ${id} the figure "${f}", which it does not have`); continue; }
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
