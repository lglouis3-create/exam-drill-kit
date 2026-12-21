/* slide-viewer: switch the module on in a fresh scratch course, for the kit's CI.
 *
 *     node features/slide-viewer/ci/oncourse.js <kitDir> <courseSrcDir>
 *
 * Writes sv_ci_data.js with the module's test fixture (SLIDE_DECKS and SLIDE_EXPLAIN, read
 * from current/test.js's `const DECKS = ` and `const EXPLAIN = ` lines), its deck ids
 * prefixed "ci-" so they never meet the test's own copies, and the first deck's match
 * strings extended with the file name of the course's first lecture (course.js
 * `lectures[0].deck`), so the course's own questions citing that deck get slide links and
 * the card while every core check runs. It writes no picture (pictures sit beside the page,
 * outside <courseSrcDir>), so there a card shows its text alone and the viewer says the
 * picture did not load. Adds the file to course.js `files`, and appends one course.js line
 * with the module on at the version in its module.json.
 * Writes only inside <courseSrcDir>; stops with a non-zero exit on any failure, including
 * a course that already has it on (it runs once per course).
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const NAME = 'slide-viewer', TAG = '/* slide-viewer ci */', FILE = 'sv_ci_data.js';
function fail(msg){ console.error(`${NAME} ci/oncourse.js: ${msg}`); process.exit(1); }
const [kit, src] = process.argv.slice(2);
if(!kit || !src) fail(`usage: node features/${NAME}/ci/oncourse.js <kitDir> <courseSrcDir>`);
let meta;
try { meta = JSON.parse(fs.readFileSync(path.join(kit, 'features', NAME, 'current', 'module.json'), 'utf8')); }
catch(e){ fail('cannot read its module.json: ' + e.message); }
const course = path.join(src, 'course.js');
if(!fs.existsSync(course)) fail(course + ' does not exist');
if(!fs.existsSync(path.join(src, 'features', NAME, 'module.json'))) fail('the module is not copied into ' + path.join(src, 'features', NAME));
const text = fs.readFileSync(course, 'utf8');
if(text.includes(TAG)) fail(`course.js already switches ${NAME} on (this script runs once per course)`);
if(fs.existsSync(path.join(src, FILE))) fail(`${FILE} already exists in ${src}`);
const own = fs.readdirSync(src).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if(/\b(const|let|var)\s+SLIDE_(DECKS|EXPLAIN)\b/.test(own)) fail('the course already declares SLIDE_DECKS or SLIDE_EXPLAIN');
const lines = fs.readFileSync(path.join(kit, 'features', NAME, 'current', 'test.js'), 'utf8').split('\n');
const pick = name => { const l = lines.find(x => x.startsWith(`const ${name} = `)); if(!l) fail(`current/test.js has no \`const ${name} = \` line`); return vm.runInNewContext(l + `\n;${name}`, {}); };
const DECKS = pick('DECKS'), EXPLAIN = pick('EXPLAIN');
let COURSE;
try { COURSE = vm.runInNewContext(text + '\n;COURSE', {}); } catch(e){ fail('cannot read course.js: ' + e.message); }
const first = COURSE && Array.isArray(COURSE.lectures) && COURSE.lectures[0] && typeof COURSE.lectures[0].deck === 'string' ? COURSE.lectures[0].deck : '';
const decks = {}, ids = Object.keys(DECKS);
ids.forEach((id, i) => { decks['ci-' + id] = Object.assign({}, DECKS[id], {match: DECKS[id].match.concat(i === 0 && first.trim().length >= 2 ? [first] : [])}); });
const explain = {};
for(const [k, e] of Object.entries(EXPLAIN)) explain['ci-' + k] = e;
try { fs.writeFileSync(path.join(src, FILE), `/* slide-viewer test fixture (features/slide-viewer/current/test.js), deck ids prefixed ci-${first ? `, the first deck also matching ${first}` : ''}; written by slide-viewer ci/oncourse.js */\n` +
  `const SLIDE_DECKS = ${JSON.stringify(decks)};\nconst SLIDE_EXPLAIN = ${JSON.stringify(explain)};\n`); }
catch(e){ fail('cannot write ' + FILE + ': ' + e.message); }
console.log(`wrote: ${path.join(src, FILE)} (the fixture's ${ids.length} decks${first ? `, the first also matching ${first}` : ''})`);
const add = `\n;${TAG} COURSE.files = (COURSE.files || ['atlas.js', 'diagrams.js', 'q1_topics.js']).concat([${JSON.stringify(FILE)}]); COURSE.features = Object.assign({}, COURSE.features, {${JSON.stringify(NAME)}: ${JSON.stringify({version: meta.version})}});\n`;
try { fs.appendFileSync(course, add); } catch(e){ fail('cannot write ' + course + ': ' + e.message); }
console.log(`wrote: appended to ${course}: ${FILE} in files, ${NAME} ${meta.version} on`);
