/* reading-layout: the module's own test. run_checks.sh runs it when the course switches the
 * module on (build.py --list-checks).
 *
 * Without a browser: every colour in the stylesheet is one of the core's colour variables
 * (each has a dark value in the theme module), and the module's code names no browser
 * storage.
 *
 * On a scratch copy of the course with the fixture below added at the end of its Guides,
 * Tell apart and Reference (excerpts of Medicinal-chemistry's src/guide.js, tell.js and
 * reference.js at 09cac9c, 2026-12-18, copied as they are; the one id on a table row,
 * rl-row-2d6, and the wrapping sections are the test's), against the same copy built with
 * the module off, in the browser the job names:
 *   - each tab of the course, as the module draws it, has the same text (with the tag read
 *     back as "(T)"), the same ids and the same number of paragraphs, list items, rows and
 *     cells as without the module;
 *   - at 390 px: a table with sentences in its cells is one card per row (the header row
 *     hidden, each tile labelled with its column heading, the tiles one under the other,
 *     the Slide column a line at the foot), a table of four columns with short cells is
 *     cards too, a two-column comparison whose first column is content has no heading but
 *     two labelled tiles, a table with a colspan stays a table, nothing scrolls sideways; a long
 *     list item is split into its sentences (4 points, a quotation kept in one), one with a
 *     single sentence and a closing aside is not, a <dd> of two sentences shows its label
 *     in bold; "(T)" is a grey 12 px tag reading "said in lecture" and no "(T)" is left
 *     outside headings; a column heading's "(T)" reads the same on its tiles; the "What he
 *     said" tile, with straight-quoted passages, is split only outside the quotation marks;
 *     abbreviations (i.e. included), decimals and an ellipsis do not end a sentence, nor a
 *     stop or "?" inside straight quotation marks (an odd number of them is not read as
 *     quotations); a paragraph's first point has no connecting mark; "(T)" in a figure
 *     token's caption is left as written; the empty cells of the seven-column table are
 *     off screen but not display:none; a split paragraph is a list for screen readers
 *     and a card table keeps table roles; the space above a section heading;
 *   - at 1024 px: the tiles of a card stand side by side, and so do the comparison's; the
 *     four-column table is a table;
 *   - colours from the core's variables in light and dark;
 *   - drawing a tab again leaves it the same (nothing split or tagged twice); a jump to a
 *     card's row lands on it and it stays there; nothing is stored while the tabs are
 *     used (the core's own place-after-reload key, <ns>:place, aside); no page error;
 *   - with the module off, the tabs are as the core draws them; with the options
 *     tLabel, points, tables and spacing changed, each part follows its option.
 * With exam-groups on, each fixture part is opened first, as a jump opens it.
 *
 *     node features/reading-layout/test.js   (in a course's src/, where the module is copied)
 */
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', '..', 'check_lib'));
const NAME = 'features/reading-layout/test.js';
const {check} = L;
delete process.env.DRILL_PAGE;

/* Medicinal-chemistry src/guide.js, tell.js and reference.js at 09cac9c (2026-12-18): one guide part (two <dd>,
   two list items, the isoform table's first four rows, the first two rows of the table "What he said (T)", the
   Slide 36 table and the pH-trapping table, which has a colspan), the first two rows of the first Tell apart table,
   and a Reference paragraph, the first three rows of its seven-column table and its table of common inducers and
   inhibitors */
