/* ==========================================================================
   EXAM FOLDERS IN THE READING TABS (feature module exam-groups v2)
   ==========================================================================
   Ported from DEENT src/examfold_ui.js (DEENT 955e7ba, the state after main
   a9158c3; the file's first commit is b7fb866, 2026-11-14). Louis asked for it
   in DEENT ("don't forget to put the guide, tell apart, references into exam 1
   and exam 2 folders please", 2026-11-13; "pick the exam, then the professor",
   2026-12-05) and for his Renal course ("One folder per exam and when each
   opens it has the specific professors split up", 2026-12-16).

   What it does, in Guides, Tell apart and Reference (option `tabs`):
   - every top-level section of the tab (a top-level element that matches the
     option `start`, by default `section, h3`, and everything after it up to the
     next one) goes into the folder of its exam, one <details> per exam;
   - inside an exam's folder, one <details> per professor, in course.js
     `professors` order, open unless the reader closed it; a section that
     belongs to more than one professor goes in an "Across professors" folder,
     first, whose line names them in course.js order (option
     `byProfessor: false`: no professor folders, no rows);
   - inside a professor's folder, each section is a row (DEENT's .prow): the
     section's heading (its start when that is a heading, else the heading that
     is its first element) is the row's header and the rest of the section opens
     under it, so the folder opens on a short list of headings; rows start
     closed. A row of the "Across professors" folder names its professors under
     its heading (DEENT's tags). A section with no heading of its own is drawn
     as written, without a row;
   - when an exam's folder is at least 900 px wide (a CSS container query on
     the folder's own width, not the screen's: the kit's page is at most 860 px
     wide, --maxw, so this needs a course that widens it) the professors'
     folders stand two to a row; the "Across professors" folder, a folder with
     a row open, a folder alone and the note on earlier exams take the whole
     width (DEENT, from 1100 px of screen). Professors' colours follow course.js
     `professors`: eight distinct, then the same eight again;
   - with the option `switch` (on by default) and two or more exams, a row of
     buttons above the folders, one per exam with its date, shows one exam's
     folder at a time; the others are closed and hidden with
     hidden="until-found", so find-in-page still reaches them where the browser
     supports it (the folder then opens and the switch follows: the
     `beforematch` event). Without the switch every exam folder has its own
     header and opens and closes on its own;
   - an exam whose paper also draws on earlier exams (an `exams[].pools` filter
     `{exam: [...]}` without the exam itself) says so at the end of its folder,
     with a button to each of those exams (the focus then goes to that exam's
     button in the switch).

   Which exam and professor a section belongs to comes from the course's own
   data, never from the heading's words: EXAM_GROUPS, in a data file listed in
   course.js `files`:
       const EXAM_GROUPS = {
         sections: {                     // section id -> where it goes
           'ref-l1-classes': 'L01',      //   a lecture: its `exam` and `prof`
           'ref-p8-sun': ['L03c', 'L08'],//   lectures: the latest exam of them, each one's professor
           'tell-ex4-ar': {exam: 4, prof: 'Lam'},          // or said outright
           'ref-ex4-uri': {lectures: ['L20'], exam: 4},    // or both
         },
         otherwise: 'L01',               // optional: where every section not named goes
         lines: {2: {Patel: 'Dermatitis, acne, ...'}},   // optional: a line under a professor's name
       };
   Every professor named, outright or through a lecture's `prof`, must be in
   course.js `professors`. A section's id is the id of its first element, else
   of the first <h3 id> in it; an <h3> with no id gets the id the core would
   give it (`<tab>-<n>`, views.js renderDoc, counted after the figures of
   diagrams.js that <!--DIA:key--> puts in, which are put in here first for
   that), so the ids and links of the tab are the same as without this module.
   A section with no entry (and no `otherwise`) goes with the section before it
   (the first ones: with the next that has one), so nothing is ever left
   outside a folder; the module's test fails on the course's page until every
   section has one, until every entry names a section start (`unused`), and
   while a top-level heading that is not below the sections' own headings sits
   between two sections without starting one (`stray`: an <h2> between <h3>
   sections is filed with the section before it, where it may not belong). The
   build step refuses entries that name a lecture course.js does not list, a
   professor course.js `professors` does not list, or an id no tab has.

   The folders and rows are <details>: find-in-page opens a closed one around
   a match (where the browser supports it), the core's place across a reload
   records which <details> are open (the headers' text is the same open or
   closed: "Open" and "Close" are drawn by the stylesheet, in elements hidden
   from screen readers), and the toggle event fires however a folder opens,
   which is where its tables are measured for their side cue (views.js sideCue
   skips a box that is not on screen).

   Everything that goes to a place inside a folder finds it open: a jump
   (`data-jump`: "Explain more", the review plan's "Read") draws the tab with
   the target's exam shown and its folders and row open; the "Jump to a
   section" list (which shows the exam's own sections when the switch is on,
   each exam's under its name), an in-page link and a `data-xgo` button open
   the folders and the row around their target first; a jump or link to a
   section whose heading became its row's header lands on the row; the Back
   button draws the tab with the folders and rows as they were when the reader
   left it; printing opens every folder and row and closes them after (with
   the switch, each exam folder's header is printed as the exam's heading).

   Stored, on this device only, through the core's `store` under the course's
   namespace (never in the progress, the history or another profile's keys):
     <ns>:readExam      {<tab>: {exam: <exam number>, active: <the course.js
                        activeExam it was picked under>}}: the exam the reader
                        picked with the switch, per tab (DEENT's key; the
                        shape is new here: a pick made under another active
                        exam, or stored in DEENT's shape {<tab>: <number>}, is
                        not used)
     <ns>:readExamOpen  {<tab>: {"<exam>": true|false, "<exam>/<professor>":
                        true|false}}: the folders the reader opened or closed by
                        their own header (DEENT's key; the professor entries are
                        new here)
   Rows are never stored. A folder opened by a jump, a link, find-in-page, the
   place after a reload or printing is not remembered. With nothing stored,
   the exam shown (or open) is the active exam's (COURSE.activeExam), else the
   latest exam before it, else the latest; professor folders start open.

   What changed from DEENT's copy: the exam and professor of each section come
   from EXAM_GROUPS and course.js instead of the maps typed into the file
   (TOPIC_DECKS, SECTION_EXAM, DECK_PROF, SECTION_PROF, PROF_LINE, PROFS); a
   professor's card is a folder (<details>, open at first) where DEENT drew a
   card that is always open, and has no initial avatar; the folders are built
   in the tab's HTML before the core draws it (X.reading), not moved after
   (DEENT wrapped renderGuide, renderTell, renderRef); the Back and jump state
   rides on the core's own Back list (RET) through click listeners, not by
   wrapping jump() or RET.push (in the kit core only a data-jump button makes
   a Back entry: views.js jump()); the core's
   placeAnchor and placeScroll are not wrapped (modules do not wrap engine
   functions: features/README.md), so the place after a reload is the core's
   own and the line it keeps can be one inside a closed folder or row. Left in
   DEENT, as its own course parts: the Topics exam folders, the Diagrams tab's
   folders and key, Tell apart's list of the Diseases tab's comparisons,
   pausing a walkthrough or narrated figure in a folder or row that closes, the
   slide citations repeated as the first line of a row, the stars, slide links
   and text cleaning of other DEENT files, and its tab-drawing cache
   (tabspeed_ui.js).
   ========================================================================== */
