/* Validate the built app: parse the script, check the question bank, exercise the SRS. */
const fs = require('fs');
const vm = require('vm');

const PAGE = require('./built_page');
PAGE.need('test.js');
// the engine without its final boot block, which needs a real DOM
let code;
try { code = PAGE.engine(); }
catch (e) { console.error('FAIL: ' + e.message); process.exit(1); }

// minimal DOM + storage stubs
const store = {};
const el = () => ({ innerHTML:'', textContent:'', classList:{toggle(){},add(){},remove(){},contains(){return false}},
                    setAttribute(){}, querySelectorAll(){return []}, querySelector(){return null}, focus(){}, onclick:null, dataset:{}, style:{}, click(){} });
let PROMPTS = 0;   // the page must never ask for a name on its own
const sandbox = {
  console,
  localStorage:{ getItem:k=>(k in store?store[k]:null), setItem:(k,v)=>{store[k]=String(v)}, removeItem:k=>{delete store[k]} },
  document:{ querySelector:el, querySelectorAll:()=>[], getElementById:el, createElement:el, body:el(),
             addEventListener(){} },   // the page delegates clicks and changes from document
  window:{ scrollTo(){} },
  prompt:()=> { PROMPTS++; return 'TestUser'; },
  alert:()=>{}, confirm:()=>true,
  setTimeout:(f)=>{ f(); return 0; }, clearTimeout(){}, setInterval:()=>0, clearInterval(){},
  Blob:function(){}, URL:{createObjectURL:()=>'', revokeObjectURL(){}}, FileReader:function(){},
  Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, isNaN, parseInt, parseFloat
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
// DIA, DIAGRAMS and READ_LINKS are optional: a course without drawn figures or
// read links may leave them out (views.js reads them the same way).
code += "\nglobalThis.__X={QUESTIONS,TOPICS,IMAGES,COURSE,EXAM,VIEWS,DIA_LIST,ATLAS:typeof ATLAS!=='undefined'?ATLAS:{boards:[]},GUIDE_HTML:typeof GUIDE_HTML!=='undefined'?GUIDE_HTML:'',TELL_HTML:typeof TELL_HTML!=='undefined'?TELL_HTML:'',REFERENCE_HTML:typeof REFERENCE_HTML!=='undefined'?REFERENCE_HTML:'',DIA:typeof DIA!=='undefined'?DIA:{},DIAGRAMS:typeof DIAGRAMS!=='undefined'?DIAGRAMS:[],READ_LINKS:typeof READ_LINKS!=='undefined'?READ_LINKS:{},BUILD,record,pickNext,st,score,drawN,drawMixed,drawPaper,drawBlueprint,bpCat,EXAM_SATA,askProfile,markGuessed,markShaky,isMulti,gradeMulti,correctSet,gradeNumeric,blankNorm,gradeBlank,NUMERIC:typeof NUMERIC!=='undefined'?NUMERIC:null,lecOf,skillOf,linksFor,sessionLog,solidEntry,getDB:()=>DB,FILTER,matchesFilter,examNumbers,pickedExamInfo,startQuiz,Qref:()=>Q};\n";
try { vm.runInContext(code, sandbox); }
catch (e) { console.error('FAIL: script threw at load — ' + e.message + '\n' + e.stack); process.exit(1); }

const X = sandbox.__X;
const { QUESTIONS, TOPICS, IMAGES, COURSE } = X;
let fails = 0, warns = 0;
const bad = m => { console.log('  FAIL  ' + m); fails++; };
const warn = m => { console.log('  warn  ' + m); warns++; };

console.log('\n=== 1. Question bank integrity ===');
console.log(`  ${QUESTIONS.length} questions, ${TOPICS.length} topics, ${Object.keys(IMAGES).length} images`);
// the count the build writes into the page (Settings shows it) is the number of questions
if (X.BUILD.questions !== QUESTIONS.length) bad(`the build's question count is ${X.BUILD.questions}, but the page holds ${QUESTIONS.length} questions`);
else console.log(`  ok    the build's question count equals QUESTIONS.length (${QUESTIONS.length})`);

const ids = new Set();
const topicIds = new Set(TOPICS.map(t=>t.id));
const subIds = new Set(TOPICS.flatMap(t=>t.subs.map(s=>t.id+'/'+s.id)));
for (const q of QUESTIONS) {
  if (ids.has(q.id)) bad(`duplicate question id: ${q.id}`);
  ids.add(q.id);
  for (const f of ['prof','tier','topic','sub','concept','stem','cite'])
    if (!q[f]) bad(`${q.id}: missing ${f}`);
  if (!q.type && !q.options) bad(`${q.id}: missing options`);
  if (!topicIds.has(q.topic)) bad(`${q.id}: unknown topic "${q.topic}"`);
  if (!subIds.has(q.topic+'/'+q.sub)) bad(`${q.id}: unknown sub "${q.topic}/${q.sub}"`);
  if (!COURSE.professors.includes(q.prof)) bad(`${q.id}: prof "${q.prof}" is not in the manifest`);
  if (!['new','old'].includes(q.tier)) bad(`${q.id}: bad tier "${q.tier}"`);
  if (q.type === 'numeric') {
    if (typeof q.answer !== 'number') bad(`${q.id}: numeric item without a numeric answer`);
    if (!Array.isArray(q.steps) || q.steps.length < 2) bad(`${q.id}: numeric item needs worked steps`);
    (q.steps||[]).forEach(s => { if(!['setup','unit','algebra','round'].includes(s.k)) bad(`${q.id}: step kind "${s.k}" unknown`); });
    if (!q.skill) bad(`${q.id}: typed item without a skill tag`);
    continue;
  }
  if (q.type === 'blank') {
    // accept: one or more answers, each a non-empty string, no two the same once normalized (views.js blankNorm)
    if (!Array.isArray(q.accept) || !q.accept.length) bad(`${q.id}: fill-in-the-blank item needs a non-empty \`accept\` list`);
    else {
      if (q.accept.some(a => typeof a !== 'string' || !X.blankNorm(a))) bad(`${q.id}: fill-in-the-blank \`accept\` holds an empty or non-text entry`);
      const norm = q.accept.filter(a => typeof a === 'string').map(X.blankNorm);
      if (new Set(norm).size !== norm.length) bad(`${q.id}: fill-in-the-blank \`accept\` holds two entries that are the same once normalized`);
    }
    if (q.options) bad(`${q.id}: fill-in-the-blank item carries options`);
    // the reveal shows the explanation, so a blank item needs one: `why` (text) or `teach` (text or parts)
    { const has = v => Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== '';
      if (!has(q.why) && !has(q.teach)) bad(`${q.id}: fill-in-the-blank item needs a non-empty \`why\` or \`teach\` (the reveal shows it)`); }
    if (!q.skill) bad(`${q.id}: typed item without a skill tag`);
    continue;
  }
  if (q.type === 'match') {
    if (!Array.isArray(q.pairs) || q.pairs.length < 3) bad(`${q.id}: matching item needs at least 3 pairs`);
    (q.pairs||[]).forEach(p => { if(!p.l || !p.r) bad(`${q.id}: matching pair missing a side`); });
    if (new Set((q.pairs||[]).map(p=>p.r)).size !== (q.pairs||[]).length) bad(`${q.id}: matching right-hand values must be distinct`);
    continue;
  }
  if (q.skill && !COURSE.skills.some(s => s.id === q.skill)) bad(`${q.id}: skill "${q.skill}" is not in the course taxonomy`);
  const correct = q.options.filter(o=>o.correct);
  if (q.multi) {
    // select-all: at least two keyed options and at least one distractor,
    // so the toggles and the all-or-nothing grade both have something to do
    if (correct.length < 2) bad(`${q.id}: select-all with ${correct.length} correct option(s) (needs 2 or more)`);
    if (correct.length === q.options.length) bad(`${q.id}: select-all with no distractor`);
    if (q.options.length < 4) bad(`${q.id}: select-all with only ${q.options.length} options`);
  } else if (correct.length !== 1) bad(`${q.id}: ${correct.length} correct options (must be exactly 1)`);
  if (q.options.length < 3) bad(`${q.id}: only ${q.options.length} options`);
  if (q.options.length > 10) bad(`${q.id}: ${q.options.length} options, more than the option letters can label`);
  if (q.teachImg && !IMAGES[q.teachImg]) bad(`${q.id}: references missing teachImg "${q.teachImg}"`);
  for (const o of q.options) {
    if (!o.t) bad(`${q.id}: option with no text`);
    if (!o.why) bad(`${q.id}: option "${String(o.t).slice(0,30)}" has no explanation`);
    if (o.why && o.why.length < 25) warn(`${q.id}: very short explanation on "${String(o.t).slice(0,30)}"`);
  }
  if (q.img && !IMAGES[q.img]) bad(`${q.id}: references missing image "${q.img}"`);
}

console.log('\n=== 2. Exam blueprint coverage ===');
for (const p of X.EXAM.pools) {
  const n = QUESTIONS.filter(p.test).length;
  if (p.marks === null || p.marks === undefined) { console.log(`  ${p.name}: ${n} questions (its marks are not set)`); continue; }
  console.log(`  ${p.name}: ${n} questions (paper takes ${p.marks})`);
  if (n < p.marks) bad(`pool "${p.name}" cannot fill its ${p.marks} marks`);
}

console.log('\n=== 3. Concept spread per topic ===');
for (const t of TOPICS) {
  const pool = QUESTIONS.filter(q=>q.topic===t.id);
  const cs = new Set(pool.map(q=>q.concept));
  console.log(`  ${t.id.padEnd(10)} ${String(pool.length).padStart(3)} q / ${String(cs.size).padStart(3)} concepts  (${t.prof})`);
  if (!pool.length) bad(`topic "${t.id}" has no questions`);
  for (const s of t.subs) {
    const sp = pool.filter(q=>q.sub===s.id);
    if (!sp.length) warn(`subtopic "${t.id}/${s.id}" (${s.name}) has no questions`);
  }
}

// An optional topic (shell.html OPTIONAL_TOPICS) keeps its questions out of the exam's sets,
// but scheduling state is kept per concept (DB.concepts): a question of an optional topic that
// shares its concept with a question outside optional topics would move that required
// concept's readiness when answered, and bring itself back through the concept (review of #72).
{
  const optT = new Set(TOPICS.filter(t => t && t.optional).map(t => t.id));
  if (optT.size) {
    const reqC = new Set(QUESTIONS.filter(q => !optT.has(q.topic)).map(q => q.concept));
    const shared = QUESTIONS.filter(q => optT.has(q.topic) && reqC.has(q.concept));
    for (const q of shared) bad(`${q.id}: in optional topic "${q.topic}" but shares concept "${q.concept}" with a question outside optional topics; give it a concept of its own`);
    if (!shared.length) console.log(`  ok    the ${QUESTIONS.filter(q => optT.has(q.topic)).length} questions of ${optT.size} optional topic(s) share no concept with the rest of the bank`);
  }
}

console.log('\n=== 4. Spaced repetition rules ===');
const { record, pickNext, st, score, markGuessed, isMulti, gradeMulti, correctSet } = X;
const conceptsIn = pool => [...new Set(pool.map(q=>q.concept))];
X.askProfile(false);
const DB = X.getDB;

// Rule 2: a missed concept must not come straight back
// the scheduler tests use the topic with the most concepts, and a second topic for the guess test
const byTopic = TOPICS.map(t => ({t, qs: QUESTIONS.filter(q => q.topic === t.id && !q.type)}))
  .filter(x => new Set(x.qs.map(q=>q.concept)).size >= 3).sort((a,b) => b.qs.length - a.qs.length);
if (!byTopic.length) { console.log('  (no topic with 3+ concepts yet; scheduler tests skipped)'); }
const pool = byTopic.length ? byTopic[0].qs : QUESTIONS.filter(q=>!q.type), pool2 = (byTopic[1] || byTopic[0] || {qs:pool}).qs;
const q0 = pool[0];
record(q0, 'wrong');
let immediate = pickNext(pool, q0.id);
if (immediate && immediate.concept === q0.concept)
  bad('missed concept returned immediately (rule 2 requires a gap)');
else console.log('  ok    missed concept is held back rather than repeated at once');

// ...but it must come back after the gap
for (let i=0;i<6;i++){ const n = pickNext(pool.filter(q=>q.concept!==q0.concept), null); if(n) record(n,'correct'); }
let seen = false;
for (let i=0;i<40;i++){ const n = pickNext(pool, null); if(!n) break; if(n.concept===q0.concept){seen=true;break;} record(n,'correct'); }
if (!seen && conceptsIn(pool).length < 6) console.log('  (resurfacing test needs a topic with 6+ concepts; skipped on this bank)');
else if (!seen) bad('missed concept never resurfaced (rule 2 requires continued review)');
else console.log('  ok    missed concept resurfaces after other questions');

// Rule 1/4: repeated correct answers push the interval out
const c = st(q0.concept);
const before = c.box;
record(q0,'correct'); record(q0,'correct'); record(q0,'correct');
if (st(q0.concept).box <= before) bad('box did not advance after repeated correct answers (rules 1, 7)');
else console.log(`  ok    box advanced ${before} -> ${st(q0.concept).box} with repeated correct answers`);

// Rule 4: a later miss resets it to active review
record(q0,'wrong');
if (st(q0.concept).box !== 0) bad('a miss did not reset the concept to active review (rule 4)');
else console.log('  ok    a later miss resets the concept to active review');

// Rule 3: a guess is a gap. It must rank with missed concepts, ahead of
// never-seen ones, no matter how far the concept had advanced beforehand.
// The old rule capped the box at 1, which let a guess on a box-2 concept drop
// to ordinary due-review below unseen material; this asserts the fix.
const q1 = pool2.find(q=>q.concept!==q0.concept);
record(q1,'correct'); X.getDB().qn += 9; record(q1,'correct'); X.getDB().qn += 21;   // box 2 first
record(q1,'guessed');
const g = st(q1.concept);
if (g.streak !== 0) bad('a guess advanced the streak (rule 3)');
else if (g.box !== 0) bad(`a guess on a learned concept left box at ${g.box}, not 0 (rule 3)`);
else {
  X.getDB().qn += 4;
  const sc = score(q1);
  if (!sc || sc.tier !== 4) bad(`a guessed concept scored tier ${sc ? sc.tier : 'null'}; it must be tier 4, above never-seen (rule 3/5)`);
  else console.log('  ok    a guess resets the concept to unresolved and outranks never-seen material');
}
// The after-the-fact guess button must agree with record('guessed')
const q2 = pool2.find(q=>q.concept!==q0.concept && q.concept!==q1.concept);
record(q2,'correct', 0, 1200);
const flipped = markGuessed(q2);
const g2 = st(q2.concept), lastA = X.getDB().answers[X.getDB().answers.length-1];
if (!flipped || lastA.result !== 'guessed' || g2.box !== 0 || g2.guessed !== 1)
  bad('marking a correct answer as a guess did not rewrite the log and reset the box');
else if (lastA.picked !== 0 || lastA.ms !== 1200)
  bad('the answer log lost the picked option or the time taken');
else console.log('  ok    "I guessed that one" rewrites the log, resets the box, keeps picked and ms');

// Rule 6: prefers unseen wording of a concept already missed
const multi = {};
QUESTIONS.forEach(q => (multi[q.concept] ||= []).push(q));
const shared = Object.values(multi).find(a=>a.length>1);
console.log(shared ? `  ok    ${Object.values(multi).filter(a=>a.length>1).length} concepts have more than one wording available`
                   : '  note  every concept currently has a single question');

// Rule 5: never-tested ranks above recently mastered
const fresh = QUESTIONS.find(q=>!DB().concepts[q.concept]);
const mastered = QUESTIONS.find(q=>{const s=DB().concepts[q.concept];return s&&s.box>=3;});
if (fresh && mastered) {
  const s1 = X.score(fresh), s2 = X.score(mastered);
  if (s1 && s2 && s1.tier <= s2.tier) bad('never-tested did not outrank recently mastered (rule 5)');
  else console.log('  ok    never-tested concepts outrank recently mastered ones');
}

console.log('\n=== 5. Exam simulation draw ===');
/* Two shapes a paper can have. By default each pool supplies its marks and the
   select-all items are spread across the pools in proportion. When the course
   has announced counts per topic, `exams[].blueprint` governs instead, and the
   select-all target is the blueprint's own. With `questions: null` no paper is
   drawn; with a pool's `marks: null` the paper's questions come from all the
   pools together (nullexam.js). */
const EXAMQ = X.EXAM.questions, POOLS = X.EXAM.pools;
const COUNT_SET = EXAMQ !== null && EXAMQ !== undefined, MARKS_SET = POOLS.every(p => p.marks !== null && p.marks !== undefined);
const BP = (X.EXAM.blueprint && (X.EXAM.blueprint.parts || []).length) ? X.EXAM.blueprint : null;
const SATA_TARGET = BP ? (BP.sata || 0) : X.EXAM_SATA;
// dupOf: every target exists
const allIds = new Set(QUESTIONS.map(q=>q.id));
QUESTIONS.filter(q=>q.dupOf && !allIds.has(q.dupOf)).forEach(q=>bad(`${q.id} dupOf points at missing ${q.dupOf}`));
if (!COUNT_SET) {
  console.log(`  skip  the paper's shape: the number of questions on ${X.EXAM.name} is not set in course.js`);
  if (X.drawPaper().length) bad('a paper was drawn although the number of questions is not set');
  else console.log('  ok    no paper is drawn while the number of questions is not set');
} else {
  if (BP) console.log(`  blueprint (announced counts): ${BP.parts.map(p => `${p.name} ${p.rest ? '(the rest)' : p.min ? '≥' + p.min : Array.isArray(p.n) ? p.n.join('–') : p.n}`).join(', ')} · ${SATA_TARGET} select-all`);
  else if (!MARKS_SET) console.log(`  blueprint: ${X.EXAM.name} — ${EXAMQ} questions from all the pools together (the pools' marks are not set)`);
  else {
    console.log(`  blueprint: ${X.EXAM.name} — ${POOLS.map(p=>`${p.name} ${p.marks}`).join(', ')} (${POOLS.reduce((n,p)=>n+p.marks,0)} of ${EXAMQ})`);
    if (POOLS.reduce((n,p)=>n+p.marks,0) !== EXAMQ) bad('pool marks do not add up to the paper length');
    for (const p of POOLS){
      const n = QUESTIONS.filter(q => !q.lowYield && !q.type && p.test(q)).length;
      if (n < p.marks) bad(`pool "${p.name}" holds ${n} eligible questions, fewer than its ${p.marks} marks`);
    }
  }
  const paper = X.drawPaper();
  console.log(`  drew ${paper.length}`);
  if (paper.length !== EXAMQ) bad(`exam paper is ${paper.length} questions, expected ${EXAMQ}`);
  if (new Set(paper.map(q=>q.id)).size !== paper.length) bad('duplicate questions on one exam paper');
  else console.log('  ok    no duplicate questions on a single paper');
  // with exams[].typed (exam_typed.js) numeric, matching and fill-in-the-blank items may be on the paper; nothing else typed is
  if (paper.some(q => q.type && !(X.EXAM.typed && (q.type === 'numeric' || q.type === 'match' || q.type === 'blank')))) bad(X.EXAM.typed ? 'an item of a type the exam paper cannot draw reached the paper' : 'a typed (numeric, matching or fill-in-the-blank) item reached the paper');
  // 20 papers never carry a question with its dupOf partner or a lowYield item
  let clash=0, low=0, shape=0;
  for(let k=0;k<20;k++){
    const pp = X.drawPaper();
    const on=new Set(pp.map(q=>q.id));
    pp.forEach(q=>{ if(q.dupOf && on.has(q.dupOf)) clash++; if(q.lowYield) low++; });
    if (pp.length!==EXAMQ || on.size!==EXAMQ || pp.filter(X.isMulti).length!==SATA_TARGET) shape++;
  }
  if(clash) bad(`${clash} dupOf pairs drawn together across 20 papers`);
  else console.log(`  ok    dupOf partners never share a paper (${QUESTIONS.filter(q=>q.dupOf).length} marked; ${QUESTIONS.filter(q=>q.lowYield).length} lowYield kept off the paper)`);
  if(low) bad(`${low} lowYield items reached a paper`);
  if(shape) bad(`${shape} of 20 draws broke the paper shape`);
  else console.log('  ok    20 repeated draws all kept the paper shape');
  const nSata = paper.filter(X.isMulti).length;
  console.log(`  select-all on the paper: ${nSata} of ${EXAMQ} (target ${SATA_TARGET})`);
  if (nSata !== SATA_TARGET) bad(`paper carries ${nSata} select-all items, expected ${SATA_TARGET}`);
  else console.log('  ok    the paper carries the intended number of select-all items');
}
// the manifest: no two lectures share an id (a question, a citation and state_check.js
// find a lecture by its id, so a second one with the same id is never reached)
{ const seen = {}, dup = [];
  for (const l of COURSE.lectures || []) { const id = String(l.id); if (seen[id]) dup.push(id); seen[id] = true; }
  if (dup.length) bad(`${dup.length} lecture id(s) used twice in course.js lectures: ${[...new Set(dup)].join(', ')}`);
  else console.log(`  ok    the ${(COURSE.lectures || []).length} lectures in the manifest have distinct ids`); }
// labels: every question resolves to a lecture in the manifest
{ const unl = QUESTIONS.filter(q => !X.lecOf(q));
  if (unl.length) bad(`${unl.length} questions cite no deck in the manifest: ${unl.slice(0,6).map(q=>q.id).join(', ')}`);
  else console.log(`  ok    every question resolves to a lecture, exam and module`); }
// skills: every question tagged from the taxonomy
{ const ids = new Set(COURSE.skills.map(s=>s.id)); const un = QUESTIONS.filter(q => !q.skill || !ids.has(q.skill));
  if (un.length) bad(`${un.length} questions without a taxonomy skill: ${un.slice(0,6).map(q=>q.id).join(', ')}`);
  else console.log(`  ok    every question carries a skill from the course taxonomy (${COURSE.skills.map(s=>s.id).join(', ')})`); }
// numeric grading (far: three times the margin it is graded to; with course.js `numeric` that is numeric.js's)
{ const nq = QUESTIONS.find(q => q.type === 'numeric');
  if (nq){ const okA = X.gradeNumeric(nq, String(nq.answer)), okB = X.gradeNumeric(nq, String(nq.answer + (X.NUMERIC ? X.NUMERIC.tol(nq) : (nq.tol||1))*3)), okC = X.gradeNumeric(nq, 'abc');
    if (!okA || okB || okC) bad('numeric grading: exact answer, far answer or junk misgraded');
    else console.log('  ok    numeric grading accepts the answer within tolerance and rejects the rest'); } }
// fill-in-the-blank grading: every accepted answer is right as written; junk is wrong
{ const bq = QUESTIONS.filter(q => q.type === 'blank' && Array.isArray(q.accept));
  if (bq.length){ const off = bq.filter(q => q.accept.some(a => !X.gradeBlank(q, a).ok) || X.gradeBlank(q, 'zzzz qqqq xxxx').ok);
    if (off.length) bad(`fill-in-the-blank grading: an accepted answer graded wrong or junk graded right on ${off.slice(0, 6).map(q => q.id).join(', ')}`);
    else console.log(`  ok    fill-in-the-blank grading accepts every accepted answer of the ${bq.length} items and rejects junk`); } }

console.log('\n=== 6. Storage isolation ===');
const keys = Object.keys(store);
if (!keys.some(k=>/:data:./.test(k))) bad('profile-namespaced key not written');
else console.log(`  ok    progress written under namespaced key: ${keys.find(k=>/:data:./.test(k))}`);
if (PROMPTS) bad(`the page asked for a name on its own (${PROMPTS} prompt${PROMPTS > 1 ? 's' : ''}); it must open straight to the drill`);
else console.log('  ok    the page opened without asking for a name');



// --- extra: rule 2 requires a DIFFERENT wording on retry when one exists ---
console.log('=== 7. Different wording when a missed concept returns ===');
(function(){
  // a concept with more than one question in one topic: the check draws only from that
  // topic, so the other wording must be in it too. (A concept whose other wordings are all
  // in other topics cannot come back as a new wording from this topic's questions; taking
  // such a concept made the check fail on a course with feature modules whose test data
  // put one concept in two topics, porter's integration run 5, 2026-11-03.)
  const byTC = new Map();
  QUESTIONS.forEach(q => { const k = q.topic + '\u0000' + q.concept; if (!byTC.has(k)) byTC.set(k, []); byTC.get(k).push(q); });
  const pair = [...byTC.values()].find(a => a.length > 1);
  if (!pair) { console.log('  skip  no concept with two questions in one topic'); return; }
  const topic = pair[0].topic;
  const pool  = QUESTIONS.filter(q => q.topic === topic);
  // RUNS trials: pickNext chooses at random among equal candidates, so one trial catches a
  // scheduler that ignores the unseen-wording rule in only about half the runs.
  const RUNS = 20, n = {ok: 0, same: 0, never: 0}; let to = null;
  for (let t = 0; t < RUNS; t++){
    // reset state
    X.getDB().concepts = {}; X.getDB().answers = []; X.getDB().qn = 0;
    record(pair[0], 'wrong');
    // past the cool-down gap (GAP = 4 other answers, shell.html) by adding six to the answer
    // count, as if those answers were given elsewhere (section 4's guess check adds to it the
    // same way): answering six of this topic's other concepts left the cool-down unfinished in a
    // topic with fewer than GAP other concepts. A fixed six, not GAP + 2, so that a scheduler
    // whose cool-down is far too long still fails here ("never returned").
    X.getDB().qn += 6;
    let got = null;
    for (let i=0;i<60;i++){
      const q = pickNext(pool, null);
      if (!q) break;
      if (q.concept === pair[0].concept) { got = q; break; }
      record(q,'correct');
    }
    if (!got) n.never++; else if (got.id === pair[0].id) n.same++; else { n.ok++; to = to || got.id; }
  }
  // counted in `fails`: process.exitCode alone was overridden by the
  // process.exit(fails ? 1 : 0) at the end, so these two failures exited 0
  if (n.never) { console.log(`  FAIL  missed concept never returned (${n.never} of ${RUNS} trials)`); fails++; }
  if (n.same) { console.log(`  FAIL  returned the identical question, not a new wording (${n.same} of ${RUNS} trials)`); fails++; }
  if (!n.never && !n.same) console.log(`  ok    returned as a different question in ${RUNS} of ${RUNS} trials (${pair[0].id} -> ${to}, topic ${topic})`);
})();


// --- extra: a small pool must end rather than loop the same questions ---
console.log('=== 8. Small pools end instead of looping ===');
(function(){
  // the smallest subtopic pool with at least two questions
  const subs = TOPICS.flatMap(t => t.subs.map(s => QUESTIONS.filter(q => q.topic===t.id && q.sub===s.id && !q.type)))
    .filter(p => p.length >= 2).sort((a,b) => a.length - b.length);
  const pool = subs[0] || QUESTIONS.filter(q=>!q.type);
  X.getDB().concepts={}; X.getDB().answers=[]; X.getDB().qn=0;
  X.getDB().settings.mode='cram';
  const served=[]; let last=null;
  for(let i=0;i<30;i++){
    const q=pickNext(pool,last);
    if(!q) break;
    served.push(q.id); record(q,'correct'); last=q.id;
  }
  const uniq=new Set(served).size;
  if(served.length > pool.length){
    console.log(`  FAIL  served ${served.length} from a pool of ${pool.length} — repeats occurred`); fails++;
  } else {
    console.log(`  ok    pool of ${pool.length} served ${served.length} (${uniq} distinct) then stopped`);
  }
  // and "Ask everything" should still keep going
  X.getDB().settings.mode='all';
  let more=0, l2=null;
  for(let i=0;i<10;i++){ const q=pickNext(pool,l2); if(!q) break; record(q,'correct'); l2=q.id; more++; }
  console.log(more>0 ? `  ok    "Ask everything" still serves (${more} more)` : '  FAIL  "Ask everything" stopped too');
  if(!more) fails++;
  X.getDB().settings.mode='cram';
})();

console.log('\n=== 9. Figures, read links, change log, blueprint ===');
(function(){
  const ok = (c, msg) => { console.log(`  ${c ? 'ok   ' : 'FAIL '} ${msg}`); if(!c) fails++; };

  // every key the Diagrams tab lists is a figure that exists
  const missing = (X.DIAGRAMS || []).flatMap(([name, keys]) => keys.filter(k => !X.DIA[k]));
  ok(!missing.length, `every DIAGRAMS key is in DIA${missing.length ? ' — missing ' + missing.join(', ') : ''}`);
  const steppers = Object.keys(X.DIA || {}).filter(k => /data-anim/.test(X.DIA[k]));
  // a step-through needs at least two steps and one dot per step
  const badSteps = steppers.filter(k => {
    const n = (X.DIA[k].match(/class="st[ "]/g) || []).length;
    const d = (X.DIA[k].match(/class="sdot[ "]/g) || []).length;   // not "sdots", the wrapper
    return n < 2 || n !== d;
  });
  ok(!badSteps.length, `${steppers.length} step-through figure(s), each with a dot per step${badSteps.length ? ' — ' + badSteps.join(', ') : ''}`);

  // read links point at a view jump() can open and at an anchor that view draws:
  // a reading tab's section (an id written in it, or the generated <prefix>-<n>
  // of a heading with none, as renderDoc numbers them), an Atlas board (at-<id>),
  // a Diagrams figure or group (dg-<key>, dgg-<n>)
  const docIds = (html, prefix) => {
    const ids = new Set([...String(html).matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
    let n = 0;
    [...String(html).matchAll(/<h3([^>]*)>/g)].forEach(m => { if(!/\bid=/.test(m[1])) ids.add(`${prefix}-${n++}`); });
    return ids;
  };
  const anchors = {guide: docIds(X.GUIDE_HTML, 'guide'), tell: docIds(X.TELL_HTML, 'tell'), ref: docIds(X.REFERENCE_HTML, 'ref'),
    atlas: new Set((X.ATLAS.boards || []).map(b => 'at-' + b.id)),
    diagrams: new Set(X.DIA_LIST().flatMap(([, keys], gi) => ['dgg-' + gi].concat(keys.map(k => 'dg-' + k))))};
  // the views this course shows: the Atlas and Diagrams tabs are dropped at start-up
  // when the course draws nothing for them (views.js, the boot steps), so a link
  // there would open a tab the reader cannot see
  const views = new Set(X.VIEWS.filter(v =>
    v === 'atlas' ? X.COURSE.atlas !== false && (X.ATLAS.boards || []).length > 0
    : v === 'diagrams' ? X.DIA_LIST().length > 0 : true));
  const L = X.READ_LINKS || {};
  const all = [].concat((L.byKey || []).flatMap(([, ls]) => ls),
                        Object.values(L.bySub || {}), Object.values(L.byLecture || {}),
                        QUESTIONS.flatMap(q => Array.isArray(q.read) ? q.read : []));
  const badView = all.filter(l => !views.has(l[0]));
  ok(!badView.length, `${all.length} read link(s), every one naming a view this course shows${badView.length ? ' — ' + [...new Set(badView.map(l=>l[0]))].join(', ') : ''}`);
  const badAnchor = all.filter(l => views.has(l[0]) && l[1] && anchors[l[0]] && !anchors[l[0]].has(l[1]));
  ok(!badAnchor.length, `every read link's anchor is drawn by its view${badAnchor.length ? ' — ' + [...new Set(badAnchor.map(l => l[0] + ':' + l[1]))].slice(0, 6).join(', ') : ''}`);
  const resolved = QUESTIONS.filter(q => X.linksFor(q).length).length;
  console.log(`  ${resolved} of ${QUESTIONS.length} questions resolve to a reading section (the rest group by topic in the review plan)`);

  // the session rule: a gap over half an hour starts a new session
  const db = X.getDB();
  db.answers = [{qid:'a', result:'correct', at: Date.now() - 3*3600*1000},
                {qid:'b', result:'correct', at: Date.now() - 40*60*1000},
                {qid:'c', result:'wrong',   at: Date.now() - 5*60*1000},
                {qid:'d', result:'correct', at: Date.now() - 60*1000, conf:'shaky'}];
  const ses = X.sessionLog();
  ok(ses.length === 2 && ses[0].qid === 'c', `a session is the run with no half-hour gap (${ses.length} of 4 answers)`);
  ok(!X.solidEntry(ses[1]) && X.solidEntry({result:'correct'}), 'a correct answer marked "not sure" does not count as solid');
  db.answers = [];

  // the blueprint draw, when the course has one
  const bp = X.EXAM.blueprint;
  if(!bp || !bp.parts || !bp.parts.length){
    console.log('  skip  blueprint draw (this course draws by pool marks, not announced counts)');
  }else if(X.EXAM.questions === null || X.EXAM.questions === undefined){
    console.log('  skip  blueprint draw (the number of questions is not set, so no paper is drawn)');
  }else{
    const paper = X.drawBlueprint(bp);
    ok(paper.length <= X.EXAM.questions, `the blueprint paper is no longer than the exam (${paper.length} of ${X.EXAM.questions})`);
    const fixed = bp.parts.filter(p => typeof p.n === 'number');
    const counts = {}; paper.forEach(q => { const k = X.bpCat(q); counts[k] = (counts[k]||0)+1; });
    const off = fixed.filter(p => (counts[p.key]||0) > p.n);
    ok(!off.length, `no part takes more than its count${off.length ? ' — ' + off.map(p=>p.key).join(', ') : ''}`);
    ok(paper.filter(q => q.multi).length === (bp.sata||0), `the paper carries ${bp.sata||0} select-all item(s)`);
  }

  // the change log reached the page
  const log = X.BUILD.changelog || [];
  if(!log.length) console.log('  skip  change log (no CHANGELOG.md at build time)');
  else ok(log.every(c => c.date && c.items.length), `${log.length} change log entr${log.length===1?'y':'ies'} embedded, each with bullets`);
})();

console.log('\n=== 10. Exam filter ===');
(() => {
  const ok = (c, m) => c ? console.log('  ok    ' + m) : bad(m);
  const nums = X.examNumbers(), F = X.FILTER;
  ok(F.exam === 'all', 'the Exam filter starts at All');
  if (nums.length < 2) { console.log(`  skip  the Exam row (this course's lectures name ${nums.length} exam)`); return; }
  for (const n of nums) {
    F.exam = String(n);
    const pick = QUESTIONS.filter(X.matchesFilter);
    const stray = pick.filter(q => String((X.lecOf(q) || {}).exam) !== String(n));
    ok(pick.length > 0 && !stray.length, `Exam ${n}: ${pick.length} question(s), each from a lecture of Exam ${n}`);
  }
  F.exam = 'all';
  ok(QUESTIONS.filter(X.matchesFilter).length === QUESTIONS.length, 'back on All, the Exam filter leaves out nothing');
  // the exam line follows the picked exam: its own count, only the details course.js gives
  const C = X.COURSE, saved = C.examInfo;
  const plain = s => s.replace(/<[^>]+>/g, '');
  for (const n of nums) {
    const count = QUESTIONS.filter(q => String((X.lecOf(q) || {}).exam) === String(n)).length;
    C.examInfo = undefined;
    const bare = plain(X.pickedExamInfo(n));
    ok(bare.includes(`Question bank for this exam: ${count} `) && !/minutes|questions,/.test(bare.split('Question bank')[0]),
       `Exam ${n} line with no examInfo: its own ${count} question(s), no exam details guessed`);
    C.examInfo = {[n]: {name: 'Test Exam ' + n, date: 'Day ' + n, questions: 7, blurb: 'Split ' + n}};
    const full = plain(X.pickedExamInfo(n));
    ok(full.startsWith('Test Exam ' + n + ': 7 questions, Day ' + n + '.') && full.includes('Split ' + n + '.') && !full.includes('minutes'),
       `Exam ${n} line shows the name, count, date and note course.js gives, and leaves out the minutes it does not`);
  }
  if ((C.exams || []).length) {
    const ex = C.exams[0];
    C.examInfo = {[nums[0]]: {exam: ex.id}};
    const via = plain(X.pickedExamInfo(nums[0]));
    ok((!ex.questions || via.includes(`${ex.questions} questions`)) && (!ex.minutes || via.includes(`${ex.minutes} minutes`)),
       `an examInfo entry that names exam "${ex.id}" takes that exam's count and minutes`);
  }
  C.examInfo = saved;
  // a picked exam is a set the student chose: "Everything" with an exam picked is not the broad session
  F.exam = String(nums[0]); X.startQuiz(null, null);
  ok(X.Qref().broad === false, `"Everything" with Exam ${nums[0]} picked is a chosen set, not the broad adaptive session`);
  F.exam = 'all'; X.startQuiz(null, null);
  ok(X.Qref().broad === true, '"Everything" with every filter on All is the broad adaptive session');
})();

console.log(`\n${fails ? 'FAILURES: '+fails : 'All checks passed'}${warns ? '  (warnings: '+warns+')' : ''}\n`);
// the summary line run_checks.sh reads (codes in check_lib.js)
console.log(fails ? `FAIL: test.js: ${fails} failure(s)` : `PASS: test.js: ${QUESTIONS.length} questions checked${warns ? `, ${warns} warning(s)` : ''}`);
process.exit(fails ? 1 : 0);