const FIX = {"guide": "<section class=\"gobj\" id=\"rl-fix-g\">\n<h3>Reading layout fixture: Medicinal-chemistry guide.js excerpts</h3>\n<dl class=\"gwords\">\n<dt>Inhibition</dt><dd>Reversible (lasts 2&ndash;3 days) or irreversible (enzyme complexed, must be regenerated); net &uarr; drug levels and DOA (slide 59). Mechanism-based (slide 63): (T) the enzyme itself makes the species that ties it up.</dd>\n<dt>CYP450 / CYP</dt><dd>Cytochrome P450, the &ldquo;Root Name&rdquo; (slide 8). (T) In print the CYP part is dropped: 2D6 and 1A2 are CYP isoforms.</dd>\n</dl>\n<div class=\"gpt\"><h5>Naming and the exam</h5><ul>\n<li>(T) Stop at the number: a family. Add the letter: a subfamily (3A is a subfamily, not a family). Add the next number: the isoform. Add the star: &ldquo;This is now pointing to the genetic variation. This is now the allele.&rdquo;</li>\n<li>A list with one wrong member or two right ones: &ldquo;All enzymes below play a role in phase 1 biotransformations, EXCEPT:&rdquo; and &ldquo;Select TWO correct DME attributes/characteristics.&rdquo; (DME = drug-metabolising enzyme).</li>\n</ul></div>\n<table class=\"reftab\">\n<tr><th>Isoform</th><th>Induced by</th><th>Polymorphic?</th><th>Share</th><th>Named substrates</th><th>Slide</th></tr>\n<tr><td>1A2</td><td>PAHs (tobacco smoke), dioxins, omeprazole</td><td>Yes</td><td>6% of liver CYP, 9% of drugs (pies)</td><td>Aryl amines, heterocyclic compounds; caffeine, imipramine, haloperidol (slide 20); theophylline, clozapine, acetaminophen, (R)warfarin (slide 17)</td><td>20</td></tr>\n<tr><td>2B6</td><td>&ldquo;several drugs&rdquo;</td><td>Yes (e.g. efavirenz)</td><td>3% of liver CYP, 7% of drugs (pies)</td><td>Bupropion, methadone, insecticides (slide 22); efavirenz, cyclophosphamide (slide 17)</td><td>22</td></tr>\n<tr><td>2C9 / 2C19</td><td>&ldquo;Both are inducible&rdquo;</td><td>Both yes</td><td>25% of clinically important drugs (slide 24); 13% + 7% (slide 16 pie)</td><td>(S)-warfarin, tolbutamide, glipizide (2C9); phenytoin, (S)-mephenytoin (2C9/2C19) (slide 24); proton pump inhibitors incl. omeprazole, diazepam, R-warfarin (2C19); ibuprofen, glyburide, losartan, celecoxib (2C9) (slide 17)</td><td>24</td></tr>\n<tr id=\"rl-row-2d6\"><td>2D6</td><td>Minimal induction</td><td>Yes: UM, EM, IM, PM</td><td>3% of liver CYP, 21% of drugs (slide 26); 2% and 20% (pies)</td><td>Codeine, venlafaxine (slide 26); tramadol, tamoxifen, paroxetine, beta blockers, amitriptyline, haloperidol (slide 17)</td><td>26</td></tr>\n</table>\n<table class=\"reftab\">\n<tr><th>Slide</th><th>The picture</th><th>What he said (T)</th></tr>\n<tr><td>38, polymorphism table</td><td>Columns: enzyme, fraction of drug metabolism, substrates, major allelic variants, clinical effects, significance of the polymorphism.</td><td>\"this is a very important table ... the most polymorphic isoforms that are clinically relevant, right, are going to be CYP2C9, 2C19 and 2D6. Please remember that.\" Effect column: \"Drug dosage, drug efficacy, no response.\" 3A4, by contrast, has \"minor genetic factors\" (slide 30).</td></tr>\n<tr><td>39, frequencies by ethnic group</td><td>PM frequencies for 1A2, 2C9, 2C19, 2D6 and two phase 2 enzymes, N-acetyltransferase 2 (NAT2) and thiopurine methyltransferase; UR (that slide's word for ultra-rapid) frequencies for 2D6.</td><td>Two rows read aloud: \"ultra rapid metabolizer, Ethiopian. 20% of the population\" for 2D6; 1% of Caucasians for thiopurine methylation, and \"the 1%, it can translate to ... millions of people.\"</td></tr>\n</table>\n<table class=\"reftab\">\n<tr><th>Slide 36 figure</th><th>Isoproterenol</th><th>Lidocaine</th><th>Nitroglycerin</th></tr>\n<tr><td>Enzymes</td><td>COMT (catechol-O-methyltransferase) and sulfation</td><td>CYPs and carboxylesterase (CE)</td><td>Glutathione S-transferase (GST)</td></tr>\n<tr><td>Printed route note</td><td>&nbsp;</td><td>\"PO ineffective\"</td><td>\"Bucal Admin.\"</td></tr>\n<tr><td>What he said</td><td>(T) \"You can't give it orally.\"</td><td>(T) the CYPs \"cleave those ethyl groups,\" CE \"cleaves the amide,\" so it is injected</td><td>(T) \"under the tongue ... You're bypassing the liver.\"</td></tr>\n</table>\n<table class=\"reftab\">\n<tr><th>Which way pH trapping goes (slide 14)</th><th>Acidic drug (carboxylic acid FG)</th><th>Basic drug (amine FG)</th></tr>\n<tr><td>Acidic urine ((T) vinegar acidifies it)</td><td>Stays un-ionised, reabsorbed, elimination &darr;</td><td>Ionised, trapped, elimination &uarr;</td></tr>\n<tr><td>Basic urine (NaHCO<sub>3</sub>, slide 15)</td><td>Ionised, trapped, elimination &uarr; (aspirin overdose)</td><td>Stays un-ionised, reabsorbed, elimination &darr;</td></tr>\n<tr><td>Rule</td><td colspan=\"2\">Urine pH opposite to the drug's character ionises it and traps it; urine pH matching the drug's character leaves it un-ionised and reabsorbable. A drug with no ionisable FG is unaffected (slide 14 \"Key\").</td></tr>\n</table>\n</section>", "tell": "<section id=\"rl-fix-t\">\n<h3>Reading layout fixture: Medicinal-chemistry tell.js excerpt</h3>\n<table class=\"reftab\"><thead><tr><th style=\"width:22%\">Looks alike</th><th>What separates them</th><th style=\"width:26%\">The trap</th><th style=\"width:9%\">Slide</th></tr></thead><tbody>\n<tr><td><b>Expressed</b> in the liver vs <b>metabolises</b> clinical drugs</td><td>Two pies. Slide 14 is the share of the liver's CYP each isoform makes up: CYP2E1 is the largest slice at 21%. Slide 16 is the share of clinical drugs each isoform metabolises: CYP3A4/5 is the largest at 30%. \"Expressed\" points at the first pie, \"metabolises\" at the second.</td><td>\"CYP3A4 tops both.\" Slide 30 does say 3A4 is one third of liver CYP and metabolises one third of drugs, but the slide-14 pie gives it 11%. Answer from the pie the question names.</td><td>14, 16, 30</td></tr>\n<tr><td><b>Family</b> vs <b>subfamily</b> vs <b>isoform</b> vs <b>allele</b></td><td>CYP2D6*4: 2 is the family (&gt;40% homology), D the subfamily, 6 the isoform, *4 the allele (T). More than 18 families and more than 40 subfamilies. The subfamily cut-off is printed twice and differently: slide 9 says &gt;55%, slide 19 says &gt;50%; the family cut-off is &gt;40% on both.</td><td>The two homology cut-offs swapped. In the 09/15 lecture he said the percentage itself will not be asked; the level (allele, isoform, subfamily, family) will.</td><td>9, 19</td></tr>\n</tbody></table>\n</section>", "ref": "<section id=\"rl-fix-r\">\n<p class=\"sub\">Lecture #11 slides 46–57; Lecture #14 slides 29–30. NAT2 is polymorphic: slow and fast acetylators. The two decks differ on two rows: the Lecture 14 table lists only -OH for sulfotransferases and only -NH<sub>2</sub> for N-acetyltransferases, while Lecture 11 slide 47 adds aromatic amines for sulfotransferases and Lecture 11 names sulfonamides for NAT.</p>\n<h3 id=\"rl-fix-rh\">Reading layout fixture: Medicinal-chemistry reference.js excerpt</h3>\n<table class=\"reftab\"><thead><tr><th>Enzyme</th><th>-OH</th><th>-NH<sub>2</sub></th><th>-SH</th><th>-CO<sub>2</sub>H</th><th>R–X, epoxide</th><th>Count</th></tr></thead><tbody>\n<tr><td>UGT (UDPGA)</td><td>&#10003;</td><td>&#10003;</td><td>&#10003;</td><td>&#10003;</td><td></td><td>4</td></tr>\n<tr><td>MT (SAM)</td><td>&#10003;</td><td>&#10003;</td><td>&#10003;</td><td></td><td></td><td>3</td></tr>\n<tr><td>ST / SULT (PAPS)</td><td>&#10003;</td><td></td><td></td><td></td><td></td><td>1</td></tr>\n</tbody></table>\n<table class=\"reftab\"><thead><tr><th>Common inducers</th><th>Common inhibitors</th></tr></thead><tbody>\n<tr><td>Barbiturates, carbamazepine, phenytoin, rifampin, St John's wort, ethanol, tobacco, nevirapine.\nDietary: cruciferous indoles, PAHs from smoked food. Industrial: dioxin, PCBs.</td>\n<td>Clarithromycin, erythromycin, azole antifungals (ketoconazole, itraconazole), cimetidine, protease inhibitors, grapefruit juice, quinidine, omeprazole.</td></tr>\n</tbody></table>\n</section>"};