if(typeof EXAM_GROUPS === 'undefined' || !EXAM_GROUPS || typeof EXAM_GROUPS !== 'object' || Array.isArray(EXAM_GROUPS))
  throw new Error('exam-groups needs EXAM_GROUPS, in a data file listed in course.js `files`');
const EGD = EXAM_GROUPS;
const EG_ALL = ['guide', 'tell', 'ref'];
const EG_TABS = (Array.isArray(OPT.tabs) ? OPT.tabs : EG_ALL).filter(t => EG_ALL.includes(t));
const EG_START = {guide: 'section, h3', tell: 'section, h3', ref: 'section, h3'};
const egStart = t => (OPT.start && typeof OPT.start[t] === 'string' && OPT.start[t].trim()) || EG_START[t];
const EG_SRC = {guide: () => GUIDE_HTML, tell: () => TELL_HTML, ref: () => REFERENCE_HTML};
const EG_SW = OPT.switch !== false, EG_BYPROF = OPT.byProfessor !== false;
const EG_ACROSS = '*';     // the key of the "Across professors" folder
const egH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const egPlural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const egHas = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const EG_LEC = {};
(COURSE.lectures || []).forEach(l => { if(l && l.id != null) EG_LEC[String(l.id)] = l; });
// an exam's number: the digits that end its id ('exam2' -> 2), the number lectures' `exam` uses
const egNum = e => { const m = String((e && e.id) || '').match(/(\d+)$/); return m ? +m[1] : null; };
const egExam = n => (COURSE.exams || []).find(e => egNum(e) === n) || null;
const EG_ACTIVE = egNum((COURSE.exams || []).find(e => e.id === COURSE.activeExam) || {id: COURSE.activeExam});
const egProfs = () => (Array.isArray(COURSE.professors) ? COURSE.professors : []);
const egName = p => (OPT.profNames && typeof OPT.profNames[p] === 'string' && OPT.profNames[p]) || p;
const egLabel = n => { const e = egExam(n); return (e && e.name) || ('Exam ' + n); };
// the folder's title: the exam's name and the block its lectures are grouped under (DEENT: "Exam 1 · Lectures 1–4")
function egTitle(n){
  const name = egLabel(n), lec = (COURSE.lectures || []).find(l => l && l.exam === n && l.module);
  const mod = lec ? String(lec.module).replace(/^Exam \d+:\s*/, '') : '';
  return mod && mod !== name ? name + ' · ' + mod : name;
}
const egLine = (n, p) => { const L = EGD.lines && (EGD.lines[n] || EGD.lines[String(n)]); return L && typeof L[p] === 'string' ? L[p] : ''; };

