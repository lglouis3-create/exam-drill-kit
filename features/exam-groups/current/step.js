/* exam-groups build step: the course's EXAM_GROUPS and the module's options checked
   before anything is written. EXAM_GROUPS is declared (a data file listed in course.js
   `files`); every entry of `sections` (and `otherwise`) puts its section in one exam and
   under at least one professor: a lecture id course.js `lectures` lists (with a whole
   `exam` number and a `prof`), a list of them, or {lectures, exam, prof}; every id it names
   is an id written in a reading tab (an element's id, or the id the core gives an <h3> that
   has none: <tab>-<n>, views.js renderDoc, counted with the figures of diagrams.js that
   <!--DIA:key--> puts in); every professor an entry names, itself or through its lectures,
   is in course.js `professors`; `lines` is {<exam number>: {<professor>: text}}; the options
   are of their kind. Three things are checked in the browser (test.js on the course's page),
   because what starts a section is a CSS selector: which sections have no entry, which
   entries name an id that starts no section (the module's api `unused`), and a heading
   between sections that starts none (`stray`). */
const errs = [];
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
if(typeof EXAM_GROUPS === 'undefined') throw new Error('EXAM_GROUPS is not declared: put it in a data file listed in course.js `files` (features/exam-groups/current/exam-groups.js says what it holds)');
if(!isObj(EXAM_GROUPS)) throw new Error('EXAM_GROUPS must be an object: {sections: {<section id>: <lecture id> | [<lecture ids>] | {lectures, exam, prof}}, otherwise?, lines?}');
const TABS = ['guide', 'tell', 'ref'];
const extra = Object.keys(EXAM_GROUPS).filter(k => !['sections', 'otherwise', 'lines'].includes(k));
if(extra.length) errs.push(`EXAM_GROUPS has ${extra.join(', ')}; it takes sections, otherwise and lines`);

const lec = {};
(COURSE.lectures || []).forEach(l => { if(l && l.id != null) lec[String(l.id)] = l; });
const profOk = p => typeof p === 'string' && p.trim() !== '';
const PROFS = Array.isArray(COURSE.professors) ? COURSE.professors : [];
if(!PROFS.length) errs.push('course.js `professors` lists no professor: the professor folders follow it');
const listed = (what, ps) => { const out = ps.filter(p => !PROFS.includes(p)); if(out.length) errs.push(`${what} names professor ${out.map(p => JSON.stringify(p)).join(', ')}, which course.js \`professors\` does not list`); };
function where(what, v){
  let lecs = [], exam = null, prof = null;
  if(typeof v === 'string' || Array.isArray(v)) lecs = [].concat(v);
  else if(isObj(v)){
    const bad = Object.keys(v).filter(k => !['lectures', 'exam', 'prof'].includes(k));
    if(bad.length) return errs.push(`${what} has ${bad.join(', ')}; an entry takes lectures, exam and prof`);
    lecs = v.lectures == null ? [] : [].concat(v.lectures); exam = v.exam == null ? null : v.exam; prof = v.prof == null ? null : v.prof;
  } else return errs.push(`${what} must be a lecture id, a list of lecture ids, or {lectures, exam, prof}`);
  const miss = lecs.filter(id => (typeof id !== 'string' && typeof id !== 'number') || !lec[String(id)]);
  if(miss.length) return errs.push(`${what} names ${miss.map(x => JSON.stringify(x)).join(', ')}, which course.js \`lectures\` does not list`);
  const ls = lecs.map(id => lec[String(id)]);
  if(exam != null && !(Number.isInteger(exam) && exam >= 1)) return errs.push(`${what} has exam ${JSON.stringify(exam)}, not a whole number from 1`);
  if(exam == null){
    const badEx = ls.filter(l => !(Number.isInteger(l.exam) && l.exam >= 1)).map(l => l.id);
    if(badEx.length) return errs.push(`${what}: lecture ${badEx.join(', ')} has no whole \`exam\` number in course.js`);
    if(!ls.length) return errs.push(`${what} names no lecture and no exam`);
  }
  if(prof != null){
    const ps = [].concat(prof);
    if(!ps.length || ps.some(p => !profOk(p))) return errs.push(`${what} has prof ${JSON.stringify(prof)}: a professor's name, or a list of names`);
    listed(what, ps);
  } else {
    const badP = ls.filter(l => !profOk(l.prof)).map(l => l.id);
    if(badP.length) return errs.push(`${what}: lecture ${badP.join(', ')} has no \`prof\` in course.js`);
    if(!ls.length) return errs.push(`${what} names no lecture and no prof`);
    ls.forEach(l => listed(`${what}: lecture ${l.id}`, [l.prof]));
  }
}

