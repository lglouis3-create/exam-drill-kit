/* structure-atlas: switch the module on in a fresh scratch course, for the kit's CI.
 *
 *     node features/structure-atlas/ci/oncourse.js <kitDir> <courseSrcDir>
 *
 * The course data is the fixture of the module's own test.js, read from that file as it
 * stands: its `const FIX` (DEENT's Atlas at 955e7ba, cut to 9 of its 225 structures,
 * with the atlas.js and exfig.js that gen_atlas.py and gen_exfig.py write from it, two
 * of its questions and their two figures), with every id prefixed `sac-` (the test's
 * own scratch copies use `sat-`, so the two never share an id): board ids, structure
 * keys, deck ids, question ids, figure ids. Files written in <courseSrcDir>:
 *   atlas.js            the fixture's atlas.js, the generator's own text with its five
 *                       data lines re-keyed; it replaces the course's atlas.js, which
 *                       must be the empty stub (no board): the script stops otherwise
 *   sac_exfig.js        the fixture's exfig.js, re-keyed (`const EXFIG_DATA`)
 *   q95_sac_fixture.js  a topic of its own after the course's topics (id `sac`, one
 *                       subtopic `a`) and the fixture's two questions, in the kit's
 *                       question-file format (one question per line opening `{id:'...'`,
 *                       the course's first professor as a literal), each with the
 *                       course's `read` skill (else its first) and tier 'new', put at the
 *                       head of QUESTIONS (unshift), so the bank's order runs through
 *                       them first: optional_test.js marks the course's smallest topic
 *                       optional (this one, 2 questions), answers the whole bank wrong in
 *                       bank order, then opens that topic and expects the adaptive runner
 *                       to serve one of its questions, which the scheduler does only once
 *                       4 other questions (GAP) came after a miss
 * and one line appended to course.js: atlas true, the two files in COURSE.files, the deck
 * the questions cite (f26-DEENT-DPAW-mc.pdf) in COURSE.lectures under exam 1 with the
 * first lecture id from L91 up that the course does not use, and the module on at the
 * version in its module.json with its default options, kept beside any module already
 * on. The scaffolding (topic, professor, skill, lecture) is named here and kept to what
 * the core checks need; nothing else is invented.
 *
 * Left out of this course, from the fixture: the two reference-only structures (oxalic
 * acid, urea). With the module's default (referenceHidden) they start hidden, and the
 * core's ux_test.js (section 5) expects the Atlas count to read every tile but the one
 * it hides itself ("N-1 of N structures"); the module's own test.js covers them
 * (FEATURES.md structure-atlas, Known issues).
 *
 * Writes only inside <courseSrcDir>; stops with a non-zero exit on any failure,
 * including a course it already ran on.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const NAME = 'structure-atlas', TAG = '/* structure-atlas ci */', PRE = 'sac-';
const XFILE = 'sac_exfig.js', QFILE = 'q95_sac_fixture.js', DECK = 'f26-DEENT-DPAW-mc.pdf';
function fail(msg){ console.error(`${NAME} ci/oncourse.js: ${msg}`); process.exit(1); }
const [kit, src] = process.argv.slice(2);
if(!kit || !src) fail(`usage: node features/${NAME}/ci/oncourse.js <kitDir> <courseSrcDir>`);
const cur = path.join(kit, 'features', NAME, 'current');
let meta, test;
try { meta = JSON.parse(fs.readFileSync(path.join(cur, 'module.json'), 'utf8')); } catch(e){ fail('cannot read its module.json: ' + e.message); }
try { test = fs.readFileSync(path.join(cur, 'test.js'), 'utf8'); } catch(e){ fail('cannot read its test.js: ' + e.message); }
const at = test.split('\n').find(l => l.startsWith('const FIX = '));
if(!at) fail('test.js has no top-level `const FIX = `');
let FIX;
try { FIX = vm.runInNewContext(at + '\n;FIX', {}); } catch(e){ fail('test.js\'s FIX cannot be read: ' + e.message); }
if(!FIX || typeof FIX.atlasJs !== 'string' || typeof FIX.exfigJs !== 'string' || !Array.isArray(FIX.questions) || !FIX.questions.length) fail('the fixture in test.js has no atlas.js, exfig.js or questions');