/* where one entry of EXAM_GROUPS puts a section: {exam, profs}, or {bad: why} */
function egResolve(v){
  if(v == null) return {bad: 'is empty'};
  let lecs = [], exam = null, prof = null;
  if(typeof v === 'string' || Array.isArray(v)) lecs = [].concat(v);
  else if(typeof v === 'object'){ lecs = v.lectures == null ? [] : [].concat(v.lectures); exam = v.exam == null ? null : v.exam; prof = v.prof == null ? null : v.prof; }
  else return {bad: 'is not a lecture id, a list of them or {lectures, exam, prof}'};
  const ls = lecs.map(id => EG_LEC[String(id)]), miss = lecs.filter((id, i) => !ls[i]);
  if(miss.length) return {bad: `names ${miss.join(', ')}, which course.js \`lectures\` does not list`};
  if(exam == null){ const ns = ls.map(l => l.exam).filter(n => Number.isInteger(n) && n > 0); exam = ns.length ? Math.max.apply(null, ns) : null; }
  const profs = [];
  (prof != null ? [].concat(prof) : ls.map(l => l.prof)).forEach(p => { if(typeof p === 'string' && p && !profs.includes(p)) profs.push(p); });
  if(!Number.isInteger(exam) || exam < 1) return {bad: 'gives no exam number (its own `exam` or its lectures\')'};
  if(!profs.length) return {bad: 'gives no professor (its own `prof` or its lectures\')'};
  const out = profs.filter(p => !egProfs().includes(p));
  if(out.length) return {bad: `names professor ${out.join(', ')}, which course.js \`professors\` does not list`};
  return {exam, profs};
}

/* ---------- the reader's own choices, this device only ---------- */
const EG_KSEL = () => NS + ':readExam', EG_KOPEN = () => NS + ':readExamOpen';
const egObj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const egRead = k => { try { return egObj(JSON.parse(store.get(k) || '{}')) || {}; } catch(e){ return {}; } };
// the exam picked is kept with the active exam it was picked under: once course.js moves on to another active exam,
// the pick is no longer used (and a bare number, DEENT's shape, which says nothing of the active exam, is not used either)
function egSaveSel(tab, n){
  try { const v = egRead(EG_KSEL()); v[tab] = {exam: n, active: COURSE.activeExam == null ? null : String(COURSE.activeExam)}; store.set(EG_KSEL(), JSON.stringify(v)); } catch(e){ /* the switch still works for this visit */ }
}
function egPicked(tab){
  const v = egObj(egRead(EG_KSEL())[tab]);
  return v && Number.isInteger(v.exam) && v.active === (COURSE.activeExam == null ? null : String(COURSE.activeExam)) ? v.exam : null;
}
function egSaveOpen(tab, key, on){
  try {
    const v = egRead(EG_KOPEN()), t = egObj(v[tab]) || (v[tab] = {});
    t[key] = !!on; store.set(EG_KOPEN(), JSON.stringify(v));
  } catch(e){ /* the folder still opens and closes */ }
}
// the exam shown when nothing else says: the active exam's, else the latest before it, else the latest
function egDefault(nums){
  const a = EG_ACTIVE;
  if(a != null && nums.includes(a)) return a;
  const before = nums.filter(x => a != null && x < a);
  return before.length ? Math.max.apply(null, before) : Math.max.apply(null, nums);
}

/* ---------- page memory ---------- */
const EGS = {sel: {}, drawn: {}, unassigned: {}, bad: {}, stray: {}, used: {}, print: null};
let EG_WANT = null;        // {view, id}: the target of a jump in progress
let EG_LEFT = null;        // the folders of the tab a jump leaves, for its Back entry (and for a jump inside one tab)
let EG_LEFT_N = 0;         // RET's length before that jump
let EG_BACK = null;        // the folders the Back button returns to
function egSnap(view){
  if(!EG_TABS.includes(view)) return null;
  const pane = document.getElementById('v-' + view);
  const fs = pane ? pane.querySelectorAll(':scope > details.egx') : [];
  if(!fs.length) return null;
  const open = {};
  fs.forEach(f => { open[f.dataset.egExam] = f.open; });
  pane.querySelectorAll('details.egp').forEach(p => { open[p.dataset.egKey] = p.open; });
  pane.querySelectorAll('details.egr').forEach(r => { open[r.dataset.egRow] = r.open; });
  return {view, exam: EGS.sel[view] == null ? null : EGS.sel[view], open};
}

