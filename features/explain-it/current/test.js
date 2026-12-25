/* explain-it: the module's own test. run_checks.sh runs it when the course switches the
 * module on (build.py --list-checks).
 *
 * The fixture is one EXPLAIN_IT entry as Medicinal-chemistry carries it (CYP3A4, its
 * guide section gobj-2: four Explain it cards and three Connect two ideas cards, every
 * answer from that section of its src/guide.js), pointed here at the first guide section
 * of the course under test.
 *
 * On the course's own data: every EXPLAIN_IT section is a section of the course's guide.
 * The build refuses an entry with a card that has no model answer.
 * On a scratch copy with the fixture, in the browser the job names, at 390 px: the block
 * sits inside its guide section, after the section's own text, with the cards and the
 * Claude part; answers are hidden until Reveal or Learn it first; Reveal shows the answer,
 * the parts to tick and Forgot / Partly / Knew, and a rating shows on the card and in the
 * block's tally; Learn it first, then Hide them and ask me again, puts the question back
 * with its line; Hide and try again clears ticks and rating; the voice prompt lists the
 * cards not rated Knew with the parts not ticked; a copy button answers with Copied. or
 * the selected-text line; every button is at least 44 px tall; Tell apart and Reference
 * get no block; nothing is written to storage while the step is used (the core's own
 * place-after-reload key, <ns>:place, aside); no page error. With exam-groups on, the
 * section's row is opened first, as a jump opens it.
 * With chrome and voice off, the Claude part is not drawn.
 *
 *     node features/explain-it/test.js   (in a course's src/, where the module is copied)
 */
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', '..', 'check_lib'));
const NAME = 'features/explain-it/test.js';
const {check} = L;
delete process.env.DRILL_PAGE;

/* Medicinal-chemistry's EXPLAIN_IT entry for CYP3A4 (src/explain_it.js, 2026-12-18) */
const FIX = {"section": "gobj-2", "title": "CYP3A4", "where": "Lecture 13 (MCMet-9_15_2026.pdf), Objective 2 of 3, \"Identify key families/isoforms & impact on DM\", slides 30-31 (also slides 14-17, 20, 26 and 32-34)", "cards": [{"kind": "explain", "q": "Why is CYP3A4 the isoform that matters most for drugs?", "ans": "Because it handles the most drugs. CYP3A4 metabolises about one third of clinical drugs (slide 30; 30% on the slide 16 pie), which makes it the largest clinically relevant isoform (slide 30). So a drug you meet has a good chance of being a 3A4 substrate, and (T) every drug is profiled for 3A4 and 2D6 at a minimum.", "pts": [["Metabolises about 1/3 of clinical drugs", "(slides 30, 16)"], ["Largest clinically relevant isoform", "(slide 30)"], ["(T) Every drug is profiled for 3A4 and 2D6", "(lecture)"]], "note": "Watch the wording: slide 30 also says 3A4 is 1/3 of liver CYP, but the slide 14 pie gives it 11%, with 2E1 the largest slice. A question showing that pie keys 2E1 as most expressed."}, {"kind": "explain", "q": "Why does CYP3A4 matter so much for a drug taken by mouth?", "ans": "Because it sits where the drug is absorbed. 3A makes up 82% of the CYP in the small intestine (slide 15), and (T) the intestine is the absorption site. So 3A4 metabolises part of an oral dose before it reaches the systemic circulation. That metabolism before the circulation is the first-pass effect, and 3A4 is largely responsible for it (slide 30).", "pts": [["3A is 82% of small-intestine CYP", "(slide 15)"], ["(T) The intestine is the absorption site, so metabolism happens before the circulation", "(lecture)"], ["Largely responsible for the first-pass effect", "(slide 30)"]]}, {"kind": "explain", "q": "A patient on a CYP3A4 drug adds an inhibitor. What happens to the drug level, and why? How would an inducer differ?", "ans": "The level rises. An inhibitor blocks 3A4, so less of the drug is metabolised, and (T) the effect is fast because the inhibitor binds the enzyme directly. An inducer does the opposite: it raises the amount of enzyme, so the drug is metabolised faster, and (T) the effect is slow because new protein must be expressed. Slide 32 lists the common ones; (T) grapefruit juice and azole antifungals such as ketoconazole are inhibitors.", "pts": [["Inhibitor: level rises, because less drug is metabolised", "(lecture)"], ["Inhibition is fast (direct binding); induction is slow (new protein)", "(lecture)"], ["Grapefruit juice and azole antifungals are inhibitors", "(slide 32)"]]}, {"kind": "explain", "q": "For CYP3A4, what changes a drug level more: genes or other drugs? How is 2D6 different?", "ans": "Other drugs. Slide 30 lists only minor genetic factors for 3A4, and (T) its polymorphisms \"do not at present seem to be of high importance right now\". What it does list as big issues is induction and inhibition (slide 30). 2D6 is the contrast: it shows minimal induction, and people fall into four genetic phenotypes, UM, EM, IM and PM (slide 26).", "pts": [["3A4: minor genetic factors", "(slide 30)"], ["3A4: induction and inhibition are the big issues", "(slide 30)"], ["2D6: minimal induction, four phenotypes UM, EM, IM, PM", "(slide 26)"]]}, {"kind": "connect", "q": "Link these two facts: 3A is 82% of the CYP in the small intestine, and grapefruit juice inhibits 3A4. What does that mean for a 3A4 drug taken by mouth?", "ans": "The drug level goes up. Normally 3A4 in the intestine metabolises part of an oral dose before it reaches the circulation, because (T) the intestine is the absorption site (slides 15, 30). Grapefruit juice inhibits 3A4 (slide 32), so less of the dose is metabolised on the way in, and (T) an inhibitor makes substrate levels rise.", "pts": [["Intestinal 3A4 normally metabolises part of an oral dose first", "(slides 15, 30)"], ["Grapefruit juice inhibits 3A4", "(slide 32)"], ["Less is metabolised, so the drug level rises", "(lecture)"]]}, {"kind": "connect", "q": "Link these two facts: tobacco smoke contains PAHs, and CYP1A2 is inducible. Why does the professor ask a patient \"Do you smoke?\"", "ans": "Because smoking can speed up the metabolism of 1A2 drugs. PAHs (polycyclic aromatic hydrocarbons) from tobacco smoke are 1A2 inducers (slide 20), and tobacco is on the common inducer list (slide 32). (T) An inducer raises the amount of enzyme, so substrates are metabolised faster. (T) That is why the professor asks \"Do you smoke?\": smoke induces CYPs, which leads to drug interactions.", "pts": [["PAHs in tobacco smoke induce 1A2", "(slides 20, 32)"], ["Induction means more enzyme, so faster metabolism", "(lecture)"], ["(T) Smoking status matters because of drug interactions", "(lecture)"]]}, {"kind": "connect", "q": "Link these two facts: omeprazole is a CYP2C19 inhibitor, and R-warfarin is a 2C19 substrate. What happens when a patient takes both?", "ans": "Warfarin builds up, and the patient can bleed. Slide 17 puts R-warfarin under 2C19, and omeprazole heads the 2C19 inhibitor column (slide 34; also on the slide 32 inhibitor list). An inhibitor blocks the enzyme, so less R-warfarin is metabolised and its level rises (T). This is the slide basis for the professor's warfarin and omeprazole bleeding case.", "pts": [["R-warfarin is a 2C19 substrate", "(slide 17)"], ["Omeprazole inhibits 2C19", "(slides 32, 34)"], ["Warfarin level rises, so bleeding risk", "(lecture)"]]}]};
const FILE = 'xi_test_data.js';

