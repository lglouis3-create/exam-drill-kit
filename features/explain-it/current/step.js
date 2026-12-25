/* explain-it build step: EXPLAIN_IT checked before anything is written.
   EXPLAIN_IT = [{section, title, where, cards:[{kind, q, ans, pts:[[text, where], ...], note?}, ...]}, ...]
   section: the id of a guide section (<section ... id="...">), letters, digits, "_" or "-";
   title: what the step is about (a few words); where: the lecture, deck, objective and
   slides, as the course's citations name them; kind: "explain" or "connect"; q: the
   question; ans: the model answer, which explains the why; pts: the parts of the
   answer to tick, each [text, where]; note: optional, a conflict between sources to
   show beside the answer. Each section once. All text is plain text: the module escapes
   it, so a tag or an entity such as &mdash; would show as written, and is refused
   (a bare < as in "CrCl < 30" is fine). */
const errs = [], ID = /^[A-Za-z0-9_-]+$/, MARK = /<[A-Za-z!\/?]|&[#A-Za-z0-9]+;/, str = v => typeof v === 'string' && v.trim().length > 0;
const plain = (v, at) => { if(typeof v === 'string' && MARK.test(v)) errs.push(`${at}: plain text only (no tags or entities such as &mdash;): "${v.slice(0, 40)}"`); };
if(typeof EXPLAIN_IT === 'undefined') throw new Error('explain-it needs EXPLAIN_IT, in a data file listed in course.js `files`');
if(!Array.isArray(EXPLAIN_IT) || !EXPLAIN_IT.length) throw new Error('explain-it: EXPLAIN_IT must be a list with at least one section');
const seen = new Set(); let cards = 0;
EXPLAIN_IT.forEach((e, i) => {
  const at = `EXPLAIN_IT entry ${i + 1}`;
  if(!e || typeof e !== 'object'){ errs.push(`${at} must be an object`); return; }
  if(!str(e.section) || !ID.test(e.section)) errs.push(`${at}: section must be a guide section id (letters, digits, "_" or "-")`);
  else if(seen.has(e.section)) errs.push(`${at}: the section "${e.section}" appears twice`);
  seen.add(e.section);
  if(!str(e.title)) errs.push(`${at}: title is missing`);
  if(!str(e.where)) errs.push(`${at}: where is missing`);
  [e.title, e.where].forEach(v => plain(v, at));
  if(!Array.isArray(e.cards) || !e.cards.length){ errs.push(`${at}: cards must be a list with at least one card`); return; }
  e.cards.forEach((c, k) => {
    const ct = `${at} (${e.section}), card ${k + 1}`;
    if(!c || typeof c !== 'object'){ errs.push(`${ct} must be an object`); return; }
    cards++;
    if(c.kind !== 'explain' && c.kind !== 'connect') errs.push(`${ct}: kind must be "explain" or "connect"`);
    if(!str(c.q)) errs.push(`${ct}: q (the question) is missing`);
    if(!str(c.ans)) errs.push(`${ct}: ans (the model answer) is missing`);
    if(c.note !== undefined && !str(c.note)) errs.push(`${ct}: note, when given, must be text`);
    [c.q, c.ans, c.note].forEach(v => plain(v, ct));
    if(!Array.isArray(c.pts) || !c.pts.length) errs.push(`${ct}: pts must list the parts of the answer`);
    else c.pts.forEach((p, j) => { if(!Array.isArray(p) || p.length !== 2 || !str(p[0]) || !str(p[1])) errs.push(`${ct}: part ${j + 1} must be [text, where]`); else p.forEach(v => plain(v, `${ct}, part ${j + 1}`)); });
  });
});
['project'].forEach(k => { if(typeof OPT[k] !== 'string') errs.push(`option ${k} must be text`); });
['chrome', 'voice'].forEach(k => { if(typeof OPT[k] !== 'boolean') errs.push(`option ${k} must be true or false`); });
if(errs.length) throw new Error(errs.slice(0, 6).join('; ') + (errs.length > 6 ? ` (and ${errs.length - 6} more)` : ''));
STEP = {sections: EXPLAIN_IT.length, cards};