/* ---------- the folders, built in the tab's HTML before the core draws it ---------- */
const EG_HEADS = 'h1, h2, h3, h4, h5, h6';
const egRank = p => { const i = egProfs().indexOf(p); return i < 0 ? egProfs().length : i; };
const egByRank = ps => ps.slice().sort((a, b) => egRank(a) - egRank(b));   // a stable sort: course.js `professors` order
// the heading a section's row shows: the section's start when it is a heading, else the heading that is its first element
function egHeadOf(s){
  if(s.matches(EG_HEADS)) return s;
  const k = s.firstElementChild;
  return k && k.matches(EG_HEADS) ? k : null;
}
function egGroups(runs){
  const by = new Map();
  runs.forEach(r => {
    const k = r.profs.length > 1 ? EG_ACROSS : r.profs[0];
    if(!by.has(k)) by.set(k, {key: k, profs: [], runs: []});
    const g = by.get(k); g.runs.push(r);
    r.profs.forEach(p => { if(!g.profs.includes(p)) g.profs.push(p); });
  });
  by.forEach(g => { g.profs = egByRank(g.profs); });
  const rank = k => k === EG_ACROSS ? -1 : egRank(k);
  return [...by.values()].sort((a, b) => rank(a.key) - rank(b.key));
}
// a professor's colour, by their place in course.js `professors`: eight distinct colours, then the same eight again
const EG_CLS = ['sik', 'yen', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];
const egCls = p => { const i = egProfs().indexOf(p); return 'egp-' + EG_CLS[(i < 0 ? 0 : i) % EG_CLS.length]; };
// one section as a row of a professor's folder (DEENT makeRow): its heading is the row's header, the rest opens under it;
// a section for several professors names them under its heading (DEENT tagsHTML)
function egRow(doc, r, open){
  const head = egHeadOf(r.nodes[0]);
  if(!head) return null;
  const row = doc.createElement('details');
  row.className = 'egr'; row.dataset.egSec = r.id; row.dataset.egRow = r.key;
  const sum = doc.createElement('summary');
  sum.className = 'egrsum';
  sum.appendChild(head);         // the start itself, or the heading taken out of the start (the start stays under it)
  if(r.profs.length > 1){
    const t = doc.createElement('span');
    t.className = 'egrtags';
    t.innerHTML = egByRank(r.profs).map(p => `<span class="egtag ${egCls(p)}">${egH(egName(p))}</span>`).join('');
    sum.appendChild(t);
  }
  const chev = doc.createElement('span');
  chev.className = 'egrchev'; chev.setAttribute('aria-hidden', 'true');
  sum.appendChild(chev);
  row.appendChild(sum);
  if(head !== r.nodes[0]){ row.dataset.egMoved = '1'; row.appendChild(r.nodes[0]); }
  r.nodes.slice(1).forEach(x => row.appendChild(x));
  if(open) row.open = true;
  return row;
}
function egCross(doc, body, n, nums){
  const e = egExam(n) || {};
  const pool = (e.pools || []).find(p => p && p.filter && Array.isArray(p.filter.exam) && !p.filter.exam.includes(n));
  if(!pool) return;
  const olds = pool.filter.exam.filter(x => nums.includes(x));
  if(!olds.length) return;
  const names = olds.map(egLabel), say = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const el = doc.createElement('div');
  el.className = 'egcross';
  el.innerHTML = `<p>${egH(egLabel(n))} also has ${pool.marks ? egH(pool.marks) + ' questions' : 'questions'} from ${egH(say)}. Their pages are under ` +
    olds.map(x => `<button type="button" data-eg-go="${x}">${egH(egLabel(x))}</button>`).join(' ') + '.</p>';
  body.appendChild(el);
}
// a figure drawn in diagrams.js (<!--DIA:key-->) put in as the core puts it (views.js refFigures), before the <h3>s are
// counted: an <h3> with no id inside a figure is numbered by the core with the others, so it is numbered here the same way
const egDia = html => html.replace(/<!--DIA:([\w-]+)-->/g, (m, k) => (typeof DIA !== 'undefined' && DIA && DIA[k]) ? String(DIA[k]) : '');
function egFold(tab, html){
  EGS.unassigned[tab] = []; EGS.bad[tab] = []; EGS.stray[tab] = []; EGS.used[tab] = []; EGS.drawn[tab] = null;
  // the ids the core gives headings that have none (views.js renderDoc), counted the same way, on the tab as the core draws it
  let i = 0;
  const ided = egDia(html).replace(/<h3([^>]*)>/g, (m, a) => /\bid=/.test(a) ? m : `<h3 id="${tab}-${i++}"${a}>`);
  const tpl = document.createElement('template');
  tpl.innerHTML = ided;
  const frag = tpl.content, doc = frag.ownerDocument, kids = [...frag.childNodes], startSel = egStart(tab);
  const starts = kids.filter(n => n.nodeType === 1 && n.matches(startSel));
  if(!starts.length) return html;
  const sid = s => s.id || ((s.querySelector('h3[id]') || {}).id) || '';
  const map = egObj(EGD.sections) || {};
  const got = starts.map(s => {
    const id = sid(s);
    if(id && egHas(map, id)){
      EGS.used[tab].push(id);
      const r = egResolve(map[id]);
      if(!r.bad) return r;
      EGS.bad[tab].push({id, why: r.bad});
      return null;
    }
    if(EGD.otherwise != null){ const r = egResolve(EGD.otherwise); if(!r.bad) return r; }
    EGS.unassigned[tab].push(id || '(a ' + s.tagName.toLowerCase() + ' with no id)');
    return null;
  });
  // a section with no entry goes with the one before it; the first ones with the next that has one
  for(let k = 1; k < got.length; k++) if(!got[k]) got[k] = got[k - 1];
  const first = got.find(Boolean) || {exam: EG_ACTIVE || 1, profs: [egProfs()[0] || 'Professor']};
  for(let k = 0; k < got.length && !got[k]; k++) got[k] = first;
  const runs = starts.map((s, k) => {
    const a = kids.indexOf(s), b = k + 1 < starts.length ? kids.indexOf(starts[k + 1]) : kids.length;
    // the key Back's snapshot keeps the row under: its section's id, else its place among the tab's sections
    const id = sid(s);
    return {id, key: id ? 'r:' + id : 'r#' + k, nodes: kids.slice(a, b), exam: got[k].exam, profs: got[k].profs};
  });
  // a top-level heading inside a section that is not below the section's own heading (an <h2> between <h3> sections,
  // say) does not start a section and so is filed with the section before it, where it may not belong: it is reported,
  // as a section with no entry is, and the module's test fails on the course's page until the tab or `start` is changed
  runs.forEach(r => {
    const h = egHeadOf(r.nodes[0]), lev = h ? +h.tagName.slice(1) : 6;
    r.nodes.slice(1).forEach(x => { if(x.nodeType === 1 && x.matches(EG_HEADS) && +x.tagName.slice(1) <= lev)
      EGS.stray[tab].push({after: r.id, tag: x.tagName.toLowerCase(), id: x.id || '', text: (x.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)}); });
  });
  const prelude = kids.slice(0, kids.indexOf(starts[0]));
  const nums = [...new Set(runs.map(r => r.exam))].sort((a, b) => a - b);
  // what the drawing starts from: a jump's target first, then Back or a jump inside this tab, then the reader's own choices
  const want = EG_WANT && EG_WANT.view === tab && EG_WANT.id ? frag.getElementById(EG_WANT.id) : null;
  const wantRun = want ? runs.find(r => r.nodes.some(n => n === want || (n.contains && n.contains(want)))) : null;
  const base = EG_BACK && EG_BACK.view === tab ? EG_BACK
    : EG_LEFT && EG_LEFT.view === tab && EG_WANT && EG_WANT.view === tab ? EG_LEFT : null;
  const stored = egObj(egRead(EG_KOPEN())[tab]) || {}, storedSel = egPicked(tab);
  const useSw = EG_SW && nums.length > 1;
  // the exam the folders default to (Back's snapshot, else the reader's stored pick, else the active exam's), and the exam
  // shown: a jump's target's exam. Without the switch a jump opens its target's exam as well, and every other exam
  // folder keeps its own state (stored, else open only for the default exam)
  const dflt = base && nums.includes(base.exam) ? base.exam : nums.includes(storedSel) ? storedSel : egDefault(nums);
  const sel = wantRun ? wantRun.exam : dflt;
  const openOf = (key, fallback) => base && egHas(base.open, key) ? !!base.open[key] : egHas(stored, key) ? !!stored[key] : fallback;

  const out = document.createElement('template'), c = out.content;
  prelude.forEach(n => c.appendChild(n));
  // the core puts the "Jump to a section" list after the tab's first paragraph: one is kept above the folders
  if(!prelude.some(n => n.nodeType === 1 && (n.matches('p') || n.querySelector('p')))){
    const p = doc.createElement('p'); p.className = 'egnavat'; p.hidden = true; c.appendChild(p);
  }
  if(useSw){
    const sw = doc.createElement('div');
    sw.className = 'egsw'; sw.id = 'egsw-' + tab;
    sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Show the pages for one exam');
    sw.style.setProperty('--egn', String(nums.length));
    sw.innerHTML = nums.map(n => {
      const d = String((egExam(n) || {}).date || '').split(',')[0].trim();
      // the name and the date are two lines on the button: its accessible name keeps them apart
      return `<button type="button" data-eg-n="${n}" aria-pressed="${n === sel}" aria-label="${egH(egLabel(n) + (d ? ', ' + d : ''))}"><b>${egH(egLabel(n))}</b>${d ? `<small>${egH(d)}</small>` : ''}</button>`;
    }).join('');
    c.appendChild(sw);
  }
  nums.forEach(n => {
    const mine = runs.filter(r => r.exam === n), e = egExam(n) || {}, title = egTitle(n);
    const nprof = new Set(mine.reduce((a, r) => a.concat(r.profs), [])).size;
    const meta = [e.date || '', EG_BYPROF ? egPlural(nprof, 'professor') : '', egPlural(mine.length, 'section')].filter(Boolean).join(' · ');
    const f = doc.createElement('details');
    f.className = 'egx' + (useSw ? ' egxsw' : '');
    f.id = `egx-${tab}-${n}`;
    f.dataset.egTab = tab; f.dataset.egExam = String(n); f.dataset.egTitle = title;
    f.innerHTML = `<summary class="eghead"><span class="egbtn"><span class="egtxt"><span class="egname">${egH(title)}</span>` +
      `<span class="egmeta">${egH(meta)}</span></span><span class="egchev" aria-hidden="true"><i>›</i></span></span></summary><div class="egbody"></div>`;
    const body = f.querySelector('.egbody');
    const isOpen = useSw ? n === sel : (wantRun && wantRun.exam === n) || openOf(String(n), n === dflt);
    if(isOpen) f.open = true;
    else if(useSw) f.setAttribute('hidden', 'until-found');
    if(EG_BYPROF){
      egGroups(mine).forEach((g, gi) => {
        const p = doc.createElement('details');
        p.className = 'egp' + (g.key === EG_ACROSS ? ' egpx' : ' ' + egCls(g.key));
        p.id = `egp-${tab}-${n}-${gi + 1}`;
        p.dataset.egKey = n + '/' + g.key;
        const name = g.key === EG_ACROSS ? 'Across professors' : egName(g.key);
        const line = g.key === EG_ACROSS ? 'Sections for more than one professor: ' + g.profs.map(egName).join(', ') : egLine(n, g.key);
        p.innerHTML = `<summary class="egphead"><span class="egptxt"><span class="egpname">${egH(name)}</span>` +
          `${line ? `<span class="egpline">${egH(line)}</span>` : ''}</span><span class="egpcount">${egH(egPlural(g.runs.length, 'section'))}</span>` +
          `<span class="egpchev" aria-hidden="true"></span></summary><div class="egpbody"></div>`;
        const pb = p.querySelector('.egpbody');
        // each section a row, closed unless a jump goes into it or Back or a jump inside the tab returns to it open
        g.runs.forEach(r => {
          const row = egRow(doc, r, r === wantRun || !!(base && base.open[r.key]));
          if(row) pb.appendChild(row); else r.nodes.forEach(x => pb.appendChild(x));
        });
        if((wantRun && g.runs.includes(wantRun)) || openOf(p.dataset.egKey, true)) p.open = true;
        body.appendChild(p);
      });
    } else mine.forEach(r => r.nodes.forEach(x => body.appendChild(x)));
    egCross(doc, body, n, nums);
    c.appendChild(f);
  });
  EGS.sel[tab] = useSw ? sel : null;
  EGS.drawn[tab] = {exams: nums.slice(), sections: runs.map(r => ({id: r.id, exam: r.exam, profs: r.profs.slice()})), switch: useSw};
  return out.innerHTML;
}
// the ids written in a reading tab's own HTML, and its length (the tabs' HTML never changes during a visit)
const EG_IDRE = /\bid\s*=\s*["']([^"']+)["']/g, EG_OWN = {};
const egIdsIn = html => new Set([...String(html).matchAll(EG_IDRE)].map(m => m[1]));
function egOwn(t){
  if(!EG_OWN[t]){ let s = ''; try { s = String(EG_SRC[t]()); } catch(e){ /* a tab the course does not have */ } EG_OWN[t] = {len: s.length, ids: [...egIdsIn(s)]}; }
  return EG_OWN[t];
}
// which reading tab this HTML is: the tab on screen, and never the export of all three from Settings (views.js readingHtml).
// HTML an earlier module's reading hook changed is the tab being drawn when it still holds at least half of that tab's ids
// (half of its length, for a tab with no id); a part of a tab, or another tab's HTML, is left as it is
function egTabOf(html){
  if(typeof VIEW === 'undefined' || !EG_TABS.includes(VIEW)) return null;
  for(const t of EG_ALL){ try { if(html === EG_SRC[t]()) return t === VIEW ? t : null; } catch(e){ /* a tab the course does not have */ } }
  const own = egOwn(VIEW);
  if(!own.len) return null;
  if(!own.ids.length) return String(html).length * 2 >= own.len ? VIEW : null;
  const has = egIdsIn(html);
  return own.ids.filter(id => has.has(id)).length * 2 >= own.ids.length ? VIEW : null;
}
X.reading(html => { const tab = egTabOf(html); return tab ? egFold(tab, html) : html; });