/* ---------- without a browser ---------- */
console.log('\n=== the stylesheet and the code ===');
const css = fs.readFileSync(path.join(__dirname, 'reading-layout.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const lits = css.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|(?:^|[\s:,(])(?:white|black)(?![-\w])/g) || [];
check(!lits.length, 'every colour in reading-layout.css is a core colour variable (each has a dark value in the theme module)', lits.slice(0, 5));
const js = fs.readFileSync(path.join(__dirname, 'reading-layout.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const stores = js.match(/\b(?:localStorage|sessionStorage|indexedDB|cookie|caches|store\.set|SS\.set)\b/g) || [];
check(!stores.length, 'the module\'s code names no browser storage', stores);

/* ---------- scratch copies ---------- */
const FILES = {guide: 'guide.js', tell: 'tell.js', ref: 'reference.js'};
function addFixture(src){
  for(const [k, f] of Object.entries(FILES)){
    const p = path.join(src, f);
    if(!fs.existsSync(p)) continue;
    const t = fs.readFileSync(p, 'utf8'), at = t.lastIndexOf('`;');
    if(at < 0) continue;
    fs.writeFileSync(p, t.slice(0, at) + '\n' + FIX[k] + '\n' + t.slice(at));
  }
}
const ON = opts => L.featureOn(__dirname, opts || {});
const OFF = 'if(COURSE.features){ delete COURSE.features["reading-layout"]; }';
const build = (label, line) => L.scratchBuild(label, {courseLine: line, edit: addFixture});

/* what a tab holds, for the comparison with the module off: the text with each tag read back as "(T)", the ids and
   the number of each kind of element the module must keep */
const SNAP = sel => {
  const el = document.querySelector(sel);
  if(!el) return null;
  const c = el.cloneNode(true);
  c.querySelectorAll('.rl-t').forEach(t => t.replaceWith('(T)'));
  c.querySelectorAll('.tcue').forEach(t => t.remove());   // the core's "more columns" line: its words follow the table's width
  return {text: c.textContent.replace(/\s+/g, ' ').trim(), ids: [...c.querySelectorAll('[id]')].map(e => e.id).join(','),
    n: ['p', 'li', 'dd', 'dt', 'table', 'tr', 'td', 'th', 'h3', 'h4', 'h5', 'a', 'sub', 'sup'].map(s => s + c.querySelectorAll(s).length).join(' '),
    rows: [...c.querySelectorAll('tr')].map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).join('|')};
};
// open the folders and rows exam-groups may hold the part in, as a jump does
const REVEAL = sel => { const el = document.querySelector(sel), a = typeof FX !== 'undefined' && FX.api && FX.api('exam-groups'); if(el && a && a.reveal) a.reveal(el); return !!el; };
const PARTS = {guide: '#rl-fix-g', tell: '#rl-fix-t', ref: '#rl-fix-r'};

(async () => {
  const s = build('rl', ON()), off = build('rl-off', OFF), alt = build('rl-alt', ON({tLabel: 'heard in class', points: false, tables: false, spacing: false}));
  if(s.code !== 0) L.notRun(NAME, 'the scratch copy with the module on does not build: ' + s.out.split('\n').pop());
  if(off.code !== 0) L.notRun(NAME, 'the scratch copy with the module off does not build: ' + off.out.split('\n').pop());
  const {browser} = await L.launch(NAME);
  try {
    /* ---------- the module off: the reference drawing ---------- */
    const o = await L.openPage(browser, off.page);
    const tabs = await o.page.evaluate(() => ['guide', 'tell', 'ref'].filter(v => document.querySelector(`#nav button[data-v="${v}"]`)));
    const plain = {}, plainTab = {};
    for(const v of tabs){
      await o.page.evaluate(v => show(v), v);
      plain[v] = await o.page.evaluate(([sel, f]) => eval(f)(sel), [PARTS[v], '(' + SNAP + ')']);
      plainTab[v] = await o.page.evaluate(([sel, f]) => eval(f)(sel), ['#v-' + v, '(' + SNAP + ')']);
    }
    console.log('\n=== the module off ===');
    const offState = await o.page.evaluate(() => { show('guide'); const g = document.getElementById('v-guide');
      return {cls: document.querySelectorAll('[class*="rl-"]').length, space: document.documentElement.classList.contains('rl-space'), t: (g.textContent.match(/\(T\)/g) || []).length}; });
    check(!offState.cls && !offState.space && offState.t > 0, 'with the module off nothing is changed: no rl- class, "(T)" as written', offState);
    check(!o.errors.length, 'no page error with the module off', o.errors.slice(0, 3).join(' | '));
    await o.ctx.close();
    if(!plain.guide) L.notRun(NAME, 'the fixture did not reach the scratch copy\'s Guides (its guide.js does not end with the tab\'s HTML)');

    /* ---------- the module on, at 390 px ---------- */
    console.log('\n=== the module on, at 390 px ===');
    const {ctx, page, errors} = await L.openPage(browser, s.page, {reducedMotion: 'reduce'});
    for(const v of tabs){
      await L.tab(page, v);
      const whole = await page.evaluate(([sel, f]) => eval(f)(sel), ['#v-' + v, '(' + SNAP + ')']);
      await page.evaluate(([sel, f]) => eval(f)(sel), [PARTS[v], '(' + REVEAL + ')']);
      const part = await page.evaluate(([sel, f]) => eval(f)(sel), [PARTS[v], '(' + SNAP + ')']);
      check(part && part.text === plain[v].text && part.ids === plain[v].ids && part.n === plain[v].n && part.rows === plain[v].rows,
        `${v}: the fixture has the same text, ids, rows and elements as without the module`, {on: part, off: plain[v]});
      // the whole tab, the course's own content with it (exam-groups' folders and explain-it's step aside: they are on in both)
      const strip = x => x && Object.assign({}, x, {n: x.n.replace(/\b(?:h3|h4|h5|a)\d+ ?/g, ''), text: x.text.length, rows: x.rows.length});
      check(whole && whole.text === plainTab[v].text && whole.ids === plainTab[v].ids && whole.n === plainTab[v].n,
        `${v}: the whole tab has the same text, ids and elements as without the module`, {on: strip(whole), off: strip(plainTab[v])});
    }

    await L.tab(page, 'guide');
    await page.evaluate(([sel, f]) => eval(f)(sel), [PARTS.guide, '(' + REVEAL + ')']);
    const g = await page.evaluate(() => {
      const sec = document.getElementById('rl-fix-g'), ts = [...sec.querySelectorAll('table')];
      const card = ts[0], rows = [...card.querySelectorAll('tr')], head = rows[0], body = rows.slice(1), r = document.getElementById('rl-row-2d6');
      const heads = [...head.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim());
      const tiles = [...r.cells].slice(1, -1).map(c => c.getBoundingClientRect());
      const cs = e => getComputedStyle(e);
      return {cls: ts.map(t => t.className), headH: head.getBoundingClientRect().height, rowDisp: cs(body[0]).display,
        labels: body.every(tr => [...tr.cells].slice(1).every((c, i) => c.getAttribute('data-rl-label') === heads[i + 1])),
        before: getComputedStyle(r.cells[1], '::before').content, name: cs(r.cells[0]).fontWeight, src: r.cells[r.cells.length - 1].classList.contains('rl-src'),
        stacked: tiles.every((t, i) => !i || t.top >= tiles[i - 1].bottom - 1), inside: tiles.every(t => t.left >= 0 && t.right <= innerWidth + 1),
        roles: card.getAttribute('role') === 'table' && body.every(tr => tr.getAttribute('role') === 'row') && [...head.cells].every(c => c.getAttribute('role') === 'columnheader'),
        whs: [...ts[1].querySelectorAll('[data-rl-label]')].map(c => c.getAttribute('data-rl-label')).filter((x, i, a) => a.indexOf(x) === i),
        phone: cs(ts[2].querySelector('tr:last-child')).display, phoneLabel: ts[2].querySelector('tr:last-child td:nth-child(2)').getAttribute('data-rl-label'),
        span: {cls: ts[3].className, disp: cs(ts[3].querySelector('tr')).display},
        sideways: document.documentElement.scrollWidth - innerWidth};
    });
    check(g.cls[0].includes('rl-cards') && g.headH <= 1 && g.rowDisp === 'grid' && g.labels && g.before && g.before !== 'none' && g.before !== 'normal' && +g.name >= 600 && g.src,
      'a table with sentences in its cells is one card per row: the header row hidden, every tile labelled with its column heading, the first cell the heading, the Slide column at the foot', g);
    check(g.stacked && g.inside, 'on a phone the tiles of a card stand one under the other, inside the screen', g);
    check(g.roles, 'the card table keeps its table roles for screen readers (table, row, columnheader)', g);
    check(JSON.stringify(g.whs) === JSON.stringify(['The picture', 'What he said (said in lecture)']), 'a column heading\'s "(T)" reads as the tag on its tiles', g.whs);
    check(g.cls[2].includes('rl-phone') && g.phone === 'block' && g.phoneLabel === 'Isoproterenol', 'a four-column table with short cells is cards on a phone', g);
    check(!/rl-/.test(g.span.cls) && g.span.disp === 'table-row', 'a table with a colspan stays a table', g.span);
    check(g.sideways <= 1, 'the page does not scroll sideways', g.sideways);

    const p = await page.evaluate(() => {
      const sec = document.getElementById('rl-fix-g'), lis = sec.querySelectorAll('.gpt li'), dds = sec.querySelectorAll('dd');
      const pts = e => e.querySelectorAll(':scope > .rl-s').length;
      const quote = [...lis[0].querySelectorAll(':scope > .rl-s')].pop();
      const tag = sec.querySelector('.rl-t'), probe = document.createElement('span');
      probe.style.color = 'var(--text-dim)'; sec.appendChild(probe); const dim = getComputedStyle(probe).color; probe.remove();
      const raw = [...document.querySelectorAll('#v-guide, #v-tell, #v-ref')].map(v => { const c = v.cloneNode(true);
        c.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,.xi,pre,code,kbd,button,textarea,figcaption,svg').forEach(x => x.remove()); return (c.textContent.match(/\(T\)/g) || []).length; });
      const said = [...sec.querySelectorAll('table')[1].querySelectorAll('tr')].slice(1).map(r => r.cells[2]);
      const saidPts = said.map(c => [...c.querySelectorAll(':scope > .rl-s')].map(x => x.textContent));
      return {saidPts, li0: pts(lis[0]), li0attr: lis[0].getAttribute('data-rl-pts'), quote: quote && quote.textContent, li1: pts(lis[1]), li1cls: lis[1].className,
        dd0: pts(dds[0]), lb: (dds[0].querySelector('.rl-lb') || {}).textContent, dd1: pts(dds[1]),
        tags: sec.querySelectorAll('.rl-t').length, tagText: tag && tag.textContent, tagSeen: tag && [...tag.querySelectorAll('.rl-vh')].every(x => x.getBoundingClientRect().width <= 1), tagSize: tag && getComputedStyle(tag).fontSize,
        tagColour: tag && getComputedStyle(tag).color, dim, raw};
    });
    check(p.li0 === 4 && p.li0attr === '4' && p.quote === 'Add the star: \u201CThis is now pointing to the genetic variation. This is now the allele.\u201D',
      'a long list item becomes 4 points, one per sentence, with a two-sentence quotation kept in one point', p);
    check(p.li1 === 0 && !/rl-pts/.test(p.li1cls), 'a list item of one sentence with an aside in brackets after it is not split', p);
    check(p.dd0 === 2 && p.lb === 'Mechanism-based (slide 63):' && p.dd1 === 0, 'a long <dd> of two sentences is 2 points with its label in bold; a short one is left as it is', p);
    check(p.tags === 8 && p.tagText === '(said in lecture)' && p.tagSeen && p.tagSize === '12px' && p.tagColour === p.dim,
      '"(T)" is a 12 px tag in the dim text colour reading "said in lecture" (its text for a screen reader and a copy: "(said in lecture)")', p);
    check(p.saidPts[0].length === 3 && p.saidPts[0][0].endsWith('Please remember that." ') && p.saidPts[0][1].startsWith('Effect column:') && p.saidPts[0][2].startsWith('3A4')
      && p.saidPts[1].length === 0,
      'a tile with straight-quoted passages is split only between sentences outside the quotation marks ("What he said": 3 points; the tile of one sentence with two quotations is left whole)', p.saidPts);
    check(p.raw.every(n => n === 0), 'no "(T)" is left outside headings in the three tabs', p.raw);

    const ab = await page.evaluate(() => {
      const A = FX.api('reading-layout'), d = document.createElement('div');
      const pts = html => { d.innerHTML = A.layout(html); const e = d.firstElementChild; return {n: e.getAttribute('data-rl-pts'), pts: [...e.querySelectorAll(':scope > .rl-s')].map(x => x.textContent), cls: [...e.querySelectorAll(':scope > .rl-s')].map(x => x.className), html: d.innerHTML}; };
      d.innerHTML = A.layout('<p>Dr. Lee and Prof. Kim gave 2.5 mg of drug A, e.g. Tylenol, vs. Advil in Fig. 3 of the U.S. FDA label, i.e. CYP2D6 first, with E. Coli as the control, for CYP2D6. The level then rose in every patient who took it. It fell again in each patient after the dose was stopped for a day.</p>');
      const q = d.querySelector('p');
      const r = {n: q.getAttribute('data-rl-pts'), first: q.querySelector('.rl-s').textContent, role: q.getAttribute('role'),
        items: [...q.children].every(c => c.getAttribute('role') === 'listitem')};
      d.innerHTML = A.layout('<p>One. Two.</p>');
      r.short = d.innerHTML;
      // straight quotation marks, an even number of them: a stop or a "?" inside does not split
      r.straight = pts('<p>So he said "Stop at the number. Is that a family? Yes. Add the letter." and then he went on to the subfamily, which the slide prints in its own colour. The next sentence is outside the quotation and starts a point.</p>');
      // an odd number of straight marks (an inch mark): they are not read as quotations
      r.odd = pts('<p>The 5" screen of the phone shows one card per row, with each tile under its own column heading and the slide at the foot. The next sentence starts a point of its own here. And a third one closes it.</p>');
      // an ellipsis, three stops or the one character, before a capital: no split
      r.ell = pts('<p>He listed the families of the enzymes ... CYP1, CYP2, CYP3 and the rest ... Then he moved on to the subfamilies of each one, and he said \u2026 Nothing else matters here for the exam. The last sentence is the only other point.</p>');
      // "(T)" inside a figure token's caption, with a <sub> in it, is left as written; outside it, it is a tag
      d.innerHTML = A.layout('<p>{{fig:rl_test|Slide 2 caption (T) with H<sub>2</sub>O (T)}} and (T) outside.</p>');
      r.fig = d.innerHTML;
      return r;
    });
    check(ab.n === '3' && ab.first.endsWith('for CYP2D6. ') && ab.role === 'list' && ab.items,
      'Dr., Prof., e.g., vs., Fig., i.e., an initial and a decimal do not end a sentence; a split paragraph is a list of its points for screen readers', ab);
    check(ab.short === '<p>One. Two.</p>', 'a short paragraph is left exactly as written', ab.short);
    check(ab.straight.n === '2' && ab.straight.pts[0].endsWith('in its own colour. ') && !/rl-(so|but|eg)/.test(ab.straight.cls[0]),
      'a straight-quoted passage with stops and a "?" inside stays in one point; a paragraph\'s first point ("So ...") has no connecting mark', ab.straight);
    check(ab.odd.n === '3', 'an odd number of straight marks (an inch mark) is not read as a quotation', ab.odd);
    check(ab.ell.n === '2' && ab.ell.pts[0].endsWith('for the exam. '), 'an ellipsis ("... Then", "\u2026 Nothing") does not end a sentence', ab.ell);
    check(ab.fig.includes('{{fig:rl_test|Slide 2 caption (T) with H<sub>2</sub>O (T)}}') && (ab.fig.match(/class="rl-t"/g) || []).length === 1,
      '"(T)" inside a figure token\'s caption is left as written (the core turns the token into a figure); outside it, it is the tag', ab.fig);

    const sp = await page.evaluate(() => { show('ref'); const h = document.getElementById('rl-fix-rh');
      if(!h) return null; const a = typeof FX !== 'undefined' && FX.api && FX.api('exam-groups'); if(a && a.reveal) a.reveal(h);
      const c = getComputedStyle(h), t = document.querySelectorAll('#rl-fix-r table')[1], t7 = document.querySelectorAll('#rl-fix-r table')[0];
      const dash = t7 && [...t7.querySelectorAll('.rl-dash')].map(x => ({disp: getComputedStyle(x).display, w: x.getBoundingClientRect().width, h: x.getBoundingClientRect().height}));
      return {dash, t7: t7 && t7.className, inSummary: !!h.closest('summary'), top: c.marginTop, rule: c.borderTopWidth,
        cmp: t && {cls: t.className, names: t.querySelectorAll('.rl-name').length, labels: [...t.querySelectorAll('tbody td')].map(x => x.getAttribute('data-rl-label'))}}; });
    if(sp) check(sp.cmp && /rl-cards/.test(sp.cmp.cls) && !sp.cmp.names && JSON.stringify(sp.cmp.labels) === '["Common inducers","Common inhibitors"]',
      'a two-column table whose first column is content, not row names, is two labelled tiles with no heading', sp.cmp);
    if(sp) check(/rl-phone/.test(sp.t7) && sp.dash.length === 7 && sp.dash.every(x => x.disp !== 'none' && x.w <= 1 && x.h <= 1),
      'on a phone the empty cells of the seven-column check-mark table are off screen but still in the table (not display:none), so each later cell keeps its column header for a screen reader', sp.dash);
    if(!sp) L.skip('the space above a Reference section heading', 'the course has no Reference tab');
    else if(sp.inSummary) L.skip('the space above a Reference section heading', 'exam-groups draws the heading as a row\'s header');
    else check(sp.top === '40px' && sp.rule === '2px', 'a section heading in Reference has 40 px and a rule above it', sp);

    // nothing stored from here on, while the tabs are drawn again and a jump is made
    await page.evaluate(() => { window.__writes = []; const S = Storage.prototype;
      for(const f of ['setItem', 'removeItem', 'clear']){ const o = S[f]; S[f] = function(k){ if(!(this === sessionStorage && /:place$/.test(String(k)))) window.__writes.push(f + ':' + k); return o.apply(this, arguments); }; } });

    console.log('\n=== drawn again, a jump ===');
    for(const v of tabs){
      await page.evaluate(v => show(v), v);
      const before = await page.evaluate(([sel, f]) => eval(f)(sel), ['#v-' + v, '(' + SNAP + ')']);
      const count = v => ({s: document.querySelectorAll(`#v-${v} .rl-s`).length, t: document.querySelectorAll(`#v-${v} .rl-t`).length,
        twice: document.querySelectorAll(`#v-${v} .rl-s .rl-s, #v-${v} .rl-t .rl-t, #v-${v} [data-rl-pts] [data-rl-pts]`).length});
      const n0 = await page.evaluate(count, v);
      await page.evaluate(v => { show('topics'); show(v); }, v);
      const again = await page.evaluate(([sel, f]) => eval(f)(sel), ['#v-' + v, '(' + SNAP + ')']);
      const n1 = await page.evaluate(count, v);
      check(again && again.text === before.text && again.n === before.n && n1.s === n0.s && n1.t === n0.t && !n1.twice,
        `${v} drawn again is the same, nothing split or tagged twice`, {n0, n1});
    }
    const twice = await page.evaluate(() => { const A = FX.api('reading-layout'), one = A.layout(GUIDE_HTML); return one === A.layout(one); });
    check(twice, 'the Guides HTML handled twice is the same as handled once');
    // a jump as a "Read" or "Explain more" button makes it (a data-jump button: exam-groups opens the folders on its way)
    const j = await page.evaluate(async () => {
      show('topics');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.dataset.jump = 'guide:rl-row-2d6'; btn.textContent = 'Read';
      document.getElementById('v-topics').appendChild(btn);
      btn.click();
      const top = () => Math.round(document.getElementById('rl-row-2d6').getBoundingClientRect().top);
      await new Promise(r => setTimeout(r, 150));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const a = top(); await new Promise(r => setTimeout(r, 600)); const b = top();
      btn.remove();
      return {a, b, h: innerHeight, view: VIEW};
    });
    check(j.view === 'guide' && j.a >= 0 && j.a < j.h && Math.abs(j.a - j.b) <= 2, 'a jump to a card\'s row lands on it, and it does not move after the tab is drawn', j);
    await page.evaluate(() => { const b = document.getElementById('backbtn'); if(b) b.click(); });
    const writes = await page.evaluate(() => window.__writes);
    check(!writes.length, 'nothing is written to storage while the tabs are drawn and used', writes);

    /* ---------- colours, light and dark ---------- */
    for(const scheme of ['light', 'dark']){
      await page.emulateMedia({colorScheme: scheme});
      await page.evaluate(() => { show('guide'); });
      await page.evaluate(([sel, f]) => eval(f)(sel), [PARTS.guide, '(' + REVEAL + ')']);
      const c = await page.evaluate(() => {
        const r = document.getElementById('rl-row-2d6'), probe = v => { const e = document.createElement('div'); e.style.background = `var(${v})`; e.style.color = `var(${v})`;
          r.closest('section').appendChild(e); const x = getComputedStyle(e).backgroundColor; e.remove(); return x; };
        return {card: getComputedStyle(r).backgroundColor, paper: probe('--paper'), tile: getComputedStyle(r.cells[1]).backgroundColor, surface: probe('--surface')};
      });
      check(c.card === c.paper && c.tile === c.surface, `${scheme}: a card is drawn in the core's --paper and its tiles in --surface`, c);
    }
    await page.emulateMedia({colorScheme: 'light'});

    /* ---------- 1024 px ---------- */
    console.log('\n=== the module on, at 1024 px ===');
    await page.setViewportSize({width: 1024, height: 800});
    await page.evaluate(() => show('guide'));
    await page.evaluate(([sel, f]) => eval(f)(sel), [PARTS.guide, '(' + REVEAL + ')']);
    const w = await page.evaluate(() => { const r = document.getElementById('rl-row-2d6'), t = [...r.cells].slice(1, 3).map(c => Math.round(c.getBoundingClientRect().top));
      const ph = document.querySelectorAll('#rl-fix-g table')[2];
      return {tops: t, phone: getComputedStyle(ph.querySelector('tr:last-child')).display, head: Math.round(ph.querySelector('tr').getBoundingClientRect().height)}; });
    check(w.tops[0] === w.tops[1], 'on a wide screen the tiles of a card stand side by side', w);
    check(w.phone === 'table-row' && w.head > 1, 'on a wide screen the four-column table is a table, with its header row', w);
    const w2 = await page.evaluate(() => { show('ref'); const t = document.querySelectorAll('#rl-fix-r table')[1]; if(!t) return null;
      const a = typeof FX !== 'undefined' && FX.api && FX.api('exam-groups'); if(a && a.reveal) a.reveal(t);
      return [...t.querySelectorAll('tbody td')].map(c => Math.round(c.getBoundingClientRect().top)); });
    if(w2) check(w2.length === 2 && w2[0] === w2[1], 'on a wide screen the two tiles of that comparison stand side by side', w2);
    check(!errors.length, 'no page error', errors.slice(0, 3).join(' | '));
    await ctx.close();

    /* ---------- the options ---------- */
    console.log('\n=== the options: tLabel "heard in class", points, tables and spacing off ===');
    if(alt.code !== 0) check(false, 'the copy with the options changed builds', alt.out.split('\n').pop());
    else {
      const a = await L.openPage(browser, alt.page);
      await L.tab(a.page, 'guide');
      await a.page.evaluate(([sel, f]) => eval(f)(sel), [PARTS.guide, '(' + REVEAL + ')']);
      const x = await a.page.evaluate(() => { const sec = document.getElementById('rl-fix-g');
        return {tag: (sec.querySelector('.rl-t') || {}).textContent, pts: sec.querySelectorAll('.rl-s').length, cards: sec.querySelectorAll('.rl-cards, .rl-phone').length,
          space: document.documentElement.classList.contains('rl-space')}; });
      check(x.tag === '(heard in class)' && !x.pts && !x.cards && !x.space, 'tLabel names the tag; with points, tables and spacing off those parts are not drawn', x);
      check(!a.errors.length, 'no page error with the options changed', a.errors.slice(0, 3).join(' | '));
      await a.ctx.close();
    }
  } finally {
    await browser.close();
    s.rm(); off.rm(); alt.rm();
  }
  L.finish(NAME);
})().catch(e => { console.log('FAIL: ' + NAME + ': crashed: ' + (e && e.stack || e)); process.exit(1); });
