/* explain-it: switch the module on in a fresh scratch course, for the kit's CI.
 *
 *     node features/explain-it/ci/oncourse.js <kitDir> <courseSrcDir>
 *
 * Writes xi_ci_data.js with the module's test fixture (Medicinal-chemistry's CYP3A4
 * entry, read from current/test.js's `const FIX`), pointed at the first guide section of
 * the course (its guide.js), adds the file to course.js `files`, and appends one course.js
 * line with the module on at the version in its module.json, with its default options.
 * Writes only inside <courseSrcDir>; stops with a non-zero exit on any failure, including
 * a course that already has it on (it runs once per course).
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const NAME = 'explain-it', TAG = '/* explain-it ci */', FILE = 'xi_ci_data.js';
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
if(/\b(const|let|var)\s+EXPLAIN_IT\b/.test(fs.readdirSync(src).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(src, f), 'utf8')).join('\n'))) fail('the course already declares EXPLAIN_IT');
const line = fs.readFileSync(path.join(kit, 'features', NAME, 'current', 'test.js'), 'utf8').split('\n').find(l => l.startsWith('const FIX = '));
if(!line) fail('current/test.js has no `const FIX = ` line');
const FIX = vm.runInNewContext(line + '\n;FIX', {});
let guide;
try { guide = fs.readFileSync(path.join(src, 'guide.js'), 'utf8'); } catch(e){ fail('the course has no guide.js: ' + e.message); }
const m = /<section\b[^>]*\sid="([A-Za-z0-9_-]+)"/.exec(guide);
if(!m) fail('the course\'s guide.js has no <section id="..."> to put the step in');
const entry = Object.assign({}, FIX, {section: m[1]});
try { fs.writeFileSync(path.join(src, FILE), `/* Medicinal-chemistry's CYP3A4 entry (explain-it test fixture), pointed at ${m[1]}, written by explain-it ci/oncourse.js */\nconst EXPLAIN_IT = [${JSON.stringify(entry)}];\n`); }
catch(e){ fail('cannot write ' + FILE + ': ' + e.message); }
console.log(`wrote: ${path.join(src, FILE)} (the fixture, pointed at ${m[1]})`);
const add = `\n;${TAG} COURSE.files = (COURSE.files || []).concat([${JSON.stringify(FILE)}]); COURSE.features = Object.assign({}, COURSE.features, {${JSON.stringify(NAME)}: ${JSON.stringify({version: meta.version})}});\n`;
try { fs.appendFileSync(course, add); } catch(e){ fail('cannot write ' + course + ': ' + e.message); }
console.log(`wrote: appended to ${course}: ${FILE} in files, ${NAME} ${meta.version} on, with its default options`);