/* ---------- after the core draws: the switch, the headers, the jump list ---------- */
function egMeasure(el){
  try { if(typeof sideCue === 'function') el.querySelectorAll('.tscroll').forEach(b => { try { sideCue(b); } catch(e){} }); } catch(e){ /* measured at the next resize */ }
}
function egSelect(tab, n, user){
  const pane = document.getElementById('v-' + tab);
  const fs = pane ? [...pane.querySelectorAll(':scope > details.egx')] : [];
  if(!fs.some(f => +f.dataset.egExam === n)) return;
  EGS.sel[tab] = n;
  fs.forEach(f => {
    if(+f.dataset.egExam === n){ f.removeAttribute('hidden'); if(!f.open) f.open = true; egMeasure(f); }
    else { if(f.open) f.open = false; if(f.getAttribute('hidden') !== 'until-found') f.setAttribute('hidden', 'until-found'); }
  });
  pane.querySelectorAll(':scope > .egsw [data-eg-n]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.egN === n)));
  egNav(pane, tab);
  if(user) egSaveSel(tab, n);
}
// open every folder around an element (a jump's target, a link's); never stored
function egReveal(el){
  if(!el || !el.closest) return false;
  let did = false;
  for(let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')){
    if(d.matches('details.egx')){
      const tab = d.dataset.egTab, n = +d.dataset.egExam;
      if(d.classList.contains('egxsw')){ if(EGS.sel[tab] !== n || !d.open){ egSelect(tab, n, false); did = true; } }
      else if(!d.open){ d.open = true; egMeasure(d); did = true; }
    } else if(!d.open && d.closest('details.egx')){ d.open = true; egMeasure(d); did = true; }
  }
  return did;
}
// the "Jump to a section" list: each exam's name before its first section; with the switch, the exam shown only
function egNav(pane, tab){
  const nav = pane.querySelector('.refnav');
  if(!nav) return;
  if(!nav.egDone){
    nav.egDone = true;
    let last = null;
    [...nav.querySelectorAll('a[href^="#"]')].forEach(a => {
      let t = null;
      try { t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); } catch(e){}
      const f = t && pane.contains(t) ? t.closest('details.egx') : null;
      if(!f) return;
      a.dataset.egExam = f.dataset.egExam;
      if(f.dataset.egExam !== last){
        const s = document.createElement('span'), b = document.createElement('b');
        s.className = 'egnavx'; s.dataset.egExam = f.dataset.egExam; b.textContent = f.dataset.egTitle;
        s.appendChild(b); a.before(s); last = f.dataset.egExam;
      }
    });
  }
  const sw = !!pane.querySelector(':scope > details.egxsw'), n = EGS.sel[tab];
  nav.querySelectorAll('[data-eg-exam]').forEach(x => x.classList.toggle('egoff', sw && n != null && +x.dataset.egExam !== n));
}
function egGo(tab, n){
  const pane = document.getElementById('v-' + tab), f = document.getElementById(`egx-${tab}-${n}`);
  if(!pane || !f) return;
  if(f.classList.contains('egxsw')){
    egSelect(tab, n, true);
    const sw = pane.querySelector(':scope > .egsw'), b = sw && sw.querySelector(`[data-eg-n="${n}"]`);
    // the button pressed in the note leaves the screen with the exam it was in: the focus goes to the exam's own button
    if(b) try { b.focus({preventScroll: true}); } catch(e){ b.focus(); }
    if(sw && typeof scrollToEl === 'function') scrollToEl(sw);
  }
  else { if(!f.open){ f.open = true; egSaveOpen(tab, String(n), true); egMeasure(f); } if(typeof scrollToEl === 'function') scrollToEl(f); }
}
function egWire(pane, tab){
  const fs = [...pane.querySelectorAll(':scope > details.egx')];
  if(!fs.length) return;
  fs.forEach(f => {
    if(f.egWired) return;
    f.egWired = true;
    const sum = f.querySelector(':scope > summary');
    // only the reader's own tap or key on a header is remembered (a key on a <summary> arrives as a click)
    if(sum) sum.addEventListener('click', () => { if(!f.classList.contains('egxsw')) egSaveOpen(tab, f.dataset.egExam, !f.open); });
    f.addEventListener('toggle', () => {
      if(!f.open) return;
      egMeasure(f);
      if(f.classList.contains('egxsw') && EGS.sel[tab] !== +f.dataset.egExam && !EGS.print) egSelect(tab, +f.dataset.egExam, false);
    });
    f.addEventListener('beforematch', () => { if(f.classList.contains('egxsw') && EGS.sel[tab] !== +f.dataset.egExam) egSelect(tab, +f.dataset.egExam, false); });
  });
  pane.querySelectorAll('details.egp').forEach(p => {
    if(p.egWired) return;
    p.egWired = true;
    const sum = p.querySelector(':scope > summary');
    if(sum) sum.addEventListener('click', () => egSaveOpen(tab, p.dataset.egKey, !p.open));
    p.addEventListener('toggle', () => { if(p.open) egMeasure(p); });
  });
  pane.querySelectorAll('details.egr').forEach(r => {
    if(r.egWired) return;
    r.egWired = true;
    r.addEventListener('toggle', () => { if(r.open) egMeasure(r); });
  });
  const sw = pane.querySelector(':scope > .egsw');
  if(sw && !sw.egWired){
    sw.egWired = true;
    sw.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-eg-n]'); if(b) egSelect(tab, +b.dataset.egN, true); });
  }
  pane.querySelectorAll('.egcross').forEach(x => {
    if(x.egWired) return;
    x.egWired = true;
    x.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-eg-go]'); if(b) egGo(tab, +b.dataset.egGo); });
  });
  // with the switch, one exam is shown: the one the core's place after a reload opened, else the one drawn
  if(fs[0].classList.contains('egxsw') && !EGS.print){
    const cur = EGS.sel[tab], open = fs.filter(f => f.open), curOpen = open.some(f => +f.dataset.egExam === cur);
    if(open.length && !curOpen) egSelect(tab, +open[0].dataset.egExam, false);
    else if(!open.length || open.length > 1 || fs.some(f => +f.dataset.egExam !== cur && !f.hasAttribute('hidden'))) egSelect(tab, cur, false);
  }
  egNav(pane, tab);
}
X.rendered((pane, view) => { if(EG_TABS.includes(view)) egWire(pane, view); });