// the ids the reading tabs have: every id="..." written in them, and the ids the core gives <h3>s with none
const ids = {};
const SRC = {guide: () => GUIDE_HTML, tell: () => TELL_HTML, ref: () => REFERENCE_HTML};
TABS.forEach(t => {
  let html = '';
  try { html = String(SRC[t]()); } catch(e){ return; }
  html = html.replace(/<!--DIA:([\w-]+)-->/g, (m, k) => (typeof DIA !== 'undefined' && DIA && DIA[k]) ? String(DIA[k]) : '');
  for(const m of html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)) ids[m[1]] = t;
  let i = 0;
  for(const m of html.matchAll(/<h3([^>]*)>/g)) if(!/\bid=/.test(m[1])) ids[`${t}-${i++}`] = t;
});

const S = EXAM_GROUPS.sections;
if(S != null && !isObj(S)) errs.push('EXAM_GROUPS.sections must be an object: {<section id>: <where it goes>}');
else if(S != null) for(const [id, v] of Object.entries(S)){
  if(!ids[id]) errs.push(`EXAM_GROUPS.sections names "${id}", which no reading tab (Guides, Tell apart, Reference) has as an id`);
  where(`EXAM_GROUPS.sections["${id}"]`, v);
}
if(EXAM_GROUPS.otherwise != null) where('EXAM_GROUPS.otherwise', EXAM_GROUPS.otherwise);
if(S == null && EXAM_GROUPS.otherwise == null) errs.push('EXAM_GROUPS has neither sections nor otherwise: no section would have an exam');
const Ln = EXAM_GROUPS.lines;
if(Ln != null){
  if(!isObj(Ln)) errs.push('EXAM_GROUPS.lines must be {<exam number>: {<professor>: text}}');
  else for(const [n, row] of Object.entries(Ln)){
    if(!/^[1-9][0-9]*$/.test(n)) errs.push(`EXAM_GROUPS.lines has "${n}", not an exam number`);
    if(!isObj(row) || Object.values(row).some(x => typeof x !== 'string')) errs.push(`EXAM_GROUPS.lines[${n}] must be {<professor>: text}`);
  }
}

// the options
if(!Array.isArray(OPT.tabs) || !OPT.tabs.length || OPT.tabs.some(t => !TABS.includes(t)) || new Set(OPT.tabs).size !== OPT.tabs.length)
  errs.push(`option tabs is ${JSON.stringify(OPT.tabs)}: one or more of "guide", "tell", "ref", each once`);
if(!isObj(OPT.start) || Object.keys(OPT.start).some(t => !TABS.includes(t)) || Object.values(OPT.start).some(s => typeof s !== 'string' || !s.trim()))
  errs.push(`option start is ${JSON.stringify(OPT.start)}: {<tab>: <CSS selector>} for "guide", "tell" or "ref"`);
for(const o of ['switch', 'byProfessor']) if(typeof OPT[o] !== 'boolean') errs.push(`option ${o} must be true or false`);
if(!isObj(OPT.profNames) || Object.entries(OPT.profNames).some(([k, v]) => typeof v !== 'string' || !v.trim()))
  errs.push('option profNames must be {<professor as course.js spells it>: <name shown>}');
if(errs.length) throw new Error(errs.slice(0, 8).join('; ') + (errs.length > 8 ? ` (and ${errs.length - 8} more)` : ''));
STEP = null;