const course = path.join(src, 'course.js'), atlas = path.join(src, 'atlas.js'), xf = path.join(src, XFILE), qf = path.join(src, QFILE);
if(!fs.existsSync(course)) fail(course + ' does not exist');
if(!fs.existsSync(path.join(src, 'features', NAME, 'module.json'))) fail('the module is not copied into ' + path.join(src, 'features', NAME));
const text = fs.readFileSync(course, 'utf8');
if(text.includes(TAG)) fail(`course.js already switches ${NAME} on (this script runs once per course)`);
for(const f of [xf, qf]) if(fs.existsSync(f)) fail(f + ' already exists (this script runs once per course)');
let COURSE;
try { COURSE = new Function(text + '\n;return COURSE;')(); } catch(e){ fail('course.js cannot be read: ' + e.message); }
const files = COURSE.files || ['atlas.js', 'diagrams.js', 'q1_topics.js'];
if(!files.includes('atlas.js')) fail('course.js `files` does not list atlas.js');
let own;
try { own = vm.runInNewContext(fs.readFileSync(atlas, 'utf8') + '\n;ATLAS'); } catch(e){ fail('the course\'s atlas.js cannot be read: ' + e.message); }
if(!own || !Array.isArray(own.boards) || own.boards.length) fail('the course\'s atlas.js is not the empty stub (it has boards); this script replaces it and runs only on a course without structures');
const others = files.filter(f => f !== 'atlas.js').some(f => { try { return /^\s*(const|let|var)\s+(FG|FGQ|EXFIG_DATA)\b/m.test(fs.readFileSync(path.join(src, f), 'utf8')); } catch(e){ return false; } });
if(others) fail('a course file other than atlas.js declares FG, FGQ or EXFIG_DATA');
const prof = (COURSE.professors || [])[0];
if(typeof prof !== 'string' || !prof || /['\\\n]/.test(prof)) fail('course.js has no first professor that can be written as a literal');
const skill = ((COURSE.skills || []).find(s => s.id === 'read') || (COURSE.skills || [])[0] || {}).id;
if(!skill) fail('course.js lists no skills');

/* atlas.js: the generator's text, its five data lines re-keyed, the reference-only items left out */
const pk = k => PRE + k;
const lines = FIX.atlasJs.split('\n'), out = [];
const want = {BOARDS: 1, FG: 1, CMP: 1, EXCLUDED: 1, DECKS: 1};
let refs = [];
const data = {};
for(const l of lines){ const m = l.match(/^  const (BOARDS|FG|CMP|EXCLUDED|DECKS) = (.*);$/); if(m) data[m[1]] = JSON.parse(m[2]); }
if(Object.keys(data).length !== 5) fail('the fixture\'s atlas.js does not have the generator\'s five data lines');
data.BOARDS.forEach(b => b.sections.forEach(s => { s.items = s.items.filter(it => { if(it.meta.priority === 'reference'){ refs.push(it.plain); return false; } return true; }); }));
data.BOARDS.forEach(b => { b.sections = b.sections.filter(s => s.items.length); });
data.BOARDS = data.BOARDS.filter(b => b.sections.length);
data.BOARDS.forEach(b => { b.id = pk(b.id); b.sections.forEach(s => s.items.forEach(it => { it.plain = pk(it.plain); it.meta.deck = pk(it.meta.deck); })); });
refs.forEach(k => { delete data.FG[k]; delete data.CMP[k]; });
data.FG = Object.fromEntries(Object.entries(data.FG).map(([k, v]) => [pk(k), v]));
data.CMP = Object.fromEntries(Object.entries(data.CMP).map(([k, v]) => [pk(k), v]));
data.EXCLUDED.forEach(x => { x.deck = pk(x.deck); });
data.DECKS = Object.fromEntries(Object.entries(data.DECKS).map(([k, v]) => [pk(k), v]));
const dumps = v => JSON.stringify(v).replace(/<\//g, '<\\/');
for(const l of lines){
  const m = l.match(/^  const (BOARDS|FG|CMP|EXCLUDED|DECKS) = /);
  out.push(m ? `  const ${m[1]} = ${dumps(data[m[1]])};` : l);
}
const atlasText = out.join('\n').replace(/^(\/\* Atlas of drawn structures[^\n]*)/, `$1\n   structure-atlas ci: the module test's fixture, ids prefixed ${PRE}, its reference-only items (${refs.join(', ')}) left out.`);

/* exfig.js and the questions */
const xl = FIX.exfigJs.split('\n').find(l => l.startsWith('const EXFIG_DATA = '));
if(!xl) fail('the fixture\'s exfig.js has no `const EXFIG_DATA = ` line');
const X = JSON.parse(xl.slice('const EXFIG_DATA = '.length, -1));
const XD = {figs: Object.fromEntries(Object.entries(X.figs).map(([k, f]) => [pk(k), Object.assign({}, f, {qids: f.qids.map(pk)})])),
            byQ: Object.fromEntries(Object.entries(X.byQ).map(([q, f]) => [pk(q), pk(f)]))};
const xfText = FIX.exfigJs.split('\n').map(l => l === xl ? `const EXFIG_DATA = ${dumps(XD)};` : l).join('\n');
const lit = s => `'${s}'`;
const qs = FIX.questions.map(q => {
  if(!/^[A-Za-z0-9_-]+$/.test(q.id)) fail(`question ${q.id} has an id that cannot be written as a literal`);
  if(!data.FG[pk(q.fg)]) fail(`question ${q.id} shows ${q.fg}, which this course's Atlas does not draw`);
  const rest = Object.assign({}, q); delete rest.id; delete rest.concept; rest.fg = pk(q.fg);
  return `{id:${lit(pk(q.id))}, skill:${lit(skill)}, prof:${lit(prof)}, tier:'new', topic:'sac', sub:'a', concept:${JSON.stringify(pk(q.concept || q.id))}, ${JSON.stringify(rest).slice(1)},`;
});
if(!FIX.questions.every(q => String(q.cite || '').includes(DECK))) fail(`the fixture's questions do not all cite ${DECK}`);
const qText = `/* structure-atlas ci: two questions of DEENT (src/q4_L03b.js S3-008, src/q5_L04.js S4-055, 955e7ba) from the module
   test's fixture, ids prefixed ${PRE}; topic, professor and skill as features/structure-atlas/ci/oncourse.js names them */
TOPICS.push({id:'sac', name:'Structure atlas (module check)', prof:${lit(prof)}, cite:${JSON.stringify(DECK)},
  subs:[{id:'a', name:'Structures', cite:${JSON.stringify(DECK + ', slides 7, 43-44')}}]});
QUESTIONS.unshift(
${qs.join('\n')}
);
`;
const usedIds = new Set((COURSE.lectures || []).map(l => String(l.id)));
let lec = null;
if(!(COURSE.lectures || []).some(l => l.deck === DECK)){
  for(let n = 91; n < 1000 && !lec; n++) if(!usedIds.has('L' + n)) lec = 'L' + n;
  if(!lec) fail('no free lecture id from L91 to L999');
}
// in the course's own form, {id:'L91', ...}: state_check.js finds a lecture by its id:'...' entry in course.js
const line = `\n;${TAG} COURSE.atlas = true; COURSE.files = (COURSE.files || ['atlas.js', 'diagrams.js', 'q1_topics.js']).concat([${JSON.stringify(XFILE)}, ${JSON.stringify(QFILE)}]); ` +
  (lec ? `COURSE.lectures = (COURSE.lectures || []).concat([{id:${lit(lec)}, deck:${lit(DECK)}, label:${lit(DECK)}, prof:${lit(prof)}, exam:1, module:'Module 1'}]); ` : '') +
  `COURSE.features = Object.assign({}, COURSE.features, {${JSON.stringify(NAME)}: ${JSON.stringify({version: meta.version})}});\n`;
try {
  fs.writeFileSync(atlas, atlasText);
  fs.writeFileSync(xf, xfText);
  fs.writeFileSync(qf, qText);
  fs.appendFileSync(course, line);
} catch(e){ fail('cannot write the course data: ' + e.message); }
const n = data.BOARDS.reduce((a, b) => a + b.sections.reduce((m, s) => m + s.items.length, 0), 0);
console.log(`wrote: ${atlas} (the fixture's atlas.js: ${n} structures on ${data.BOARDS.length} boards, ids prefixed ${PRE}; left out, reference-only: ${refs.join(', ')})`);
console.log(`wrote: ${xf} (${Object.keys(XD.figs).length} figures), ${qf} (topic sac, ${qs.length} questions)`);
console.log(`wrote: appended to ${course}: atlas true, the two files in COURSE.files, ${lec ? `lecture ${lec} ${DECK}` : 'no new lecture'}, and ${NAME} ${meta.version} on`);