/* ---------- jumps, links, Back ---------- */
// a section whose heading became its row's header (a <section> whose first element is its heading): a jump or a link to
// the section lands on the row, so its heading is on screen (the core scrolls to the section, now under the heading)
function egLand(id){
  try {
    const el = id ? document.getElementById(id) : null, row = el && el.parentElement ? el.parentElement.closest('details.egr') : null;
    if(row && row.dataset.egMoved && row.dataset.egSec === id && row.open && typeof scrollToEl === 'function') scrollToEl(row);
  } catch(e){ /* it lands on the section */ }
}
document.addEventListener('click', e => {
  try {
    const t = e.target;
    if(!t || !t.closest) return;
    const j = t.closest('[data-jump]');
    if(j){
      // views.js jump(): the tab is drawn with the target's folders open, and the tab left keeps its folders for Back
      const parts = String(j.dataset.jump || '').split(':'), v = parts[0], a = parts[1];
      EG_LEFT = typeof VIEW === 'undefined' ? null : egSnap(VIEW);
      EG_LEFT_N = typeof RET === 'undefined' ? 0 : RET.length;
      EG_WANT = EG_TABS.includes(v) ? {view: v, id: a || null} : null;
      setTimeout(() => { EG_WANT = null; EG_LEFT = null; if(EG_TABS.includes(v)) egLand(a); }, 0);
      return;
    }
    if(t.closest('#backbtn')){
      const r = typeof RET !== 'undefined' && RET.length ? RET[RET.length - 1] : null;
      EG_BACK = r && r.egFolds && r.egFolds.view === r.view ? r.egFolds : null;
      setTimeout(() => { EG_BACK = null; }, 0);
      return;
    }
    // "Jump to a section", an in-page link, a card's "See the figure" (data-xgo): the folders around the target open first
    const a = t.closest('a[href^="#"]'), g = t.closest('[data-xgo]');
    let id = null;
    try { id = a ? decodeURIComponent(a.getAttribute('href').slice(1)) : g ? g.dataset.xgo : null; } catch(err){ id = null; }
    const el = id ? document.getElementById(id) : null;
    if(el && el.closest && el.closest('details.egx')){ egReveal(el); setTimeout(() => egLand(id), 0); }
  } catch(err){ /* the click goes on as before */ }
}, true);
// after views.js has handled the click (this listener is added at start-up, after views.js's own): the Back entry the
// jump made carries the folders of the tab it left
X.start(() => {
  document.addEventListener('click', () => {
    try {
      if(EG_LEFT && typeof RET !== 'undefined' && RET.length > EG_LEFT_N && RET[EG_LEFT_N] && RET[EG_LEFT_N].view === EG_LEFT.view)
        RET[EG_LEFT_N].egFolds = EG_LEFT;
    } catch(e){ /* Back draws the tab as a fresh drawing */ }
  });
});