function firstSection(src){
  const g = fs.readFileSync(path.join(src, 'guide.js'), 'utf8');
  const m = /<section\b[^>]*\sid="([A-Za-z0-9_-]+)"/.exec(g);
  return m ? m[1] : null;
}
const data = (hasOwn, entry) => '/* Medicinal-chemistry\'s CYP3A4 entry, added by the explain-it test */\n' +
  (hasOwn ? `EXPLAIN_IT.splice(0, EXPLAIN_IT.length, ${JSON.stringify(entry)});` : `const EXPLAIN_IT = [${JSON.stringify(entry)}];`) + '\n';
const build = (label, hasOwn, entry, opts) => L.scratchBuild(label, {
  files: {[FILE]: data(hasOwn, entry)},
  courseLine: `COURSE.files = (COURSE.files || []).filter(f => f !== ${JSON.stringify(FILE)}).concat([${JSON.stringify(FILE)}]);` + L.featureOn(__dirname, opts || {})});

(async () => {
  console.log('\n=== the course\'s own EXPLAIN_IT ===');
  L.PAGE.need(NAME);
  const X = L.engine('({XI: typeof EXPLAIN_IT === "undefined" ? null : EXPLAIN_IT, G: typeof GUIDE_HTML === "undefined" ? "" : String(GUIDE_HTML)})');
  const hasOwn = !!X.XI;
  if(!hasOwn) L.skip('the course\'s own sections', 'course.js lists no data file that declares EXPLAIN_IT');
  else {
    const miss = X.XI.filter(e => !new RegExp(`<section\\b[^>]*\\sid="${e.section}"`).test(X.G)).map(e => e.section);
    check(!miss.length, `every one of the course's ${X.XI.length} EXPLAIN_IT sections is a section of its guide`, miss.join(', '));
  }

  const sec = firstSection(L.PAGE.SRC);
  if(!sec) L.notRun(NAME, 'the course\'s guide.js has no <section id="..."> to put the step in');
  const entry = Object.assign({}, FIX, {section: sec});

  console.log('\n=== a card with no model answer ===');
  const bad = JSON.parse(JSON.stringify(entry)); delete bad.cards[1].ans;
  const broken = build('xi-broken', hasOwn, bad);
  check(broken.code !== 0 && /card 2: ans \(the model answer\) is missing/.test(broken.out) && !fs.existsSync(broken.page), 'stops the build, naming the card', broken.out.split('\n').pop());
  broken.rm();

  console.log('\n=== used in the browser (scratch copy) ===');
  const s = build('xi', hasOwn, entry);
  if(s.code !== 0) L.notRun(NAME, 'the scratch copy with the fixture does not build: ' + s.out.split('\n').pop());
  const off = build('xi-off', hasOwn, entry, {chrome: false, voice: false});
  const {browser} = await L.launch(NAME);
  try {
    const {ctx, page, errors} = await L.openPage(browser, s.page);
    await L.tab(page, 'guide');
    await page.waitForSelector('#v-guide .xi', {state: 'attached'});
    /* with exam-groups on, the section is a closed row: open it as a jump does */
    await page.evaluate(() => { const a = typeof FX !== 'undefined' && FX.api && FX.api('exam-groups'); if(a && a.reveal) a.reveal(document.querySelector('#v-guide .xi')); });
    const where = await page.evaluate(sec => { const b = document.querySelector('#v-guide .xi'), se = b && b.closest('section');
      return {in: se && se.id, last: se && se.lastElementChild === b, cards: b.querySelectorAll('.xi-card').length,
        explain: b.querySelectorAll('.xi-card').length && [...b.querySelectorAll('.xi-top span')].filter(x => /^Question/.test(x.textContent)).length,
        connect: [...b.querySelectorAll('.xi-top span')].filter(x => /^Connect/.test(x.textContent)).length,
        claude: b.querySelectorAll('.xi-claude').length, blocks: document.querySelectorAll('#v-guide .xi').length}; }, sec);
    check(where.in === sec && where.last && where.blocks === 1, `the block sits at the end of its guide section (${sec})`, where);
    check(where.cards === 7 && where.explain === 4 && where.connect === 3, '4 Explain it cards and 3 Connect two ideas cards', where);
    check(where.claude === 2, 'the Claude in Chrome and voice parts are drawn', where);

    const vis = (k, sel) => page.evaluate(([k, sel]) => { const e = document.querySelectorAll('#v-guide .xi-card')[k].querySelector(sel); return !!e && e.offsetParent !== null; }, [k, sel]);
    check(!(await vis(0, '.xi-shown .xi-ans')) && !(await vis(0, '.xi-learn .xi-ans')), 'answers are hidden at first');
    const btn = (k, sel) => page.click(`#v-guide .xi-card[data-xi-card="${k}"] ${sel}`);
    await btn(0, '[data-xi="reveal"]');
    const shown = await page.evaluate(() => { const c = document.querySelector('#v-guide .xi-card'); return {ans: c.querySelector('.xi-shown .xi-ans').offsetParent !== null,
      text: c.querySelector('.xi-shown .xi-ans').textContent, ticks: c.querySelectorAll('[data-xi-tick]').length, rate: c.querySelectorAll('[data-xi-rate]').length}; });
    check(shown.ans && shown.text === FIX.cards[0].ans && shown.ticks === FIX.cards[0].pts.length && shown.rate === 3, 'Reveal shows the model answer, the parts to tick and Forgot / Partly / Knew', shown);

    await page.evaluate(() => { window.__writes = []; const S = Storage.prototype;
      for(const f of ['setItem', 'removeItem', 'clear']){ const o = S[f]; S[f] = function(k){ if(!(this === sessionStorage && /:place$/.test(String(k)))) window.__writes.push(f + ':' + k); return o.apply(this, arguments); }; } });
    await btn(0, '[data-xi-tick="0"]');
    await btn(0, '[data-xi-rate="Partly"]');
    const r1 = await page.evaluate(() => ({badge: document.querySelector('#v-guide .xi-card .xi-badge').textContent,
      pressed: document.querySelector('#v-guide .xi-card [data-xi-rate="Partly"]').getAttribute('aria-pressed'),
      tally: document.querySelector('#v-guide .xi-tally').textContent}));
    check(r1.badge === 'Partly' && r1.pressed === 'true' && r1.tally === 'Knew 0, Partly 1, Forgot 0 of 7 cards', 'a rating shows on the card and in the tally', r1);

    await btn(1, '[data-xi="reveal"]'); await btn(1, '[data-xi-rate="Knew"]');
    const prompt = await page.evaluate(() => document.querySelector('#v-guide [data-xi-text="voice"]').textContent);
    const c0 = FIX.cards[0], c1 = FIX.cards[1];
    check(prompt.includes(`- ${c0.q} (Partly)`) && !prompt.includes(c0.pts[0][0] + ' ' + c0.pts[0][1]) && prompt.includes(c0.pts[1][0]) && prompt.includes(c0.pts[2][0]),
      'the voice prompt lists a Partly card with only the parts not ticked', prompt.slice(0, 600));
    check(!prompt.includes(c1.q) && prompt.includes(`- ${FIX.cards[2].q} (not tried)`) && prompt.includes('Topic: ' + FIX.title) && prompt.includes(FIX.where),
      'leaves out a card rated Knew, keeps one not tried, and names the topic and its slides', prompt.slice(0, 300));

    await btn(2, '[data-xi="learn"]');
    check(await vis(2, '.xi-learn .xi-ans') && !(await vis(2, '[data-xi="reveal"]')), 'Learn it first shows the answer in place of the question\'s buttons');
    await btn(2, '[data-xi="hide"]');
    const again = await page.evaluate(() => { const c = document.querySelectorAll('#v-guide .xi-card')[2];
      return {mode: c.dataset.mode, line: c.querySelector('.xi-again').offsetParent !== null, badge: c.querySelector('.xi-badge').textContent, ans: c.querySelector('.xi-learn .xi-ans').offsetParent !== null}; });
    check(again.mode === 'ask' && again.line && !again.ans && again.badge === 'Learned once', 'Hide them and ask me again puts the question back, with its line', again);

    await btn(0, '[data-xi="again"]');
    const reset = await page.evaluate(() => { const c = document.querySelector('#v-guide .xi-card');
      return {mode: c.dataset.mode, rating: c.dataset.rating || '', ticked: c.querySelectorAll('[data-xi-tick]:checked').length, tally: document.querySelector('#v-guide .xi-tally').textContent}; });
    check(reset.mode === 'ask' && !reset.rating && !reset.ticked && reset.tally === 'Knew 1, Partly 0, Forgot 0 of 7 cards', 'Hide and try again clears the ticks and the rating', reset);

    await page.click('#v-guide [data-xi="copy-voice"]');
    await page.waitForFunction(() => document.querySelectorAll('#v-guide .xi-copied')[1].textContent.length > 0, null, {timeout: 5000}).catch(() => {});
    const said = await page.evaluate(() => [...document.querySelectorAll('#v-guide .xi-copied')].map(x => x.textContent));
    check(/^(Copied\.|Copy was blocked\. The text below is selected)/.test(said[1] || ''), 'the voice copy button says it copied, or selects the text', said);

    const small = await page.evaluate(() => [...document.querySelectorAll('#v-guide .xi button')].filter(b => b.offsetParent !== null && b.getBoundingClientRect().height < 44).map(b => b.textContent));
    check(!small.length, 'every visible button of the step is at least 44 px tall', small);
    const writes = await page.evaluate(() => window.__writes);
    check(!writes.length, 'nothing is written to storage while the step is used', writes);

    for(const v of ['tell', 'ref']){
      const has = await page.evaluate(v => !!document.querySelector(`#nav button[data-v="${v}"]`), v);
      if(!has){ L.skip(`no block on ${v}`, 'the course has no such tab'); continue; }
      await L.tab(page, v);
      check(!(await page.evaluate(v => document.querySelectorAll(`#v-${v} .xi`).length, v)), `no block on the ${v} tab`);
    }
    check(!errors.length, 'no page error', errors.slice(0, 3).join(' | '));
    await ctx.close();

    if(off.code !== 0) check(false, 'the copy with chrome and voice off builds', off.out.split('\n').pop());
    else {
      const o = await L.openPage(browser, off.page);
      await L.tab(o.page, 'guide');
      await o.page.waitForSelector('#v-guide .xi', {state: 'attached'});
      const n = await o.page.evaluate(() => ({claude: document.querySelectorAll('#v-guide .xi-claude').length, cards: document.querySelectorAll('#v-guide .xi-card').length}));
      check(n.claude === 0 && n.cards === 7, 'with chrome and voice off the Claude part is not drawn, the cards are', n);
      check(!o.errors.length, 'no page error with the Claude part off', o.errors.slice(0, 3).join(' | '));
      await o.ctx.close();
    }
  } finally {
    await browser.close();
    s.rm(); off.rm();
  }
  L.finish(NAME);
})().catch(e => { console.log('FAIL: ' + NAME + ': crashed: ' + (e && e.stack || e)); process.exit(1); });
