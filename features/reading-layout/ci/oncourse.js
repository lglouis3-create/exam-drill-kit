/* reading-layout: switch the module on in a fresh scratch course, for the kit's CI.
 *
 *     node features/reading-layout/ci/oncourse.js <kitDir> <courseSrcDir>
 *
 * The module reads only the course's own reading tabs (GUIDE_HTML, TELL_HTML,
 * REFERENCE_HTML), so it needs no data file: this appends one course.js line with the
 * module on at the version in its module.json, with its default options. Its test adds
 * its own fixture (Medicinal-chemistry excerpts) to scratch copies of the course.
 * Writes only inside <courseSrcDir>; stops with a non-zero exit on any failure, including
 * a course that already has it on (it runs once per course).
 */
const fs = require('fs'), path = require('path');
const NAME = 'reading-layout', TAG = '/* reading-layout ci */';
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
if(!['guide.js', 'tell.js', 'reference.js'].some(f => fs.existsSync(path.join(src, f)))) fail('the course has none of guide.js, tell.js and reference.js');
const add = `\n;${TAG} COURSE.features = Object.assign({}, COURSE.features, {${JSON.stringify(NAME)}: ${JSON.stringify({version: meta.version})}});\n`;
try { fs.appendFileSync(course, add); } catch(e){ fail('cannot write ' + course + ': ' + e.message); }
console.log(`wrote: appended to ${course}: ${NAME} ${meta.version} on, with its default options`);