/* ---------- printing: every folder open for the print, then as it was ---------- */
if(typeof window !== 'undefined' && window.addEventListener){
  window.addEventListener('beforeprint', () => {
    try {
      EGS.print = {y: window.scrollY, shut: [...document.querySelectorAll('details.egx:not([open]), details.egp:not([open]), details.egr:not([open])')],
                   hid: [...document.querySelectorAll('details.egx[hidden]')]};
      EGS.print.hid.forEach(f => f.removeAttribute('hidden'));
      EGS.print.shut.forEach(d => { d.open = true; });
    } catch(e){ /* printed as shown */ }
  });
  window.addEventListener('afterprint', () => {
    try {
      const p = EGS.print; EGS.print = null;
      if(!p) return;
      p.shut.forEach(d => { if(d.isConnected) d.open = false; });
      p.hid.forEach(f => { if(f.isConnected && !f.open) f.setAttribute('hidden', 'until-found'); });
      window.scrollTo(0, p.y);
    } catch(e){ /* left open */ }
  });
}

// for the checks (test.js) and for other modules
X.api({
  tabs: () => EG_TABS.slice(),
  state: tab => ({sel: EGS.sel[tab] == null ? null : EGS.sel[tab], drawn: EGS.drawn[tab] ? JSON.parse(JSON.stringify(EGS.drawn[tab])) : null,
                  unassigned: (EGS.unassigned[tab] || []).slice(), bad: (EGS.bad[tab] || []).map(x => Object.assign({}, x)),
                  stray: (EGS.stray[tab] || []).map(x => Object.assign({}, x))}),
  // the entries of EXAM_GROUPS.sections that name no section start in the tabs drawn so far (the build step accepts any id
  // written in a reading tab; only the browser knows which of them start a section): complete once every tab was drawn
  unused: () => {
    const seen = EG_TABS.filter(t => EGS.used[t]), used = new Set(seen.reduce((a, t) => a.concat(EGS.used[t]), []));
    return {complete: seen.length === EG_TABS.length, ids: Object.keys(egObj(EGD.sections) || {}).filter(id => !used.has(id))};
  },
  select: (tab, n) => egSelect(tab, n, false),
  reveal: egReveal,
  resolve: egResolve,
  colour: p => egCls(p),
  keys: () => ({sel: EG_KSEL(), open: EG_KOPEN()}),
});
