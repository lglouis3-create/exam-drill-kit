/* exam-groups: switch the module on in a fresh scratch course, for the kit's CI.
 *
 *     node features/exam-groups/ci/oncourse.js <kitDir> <courseSrcDir>
 *
 * The course data is the fixture of the module's own test.js, read from that file as it
 * stands: its `const FIX` (DEENT 955e7ba: each Guides deck, Tell apart section and Reference
 * section with its heading, its exam and its professor(s), and the line under each professor
 * per exam). Every section id is prefixed `egc-` (the test's own scratch copies use the ids
 * unprefixed, and replace the reading tabs), and each section is added at the end of the
 * course's own reading tab, with one line of body naming it:
 *   guide.js       each deck as <section class="gobj" id="egc-gdeck-..."><h3>heading</h3>...,
 *                  the template's own form (the module's default start: `section, h3`)
 *   tell.js, reference.js
 *                  each section as <h3 id="egc-...">heading</h3> and its line
 * Files written in <courseSrcDir>:
 *   egc_exam_groups.js  `const EXAM_GROUPS = {sections, otherwise, lines}`: each added
 *                  section's exam and professor(s) as DEENT has them ({exam, prof}),
 *                  DEENT's lines, and `otherwise`: the course's first lecture, for the
 *                  course's own sections (the template's samples are written for its one
 *                  lecture, Lecture 1)
 * and one line appended to course.js: the file in COURSE.files, the fixture's professors
 * (DEENT's, as course.js spells them in the fixture) added after the course's own in
 * COURSE.professors (the module refuses a professor course.js does not list), and the
 * module on at the version in its module.json with its default options. Writes only inside <courseSrcDir>;
 * stops with a non-zero exit on any failure, including a course that already has this data
 * (it runs once per course).
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const NAME = 'exam-groups', TAG = '/* exam-groups ci */', FILE = 'egc_exam_groups.js', PRE = 'egc-';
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
if(!FIX || !['guide', 'tell', 'ref'].every(t => Array.isArray(FIX[t]) && FIX[t].length)) fail('the fixture in test.js has no sections');
if(!Array.isArray(FIX.professors) || !FIX.professors.length) fail('the fixture in test.js has no professors');
const course = path.join(src, 'course.js'), data = path.join(src, FILE);
if(!fs.existsSync(course)) fail(course + ' does not exist');
if(!fs.existsSync(path.join(src, 'features', NAME, 'module.json'))) fail('the module is not copied into ' + path.join(src, 'features', NAME));
const text = fs.readFileSync(course, 'utf8');
if(text.includes(TAG)) fail(`course.js already switches ${NAME} on (this script runs once per course)`);
if(fs.existsSync(data)) fail(data + ' already exists (this script runs once per course)');
let COURSE;
try { COURSE = new Function(text + '\n;return COURSE;')(); } catch(e){ fail('course.js cannot be read: ' + e.message); }
const first = (COURSE.lectures || [])[0];
if(!first || first.id == null) fail('course.js lists no lecture');
const has = (COURSE.files || []).some(f => { try { return /^\s*(const|let|var)\s+EXAM_GROUPS\b/m.test(fs.readFileSync(path.join(src, f), 'utf8')); } catch(e){ return false; } });
if(has) fail('the course already declares EXAM_GROUPS');

// the reading tabs: each fixture section added at the end of the tab's template literal
const add = {
  'guide.js': FIX.guide.map(s => `<section class="gobj" id="${PRE}${s.id}">\n<h3>${s.head}</h3>\n<p class="prose">${s.id}: a deck of DEENT's (exam-groups check).</p>\n</section>`),
  'tell.js': FIX.tell.map(s => `<h3 id="${PRE}${s.id}">${s.head}</h3>\n<p class="prose">${s.id}: a section of DEENT's Tell apart (exam-groups check).</p>`),
  'reference.js': FIX.ref.map(s => `<h3 id="${PRE}${s.id}">${s.head}</h3>\n<p class="prose">${s.id}: a section of DEENT's Reference (exam-groups check).</p>`),
};
const lit = s => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
const edits = {};
for(const [f, parts] of Object.entries(add)){
  const p = path.join(src, f);
  if(!fs.existsSync(p)) fail(p + ' does not exist');
  const t = fs.readFileSync(p, 'utf8'), end = t.lastIndexOf('`;');
  if(end < 0) fail(`${f} does not end its HTML with a template literal (\`;)`);
  if(t.includes(`id="${PRE}`)) fail(`${f} already has sections with ids ${PRE}... (this script runs once per course)`);
  edits[p] = t.slice(0, end) + '\n<!-- exam-groups ci: DEENT\'s sections from the module test\'s fixture (DEENT 955e7ba), ids prefixed ' + PRE + ' -->\n' +
    lit(parts.join('\n\n')) + '\n' + t.slice(end);
}
const sections = {};
for(const t of ['guide', 'tell', 'ref']) FIX[t].forEach(s => { sections[PRE + s.id] = {exam: s.exam, prof: s.prof}; });
const groups = {sections, otherwise: String(first.id), lines: FIX.lines};
const body = `/* exam-groups ci: where DEENT's sections go (exam and professor as DEENT's examfold_ui.js has them), from the
   module test's fixture (DEENT 955e7ba), ids prefixed ${PRE}; the course's own sections go with its first lecture (otherwise) */
const EXAM_GROUPS = ${JSON.stringify(groups)};
`;
const line = `\n;${TAG} COURSE.files = (COURSE.files || ['atlas.js', 'diagrams.js', 'q1_topics.js']).concat([${JSON.stringify(FILE)}]); ` +
  `COURSE.professors = (COURSE.professors || []).concat(${JSON.stringify(FIX.professors)}.filter(p => !(COURSE.professors || []).includes(p))); ` +
  `COURSE.features = Object.assign({}, COURSE.features, {${JSON.stringify(NAME)}: ${JSON.stringify({version: meta.version})}});\n`;
try { for(const [p, t] of Object.entries(edits)) fs.writeFileSync(p, t); } catch(e){ fail('cannot write a reading tab: ' + e.message); }
try { fs.writeFileSync(data, body); } catch(e){ fail('cannot write ' + data + ': ' + e.message); }
try { fs.appendFileSync(course, line); } catch(e){ fail('cannot write ' + course + ': ' + e.message); }
for(const [f, parts] of Object.entries(add)) console.log(`wrote: added ${parts.length} sections at the end of ${path.join(src, f)}`);
console.log(`wrote: ${data} (${Object.keys(sections).length} sections, otherwise ${first.id}, lines for ${Object.keys(FIX.lines).length} exams, from the fixture in test.js)`);
console.log(`wrote: appended to ${course}: the file in COURSE.files, the professors ${FIX.professors.join(', ')} in COURSE.professors, and ${NAME} ${meta.version} on`);
