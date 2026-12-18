/* exam-groups: writes the fixture line of features/exam-groups/current/test.js from a DEENT
 * checkout, read-only:
 *
 *     node features/exam-groups/ci/deent_fixture.js <DEENT checkout>
 *
 * prints `const FIX = {...};` on one line. What it takes, from <checkout>/src:
 *   course.js          COURSE.professors, activeExam, lectures (id, deck, label, prof, exam,
 *                      module) and exams (id, name, date, pools' key, marks and filter)
 *   examfold_ui.js     its maps, as written: SECTION_EXAM and SECTION_PROF (Tell apart and
 *                      Reference: exam and professor of each section, by id), DECK_PROF (the
 *                      professor of each Guides deck), PROFS (each professor key's name) and
 *                      PROF_LINE (the line under a professor's name, per exam)
 *   q<N>_*.js          TOPIC_DECKS (declared in q1_topics.js, added to by later question
 *                      files): the exam of each Guides deck; the question files listed in
 *                      course.js `files` are run in that order, as the page runs them
 *   every *.js         the heading of each of those sections: <h3 id="..."> (Tell apart and
 *                      Reference) and <h2 class="gdeck" id="gdeck-..."> (Guides), as text
 * DEENT's professor keys become the names course.js spells (PROFS' "Dr. Smith" -> "Smith",
 * which must be in COURSE.professors); a section for several professors keeps the list.
 * Nothing else is taken: the sections' bodies in test.js are written by the test.
 * On 2026-12-16, on DEENT 955e7ba (branch claude/jolly-bell-k7ur5m), its output was the
 * FIX line of test.js byte for byte.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2];
if(!dir){ console.error('usage: node features/exam-groups/ci/deent_fixture.js <DEENT checkout>'); process.exit(1); }
const src = fs.existsSync(path.join(dir, 'src', 'course.js')) ? path.join(dir, 'src') : dir;
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
// the literal that follows `const NAME = ` in text, by matching brackets (strings and comments skipped)
function literal(text, name){
  const at = text.indexOf(`const ${name} = `);
  if(at < 0) throw new Error(`${name} not found`);
  let i = at + `const ${name} = `.length, depth = 0, q = null;
  const s = i;
  for(; i < text.length; i++){
    const ch = text[i];
    if(q){ if(ch === '\\'){ i++; continue; } if(ch === q) q = null; continue; }
    if(ch === "'" || ch === '"' || ch === '`'){ q = ch; continue; }
    if(ch === '/' && text[i + 1] === '/'){ i = text.indexOf('\n', i); continue; }
    if(ch === '/' && text[i + 1] === '*'){ i = text.indexOf('*/', i) + 1; continue; }
    if(ch === '{' || ch === '[') depth++;
    if(ch === '}' || ch === ']'){ depth--; if(depth === 0) return text.slice(s, i + 1); }
  }
  throw new Error(`${name}: no end`);
}
const sb = {}; vm.createContext(sb);
vm.runInContext(read('course.js') + '\n;globalThis.C = COURSE;', sb);
const C = sb.C;
const ui = read('examfold_ui.js');
const M = vm.runInNewContext(`const ALL3 = ${literal(ui, 'ALL3')};
  ({SECTION_EXAM: ${literal(ui, 'SECTION_EXAM')}, SECTION_PROF: ${literal(ui, 'SECTION_PROF')}, DECK_PROF: ${literal(ui, 'DECK_PROF')},
    PROFS: ${literal(ui, 'PROFS')}, PROF_LINE: ${literal(ui, 'PROF_LINE')}})`, {});
// the question files in the page's order: TOPIC_DECKS as the page has it once they have run
vm.runInContext(C.files.filter(f => /^q[0-9]+_.*\.js$/.test(f)).map(read).join('\n;\n') + '\n;globalThis.D = TOPIC_DECKS;', sb);
const DECKS = sb.D;
const nameOf = k => {
  const n = String((M.PROFS[k] || [])[0] || '').replace(/^Dr\.\s*/, '');
  if(!C.professors.includes(n)) throw new Error(`professor key ${k} (${n}) is not in course.js professors`);
  return n;
};
const profOf = v => Array.isArray(v) ? v.map(nameOf) : nameOf(v);
// every heading in the sources, by id
const heads = {};
const strip = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
for(const f of fs.readdirSync(src).filter(f => f.endsWith('.js')).sort()){
  const t = read(f);
  for(const m of t.matchAll(/<h3 id="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)) if(!(m[1] in heads)) heads[m[1]] = strip(m[2]);
  for(const m of t.matchAll(/<h2 class="gdeck" id="(gdeck-[^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)) if(!(m[1] in heads)) heads[m[1]] = strip(m[2]);
}
const miss = [];
const sec = (id, exam, prof) => { if(!(id in heads)){ miss.push(id); return null; } return {id, head: heads[id], exam, prof: profOf(prof)}; };
const FIX = {
  source: 'DEENT 955e7ba src/: course.js, examfold_ui.js (SECTION_EXAM, SECTION_PROF, DECK_PROF, PROFS, PROF_LINE), q1_topics.js (TOPIC_DECKS), the headings',
  professors: C.professors.slice(),
  profNames: Object.fromEntries(Object.keys(M.PROFS).map(k => [nameOf(k), M.PROFS[k][0]])),
  activeExam: C.activeExam,
  exams: C.exams.map(e => ({id: e.id, name: e.name, date: e.date,
    pools: (e.pools || []).map(p => ({key: p.key, name: p.name, marks: p.marks, filter: p.filter}))})),
  lectures: C.lectures.map(l => ({id: l.id, deck: l.deck, label: l.label, prof: l.prof, exam: l.exam, module: l.module})),
  lines: Object.fromEntries(Object.entries(M.PROF_LINE).map(([n, row]) => [n, Object.fromEntries(Object.entries(row).map(([k, v]) => [nameOf(k), v]))])),
  guide: DECKS.filter(d => d.id in M.DECK_PROF).map(d => sec('gdeck-' + d.id, d.exam, M.DECK_PROF[d.id])).filter(Boolean),
  tell: Object.keys(M.SECTION_EXAM.tell).map(id => sec(id, M.SECTION_EXAM.tell[id], M.SECTION_PROF.tell[id])).filter(Boolean),
  ref: Object.keys(M.SECTION_EXAM.ref).map(id => sec(id, M.SECTION_EXAM.ref[id], M.SECTION_PROF.ref[id])).filter(Boolean),
};
if(miss.length){ console.error('no heading found for: ' + miss.join(', ')); process.exit(1); }
process.stdout.write('const FIX = ' + JSON.stringify(FIX) + ';\n');
