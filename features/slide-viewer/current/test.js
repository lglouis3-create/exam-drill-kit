/* slide-viewer: the module's own test. run_checks.sh runs it when the course switches the
 * module on (build.py --list-checks).
 *
 * Without a browser: the stylesheet writes no colour as a hex value (the core's colour
 * variables, so the theme module's dark colours apply), and the module's code names no
 * browser storage and makes no request of its own (no fetch, XMLHttpRequest or beacon).
 *
 * On the course's own data, when it has SLIDE_DECKS: how many questions' source lines name a
 * deck (none is reported as a skip, since nothing would be linked), and a deck whose picture
 * folder (deck/<deckId>/ beside the page) exists has a picture for every page it shows, and none
 * for a page in its `omit` list (a page left out is not committed beside the page).
 *
 * The build refuses: an unknown key in a deck; a deck without pages; a title for a page
 * outside its deck; a tag or an entity in a title; a SLIDE_EXPLAIN entry for a page outside
 * its deck, or with an unknown key, or for a deck that does not exist; an `omit` page outside
 * its deck; a match string found inside another deck's; SLIDE_EXPLAIN without SLIDE_DECKS.
 * Each stops the build with a sentence naming the entry, and no page is written.
 *
 * On a scratch copy of the course with a fixture (two decks, four and three slides, tiny
 * WebP pictures written beside the page, with deck B's slide 3 left out to show a missing
 * picture and deck B's slide 1 in its `omit` list, with no picture; one SLIDE_EXPLAIN entry;
 * four questions), in the browser the job names, at 390 px:
 *   - nothing is linked before an answer;
 *   - after the answer, in the option explanations, the concept box and the source line:
 *     "slide 2", "Slide 1", "slides 3–4" (one control, opening 3), "slides 1, 3 and 5" (1 and
 *     3, not 5: deck A has 4 slides) go to the source line's first deck; "Fixture Absorption I
 *     slide 2" goes to deck B; "Fixture Absorption II ... (slide 3)" stays text (another
 *     lecture's name, not deck B's match string); "Slides 0 and 99" and "subslide 3" stay
 *     text; exactly these controls and no others; each control is a span with role=button,
 *     tabindex=0 and a title naming the deck and slide, a later list item named "slide N";
 *   - a second pass of the hook over the same answer adds no control and no second card;
 *   - "slide N" inside a figure, a button, code, or a part that sits inside a button or a
 *     label stays text;
 *   - an option's own label naming a deck does not claim the number in its explanation;
 *   - one card under the source line with the picture of the first slide the source line
 *     links, "Slide 2" and its title, its accessible name starting with those words;
 *   - the card opens the viewer: role=dialog, aria-modal, focus inside it, the deck label,
 *     "Slide 2 of 4" and the title, the picture loaded, lazy, with alt "<deck label>, slide
 *     2: <title>", "Open full size" in a new tab, "What this slide teaches: <title>" with its
 *     lines, "In class: ..." and "Source: ..."; Next and Previous step through the deck and
 *     are off at its ends; the arrow keys page; a range opens at its first slide with its
 *     "Cited: slides 3–4." line; Escape closes it and focus returns to the card; Enter and
 *     Space on a slide link open it, Close closes it and focus returns to the link, and a tap
 *     on the dimmed page around it closes it;
 *   - a missing picture: the card shows its text alone, the viewer says the picture did not
 *     load and offers Try again;
 *   - a page in `omit`: the card has no picture and asks for none, the viewer says "Slide 1 is
 *     not shown here." with no visible "Open full size" and no address on it, and Previous
 *     and Next go through it; no request for its picture;
 *   - a question whose source line names no deck: nothing linked, no card;
 *   - a preview build (build.py --preview) reads the pictures from ../deck/;
 *   - nothing scrolls sideways at 390 px (the page with the card, the open viewer);
 *   - the viewer's colours are the core's --paper and --text, in light and in dark;
 *   - while the links, the card and the viewer are used, nothing is written to
 *     localStorage or sessionStorage (the core's own place-after-reload key, <ns>:place,
 *     aside), no IndexedDB database is opened, and the only requests are slide pictures;
 *   - the parser: a later number followed by a unit ("slides 3, 9 days") is not linked, a
 *     clock time is not a slide, "slides 2–3 and 4" is two controls; a number after
 *     "Fixture Absorption II", "Lecture 12", "Other.pdf" or "Fixture Lecture 70" is not linked;
 *     a deck's own file name beside its match string keeps the number on that deck;
 *   - no page error.
 * With the module on and no SLIDE_DECKS, the same question's explanations, concept box and
 * source line are as the copy with the module off draws them, with no control, card or viewer.
 *
 *     node features/slide-viewer/test.js   (in a course's src/, where the module is copied)
 */
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', '..', 'check_lib'));
const NAME = 'features/slide-viewer/test.js';
const {check} = L;
delete process.env.DRILL_PAGE;

/* the fixture: two decks, one explanation, three questions (test data, not a course's) */
const DECKS = {"svA": {"label": "Fixture deck A: Drug metabolism", "pages": 4, "match": ["SVDeckA.pdf", "Fixture Lecture 7"], "titles": {"1": "CYP families", "2": "CYP3A4 substrates", "3": "Inhibitors and inducers", "4": "Phase II"}}, "svB": {"label": "Fixture deck B: Absorption", "pages": 3, "match": ["SVDeckB.pdf", "Fixture Absorption I"], "titles": {"2": "Passive diffusion", "3": "Carrier transport"}, "omit": [1]}};
const EXPLAIN = {"svA/2": {"title": "CYP3A4 substrates", "lines": ["CYP3A4 metabolises about one third of clinical drugs.", "It is the main CYP of the small intestine."], "said": "Every drug is profiled for 3A4 and 2D6 at a minimum.", "cite": "Fixture Lecture 7 (SVDeckA.pdf), slide 2; lecture"}};
const QS = [
  {id: 'sv-q1', stem: 'Which isoform metabolises about one third of clinical drugs?', options: [
    {t: 'CYP3A4', correct: true, why: 'It handles the most drugs (slide 2), and slides 3–4 list its inhibitors and inducers.'},
    {t: 'CYP2D6', correct: false, why: 'CYP2D6 shows minimal induction (Slide 1); compare slides 1, 3 and 5.'},
    {t: 'Passive diffusion', correct: false, why: 'Passive diffusion is absorption, not metabolism: Fixture Absorption I slide 2.'},
    {t: 'UGT conjugation', correct: false, why: 'UGT conjugation is phase II (slide 4), and Fixture Absorption II is another lecture (slide 3).'}],
   teach: 'CYP3A4 is the largest clinically relevant isoform (slide 2). Slides 0 and 99 are outside the deck, and so is subslide 3.',
   cite: 'Fixture Lecture 7 (SVDeckA.pdf), slide 2; Fixture Absorption I (SVDeckB.pdf) slide 3'},
  {id: 'sv-q2', stem: 'Which deck is named in this source line?', options: [
    {t: 'None of the fixture decks', correct: true, why: 'The source line names another lecture, so slide 2 here is not linked.'},
    {t: 'Deck A', correct: false, why: 'Deck A is not named (slide 3).'}],
   teach: 'A bare slide 1 with no deck named stays text.', cite: 'Some other lecture (Other.pdf) slide 2'},
  {id: 'sv-q3', stem: 'Which transport needs a carrier?', options: [
    {t: 'Carrier transport', correct: true, why: 'It is on slide 3; slides 1–3 cover absorption.'},
    {t: 'Passive diffusion', correct: false, why: 'Passive diffusion needs no carrier (slide 2).'},
    {t: 'Fixture Lecture 7', correct: false, why: 'Not absorption (slide 2).'}],
   teach: 'Carriers can be saturated (slide 3).', cite: 'Fixture Absorption I (SVDeckB.pdf) slide 3'},
  {id: 'sv-q4', stem: 'Which slide of deck B is not shown?', options: [
    {t: 'The first', correct: true, why: 'Slide 1 is left out of the fixture.'},
    {t: 'The second', correct: false, why: 'Slide 2 is shown.'}],
   cite: 'Fixture Absorption I (SVDeckB.pdf) slide 1'}
];
/* tiny WebP pictures, 64 x 48, one colour each (written with Pillow) */
const WEBP = [
  'UklGRpoAAABXRUJQVlA4II4AAACwBACdASpAADAAPrVWo02nJKMiJWmY4BaJQBpT8A2f4BSWHF+3WLQOeWtp0GaAAP5t7fzhcM4Po+SLqjvzYKu0JoUyV3Jn/xjNetftfqkkV63FZuUJ9EQvy9bhFUDYjTTdr6LlvUT41x10mTYv9YTp0qf2Oz1M3BPBN98l59bkQbZuMY8jTPj2BEcOrwAA',
  'UklGRpwAAABXRUJQVlA4IJAAAADQBACdASpAADAAPrVYo04nJSMiJWjQ4BaJYwDNs/EMAAJuw4v27N6ZpfLM+dLugAD+be384XDOD6Pki6o7/V36GRftfqkYDyka5njmtBV8/obV9xuDx3r0WupE2gkaHo5DgbedHMaG3ZVhhjPDIp3B3i6LEkoms8rhPK+PGxAM7aaZC3kGhv4ZBF6nJACyAAA=',
  'UklGRpAAAABXRUJQVlA4IIQAAACQBACdASpAADAAPrVapE2nJaOiKBqoAOAWiUAaNzfwCIdLjHtWGbrmrJtpQUAA/R9vtv5pru4321UZXNk/CLD5zhEiM37llpnxut2fKgQ4xoP5VaMhq3e19FqoElthhjO2lKBkmC5rZ/fumzrDieQET2pkinr8buxBPm6aug+YwIAAAAA=',
  'UklGRowAAABXRUJQVlA4IIAAAADQBACdASpAADAAPrVWpU0nJKOiKAgA4BaJZQDNXQA5/8AkNBUHqTVmDdrrgOwwYADs9KPe+wbDe6w40iaw+Kw+pcmU6nkhcDe2Ju0SCGLAfeCR+yz2uch2vpG7RH/iXXUw3udDRQSvSywTtKmNSpRDkWXujyO9EqhAwQZ+AAAAAA=='];
const DFILE = 'sv_test_data.js', QFILE = 'q96_slide_viewer_test.js';

const dataFile = (decks, explain) => '/* slide-viewer test fixture */\n' +
  (decks === undefined ? '' : `const SLIDE_DECKS = ${JSON.stringify(decks)};\n`) +
  (explain === undefined ? '' : `const SLIDE_EXPLAIN = ${JSON.stringify(explain)};\n`);
const qFile = () => '/* slide-viewer test questions */\n' + QS.map(q => `QUESTIONS.push(Object.assign({prof:COURSE.professors[0], tier:'new', topic:TOPICS[0].id,
  sub:TOPICS[0].subs[0].id, skill:COURSE.skills[0].id, source:'slide', tags:[]}, ${JSON.stringify(Object.assign({}, q, {concept: q.id}))}));`).join('\n') + '\n';
function pictures(src){
  const repo = path.dirname(src);
  [['svA', [1, 2, 3, 4]], ['svB', [2]]].forEach(([id, pages]) => {
    fs.mkdirSync(path.join(repo, 'deck', id), {recursive: true});
    pages.forEach((p, i) => fs.writeFileSync(path.join(repo, 'deck', id, String(p).padStart(2, '0') + '.webp'), Buffer.from(WEBP[i % WEBP.length], 'base64')));
  });
}
/* the course's own files that declare SLIDE_DECKS or SLIDE_EXPLAIN: left out of every scratch copy, so
   the copy has the fixture's data or none */
const OWN = fs.readdirSync(L.PAGE.SRC).filter(f => /\.js$/.test(f) && f !== DFILE && f !== QFILE &&
  /\b(?:const|let|var)\s+SLIDE_(?:DECKS|EXPLAIN)\b/.test(fs.readFileSync(path.join(L.PAGE.SRC, f), 'utf8')));
const build = (label, o) => {
  o = o || {};
  const files = {[QFILE]: qFile()};
  let line = `COURSE.files = (COURSE.files || ['atlas.js', 'diagrams.js', 'q1_topics.js']).filter(f => !${JSON.stringify(OWN.concat([DFILE]))}.includes(f));`;
  if(o.data !== null){
    files[DFILE] = o.data === undefined ? dataFile(DECKS, EXPLAIN) : o.data;
    line += `COURSE.files = COURSE.files.concat([${JSON.stringify(DFILE)}]);`;
  }
  line += o.off ? 'if(COURSE.features){ delete COURSE.features["slide-viewer"]; }' : L.featureOn(__dirname, {});
  return L.scratchBuild(label, {files, courseLine: line, edit: o.pics === false ? undefined : pictures});
};

/* ---------- without a browser ---------- */
console.log('\n=== the stylesheet and the code ===');
const css = fs.readFileSync(path.join(__dirname, 'slide-viewer.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const hex = css.match(/#[0-9a-fA-F]{3,8}\b|(?:^|[\s:,(])(?:white|black)(?![-\w])/g) || [];
check(!hex.length, 'slide-viewer.css writes no colour as a hex value or a colour name (the core\'s colour variables)', hex.slice(0, 5));
const js = fs.readFileSync(path.join(__dirname, 'slide-viewer.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const stores = js.match(/\b(?:localStorage|sessionStorage|indexedDB|cookie|caches|store\.set|SS\.set)\b/g) || [];
check(!stores.length, 'the module\'s code names no browser storage', stores);
const nets = js.match(/\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource)\b/g) || [];
check(!nets.length, 'the module\'s code makes no request of its own (only the pictures it puts on the page)', nets);

(async () => {
  console.log('\n=== the course\'s own SLIDE_DECKS ===');
  L.PAGE.need(NAME);
  const X = L.engine('({D: typeof SLIDE_DECKS === "undefined" ? null : SLIDE_DECKS, QS: QUESTIONS})');
  if(!X.D) L.skip('the course\'s own decks', 'course.js lists no data file that declares SLIDE_DECKS');
  else {
    const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pats = Object.values(X.D).map(d => new RegExp('(?:^|[^A-Za-z0-9])(?:' + (d.match || []).map(rx).join('|') + ')(?![A-Za-z0-9])', 'i'));
    const named = X.QS.filter(q => pats.some(p => p.test(String(q.cite || '')))).length;
    // none at all: the deck match strings do not meet the course's source lines, and nothing is linked (in the kit's CI
    // course too, whose fixture decks name no deck of the template, on purpose: ci/oncourse.js)
    if(named) check(true, `the source lines of ${named} of the course's ${X.QS.length} questions name one of its ${Object.keys(X.D).length} decks`);
    else L.skip('questions whose source line names a deck', `none of the course's ${X.QS.length} source lines names one of its ${Object.keys(X.D).length} decks, so nothing is linked: compare each deck's match strings with the cites`);
    for(const [id, d] of Object.entries(X.D)){
      const dir = path.join(L.PAGE.ROOT, 'deck', id);
      if(!fs.existsSync(dir)){ L.skip(`deck ${id}'s pictures`, `no folder deck/${id}/ beside the page`); continue; }
      const omit = new Set(Array.isArray(d.omit) ? d.omit : []), miss = [], extra = [];
      for(let p = 1; p <= d.pages; p++){
        const has = fs.existsSync(path.join(dir, String(p).padStart(2, '0') + '.webp'));
        if(omit.has(p)){ if(has) extra.push(p); } else if(!has) miss.push(p);
      }
      check(!miss.length, `deck ${id} has a picture for each of its ${d.pages - omit.size} pages shown` + (omit.size ? ` (${omit.size} in omit)` : ''), 'missing: ' + miss.join(', '));
      if(omit.size) check(!extra.length, `deck ${id} has no picture for the ${omit.size === 1 ? 'page' : omit.size + ' pages'} in its omit list (a page left out is not committed beside the page)`, 'present: ' + extra.join(', '));
    }
  }

  console.log('\n=== data the build refuses ===');
  const D2 = () => JSON.parse(JSON.stringify(DECKS)), E2 = () => JSON.parse(JSON.stringify(EXPLAIN));
  const refusals = [
    ['an unknown key in a deck', () => { const d = D2(); d.svA.colour = 'blue'; return dataFile(d, EXPLAIN); }, /SLIDE_DECKS "svA": unknown key "colour"/],
    ['a deck without pages', () => { const d = D2(); delete d.svB.pages; return dataFile(d, EXPLAIN); }, /SLIDE_DECKS "svB": pages must be a whole number/],
    ['a title for a page outside its deck', () => { const d = D2(); d.svA.titles['9'] = 'Not here'; return dataFile(d, EXPLAIN); }, /titles "9" is not a page of the deck/],
    ['an omitted page outside its deck', () => { const d = D2(); d.svA.omit = [9]; return dataFile(d, EXPLAIN); }, /omit must list page numbers of the deck/],
    ['a tag in a title', () => { const d = D2(); d.svA.titles['1'] = 'CYP <b>families</b>'; return dataFile(d, EXPLAIN); }, /plain text only/],
    ['an explanation for a page outside its deck', () => { const e = E2(); e['svB/7'] = e['svA/2']; return dataFile(DECKS, e); }, /SLIDE_EXPLAIN "svB\/7": page 7 is outside the deck/],
    ['an unknown key in an explanation', () => { const e = E2(); e['svA/2'].note = 'x'; return dataFile(DECKS, e); }, /SLIDE_EXPLAIN "svA\/2": unknown key "note"/],
    ['an explanation for a deck that does not exist', () => { const e = E2(); e['svZ/1'] = e['svA/2']; return dataFile(DECKS, e); }, /no deck "svZ" in SLIDE_DECKS/],
    ['an entity in an explanation line', () => { const e = E2(); e['svA/2'].lines.push('One third &mdash; of drugs'); return dataFile(DECKS, e); }, /plain text only/],
    ['a match string found inside another deck\'s', () => { const d = D2(); d.svA.match.push('Absorption'); return dataFile(d, EXPLAIN); }, /match "Absorption" is found inside match "Fixture Absorption I" of deck "svB"/],
    ['SLIDE_EXPLAIN without SLIDE_DECKS', () => dataFile(undefined, EXPLAIN), /SLIDE_EXPLAIN is given but SLIDE_DECKS is not/]];
  for(const [what, make, re] of refusals){
    const b = build('sv-bad', {data: make(), pics: false});
    check(b.code !== 0 && re.test(b.out) && !fs.existsSync(b.page), `${what} stops the build, naming it`, b.out.split('\n').pop());
    b.rm();
  }

  console.log('\n=== used in the browser (scratch copy) ===');
  const s = build('sv');
  if(s.code !== 0) L.notRun(NAME, 'the scratch copy with the fixture does not build: ' + s.out.split('\n').pop());
  const none = build('sv-nodata', {data: null, pics: false}), off = build('sv-off', {data: null, off: true, pics: false});
  const {browser} = await L.launch(NAME);
  try {
    const {ctx, page, errors} = await L.openPage(browser, s.page);
    await L.quizOn(page, 'sv-q1');
    check(!(await page.evaluate(() => document.querySelectorAll('#v-quiz .sv-link, #v-quiz .sv-card').length)), 'nothing is linked before the question is answered');
    /* from the answer on: what is written to storage, what is opened, what is asked of the network */
    await page.evaluate(() => {
      window.__writes = []; const S = Storage.prototype;
      for(const f of ['setItem', 'removeItem', 'clear']){ const o = S[f]; S[f] = function(k){ window.__writes.push(f + ':' + k); return o.apply(this, arguments); }; }
      if(window.indexedDB){ const o = indexedDB.open.bind(indexedDB); indexedDB.open = function(n){ window.__writes.push('indexedDB.open:' + n); return o.apply(null, arguments); }; }
    });
    await page.click('#v-quiz .opt');
    await page.waitForSelector('#v-quiz .cite', {state: 'attached'});
    // the answer itself is the engine's to record (its save waits 150 ms); what the module does is watched from here
    await page.waitForTimeout(600);
    await page.evaluate(() => { window.__writes = []; });
    const reqs = [];
    page.on('request', r => { if(!/^data:/.test(r.url())) reqs.push(r.url()); });

    const links = await page.evaluate(() => [...document.querySelectorAll('#v-quiz .sv-link')].map(l => {
      const w = l.closest('.wtxt');
      return {part: w ? 'opt:' + w.querySelector('b').textContent.replace(/^[A-Z]\.\s*/, '') : l.closest('.teach') ? 'teach' : l.closest('.cite') ? 'cite' : '?',
        t: l.textContent, at: l.dataset.svDeck + '/' + l.dataset.svPage, to: l.dataset.svTo || '', role: l.getAttribute('role'), tab: l.getAttribute('tabindex'), title: l.title, tag: l.tagName,
        aria: l.getAttribute('aria-label')};
    }));
    const key = l => `${l.part} | ${l.t} | ${l.at}`;
    const got = links.map(key);
    const want = ['opt:CYP3A4 | slide 2 | svA/2', 'opt:CYP3A4 | slides 3–4 | svA/3', 'opt:CYP2D6 | Slide 1 | svA/1', 'opt:CYP2D6 | slides 1 | svA/1', 'opt:CYP2D6 | 3 | svA/3',
      'opt:Passive diffusion | slide 2 | svB/2', 'opt:UGT conjugation | slide 4 | svA/4', 'teach | slide 2 | svA/2',
      'cite | slide 2 | svA/2', 'cite | slide 3 | svB/3'];
    const missing = want.filter(w => !got.includes(w)), extra = got.filter(g => !want.includes(g));
    check(!missing.length && !extra.length && got.length === want.length, `exactly the ${want.length} slide citations are controls, each opening the right deck and slide`, {missing, extra, got});
    check(!got.some(g => /^opt:UGT conjugation \| slide 3/.test(g)), '"slide 3" right after "Fixture Absorption II" (another lecture, no deck) stays text', got.filter(g => /UGT/.test(g)));
    const later = links.find(l => l.t === '3'), lead = links.find(l => l.t === 'slides 1');
    check(!!later && later.aria === 'slide 3' && !!lead && lead.aria === null, 'a later list item ("3") is named "slide 3"; the first, which shows its slide word, keeps its own text as its name', {later, lead});
    check(!links.some(l => /^(?:5|0|99|slides 0|subslide 3|slides 99)$/.test(l.t) || /subslide/.test(l.t)), 'a number outside its deck (5, 0, 99) and "subslide 3" stay text', got);
    check(links.filter(l => l.part === 'cite').length === 2, 'the source line has its two controls, one per deck', got.filter(x => /^cite/.test(x)));
    const range = links.find(l => l.t === 'slides 3–4');
    check(!!range && range.to === '4', 'a range is one control that opens its first slide and knows its last', range);
    check(links.length && links.every(l => l.tag === 'SPAN' && l.role === 'button' && l.tab === '0' && /^Open Fixture deck [AB]: .+, slide \d/.test(l.title)),
      'each control is a span with role=button, tabindex=0 and a title naming the deck and the slide', links.find(l => !(l.tag === 'SPAN' && l.role === 'button' && l.tab === '0')));
    const pB = links.find(l => l.at === 'svB/2');
    check(!!pB && pB.title === 'Open Fixture deck B: Absorption, slide 2: Passive diffusion', 'a number right after a deck\'s match string goes to that deck, with its title', pB);

    const card = await page.evaluate(() => { const c = document.querySelectorAll('#v-quiz .sv-card'), cite = document.querySelector('#v-quiz .cite');
      return {n: c.length, after: !!c[0] && cite.nextElementSibling === c[0], tag: c[0] && c[0].tagName, src: c[0] && c[0].querySelector('img').getAttribute('src'),
        lazy: c[0] && c[0].querySelector('img').getAttribute('loading'), text: c[0] && c[0].textContent.replace(/\s+/g, ' ').trim(), label: c[0] && c[0].getAttribute('aria-label')}; });
    check(card.n === 1 && card.after && card.tag === 'BUTTON', 'one card, a button, right under the source line', card);
    check(card.src === 'deck/svA/02.webp' && card.lazy === 'lazy' && card.text === 'Slide 2 CYP3A4 substrates', 'the card shows the first slide the source line links: its picture (lazy), "Slide 2" and its title', card);
    check(!!card.label && card.label.startsWith(card.text) && card.label.includes(DECKS.svA.label), 'the card\'s accessible name starts with the words it shows and names the deck', card);

    /* a second pass of the hook over the same answer (any change in the pane runs it) */
    const counts = () => page.evaluate(() => ({links: document.querySelectorAll('#v-quiz .sv-link').length, cards: document.querySelectorAll('#v-quiz .sv-card').length}));
    const c0 = await counts();
    await page.evaluate(() => { const p = document.createElement('span'); p.id = 'sv-poke'; document.getElementById('v-quiz').appendChild(p); });
    await page.waitForTimeout(150);
    await page.evaluate(() => document.getElementById('sv-poke').remove());
    await page.waitForTimeout(150);
    const c1 = await counts();
    check(c0.links === want.length && c1.links === c0.links && c1.cards === 1, 'a second pass over the same answer adds no control and no second card', {before: c0, after: c1});

    /* text inside a figure, a button, code, or a part that sits inside a button or a label */
    await page.evaluate(() => {
      const b = document.createElement('div'); b.id = 'sv-skipblock';
      b.innerHTML = '<div class="teach"><figure>see slide 2</figure><button type="button">slide 3</button><code>slide 4</code><span class="ok">slide 1</span></div>' +
        '<button type="button"><span class="stepwhy">slide 2</span></button><label><span class="stepwhy">slide 3</span></label>' +
        '<div class="cite">Fixture Lecture 7 (SVDeckA.pdf) slide 2</div>';
      document.getElementById('v-quiz').appendChild(b);
    });
    await page.waitForFunction(() => !!document.querySelector('#sv-skipblock .sv-card'), null, {timeout: 3000}).catch(() => {});
    const sk = await page.evaluate(() => { const b = document.getElementById('sv-skipblock');
      const r = {links: [...b.querySelectorAll('.sv-link')].map(l => (l.closest('.cite') ? 'cite:' : l.closest('.ok') ? 'span:' : '?:') + l.textContent), cards: b.querySelectorAll('.sv-card').length};
      b.remove(); return r; });
    check(JSON.stringify(sk.links) === '["span:slide 1","cite:slide 2"]' && sk.cards === 1,
      '"slide N" inside a figure, a button, code, or a part inside a button or a label stays text; beside them it is linked', sk);

    console.log('\n=== the viewer ===');
    await page.locator('#v-quiz .sv-card').scrollIntoViewIfNeeded();
    await page.click('#v-quiz .sv-card');
    await page.waitForSelector('dialog.sv-dlg[open]');
    await page.waitForFunction(() => { const i = document.querySelector('dialog.sv-dlg .sv-img'); return i && i.complete && i.naturalWidth > 0; }, null, {timeout: 10000}).catch(() => {});
    const v = await page.evaluate(() => { const d = document.querySelector('dialog.sv-dlg'), q = s => d.querySelector(s), img = q('.sv-img'), full = q('.sv-full'), ex = q('.sv-ex');
      return {role: d.getAttribute('role'), modal: d.getAttribute('aria-modal'), labelled: (document.getElementById(d.getAttribute('aria-labelledby')) || {}).textContent,
        focusIn: d.contains(document.activeElement), deck: q('.sv-deck').textContent, pos: q('.sv-pos').textContent,
        alt: img.alt, lazy: img.getAttribute('loading'), loaded: img.complete && img.naturalWidth > 0, src: img.getAttribute('src'),
        full: full.getAttribute('href'), fullText: full.textContent, target: full.target, rel: full.rel,
        exHidden: ex.hidden, exH: ex.querySelector('h3') && ex.querySelector('h3').textContent, li: [...ex.querySelectorAll('li')].map(x => x.textContent),
        said: ex.querySelector('.sv-ex-s') && ex.querySelector('.sv-ex-s').textContent, src2: ex.querySelector('.sv-ex-c') && ex.querySelector('.sv-ex-c').textContent,
        prev: q('[data-sv=prev]').disabled, next: q('[data-sv=next]').disabled, close: q('[data-sv=close]').textContent}; });
    check(v.role === 'dialog' && v.modal === 'true' && v.labelled === DECKS.svA.label && v.focusIn, 'the viewer is a modal dialog named by its deck, with focus moved into it', v);
    check(v.deck === DECKS.svA.label && v.pos === 'Slide 2 of 4: CYP3A4 substrates', 'it shows the deck label and "Slide 2 of 4" with the title', v);
    check(v.loaded && v.src === 'deck/svA/02.webp' && v.lazy === 'lazy' && v.alt === 'Fixture deck A: Drug metabolism, slide 2: CYP3A4 substrates',
      'the picture is loaded (lazy), with alt naming the deck, the slide and its title', v);
    check(v.full === 'deck/svA/02.webp' && /^Open full size/.test(v.fullText) && v.target === '_blank' && /noopener/.test(v.rel), '"Open full size" opens the picture in a new tab', v);
    check(!v.exHidden && v.exH === 'What this slide teaches: CYP3A4 substrates' && v.li.length === 2 && v.li[0] === EXPLAIN['svA/2'].lines[0] &&
      v.said === 'In class: ' + EXPLAIN['svA/2'].said && v.src2 === 'Source: ' + EXPLAIN['svA/2'].cite, '"What this slide teaches", its lines, "In class" and "Source" from SLIDE_EXPLAIN', v);
    check(!v.prev && !v.next && v.close === 'Close', 'Previous, Next and Close are there, on slide 2 of 4 both steps are on', v);

    /* the dialog's close event comes in a task of its own: wait for it before reading where focus is */
    const closed = () => page.waitForFunction(() => { const d = document.querySelector('dialog.sv-dlg'); return d && !d.open && document.activeElement !== document.body; }, null, {timeout: 3000}).catch(() => {});
    const wide = async label => { const w = await page.evaluate(() => { const d = document.querySelector('dialog.sv-dlg');
      return {doc: document.documentElement.scrollWidth, vw: window.innerWidth, dlg: d.open ? d.scrollWidth - d.clientWidth : 0, right: d.open ? Math.round(d.getBoundingClientRect().right) : 0}; });
      check(w.doc <= w.vw && w.dlg <= 0 && w.right <= w.vw, `nothing scrolls sideways at ${w.vw} px (${label})`, w); };
    await wide('the viewer open');

    const pos = () => page.evaluate(() => { const d = document.querySelector('dialog.sv-dlg');
      return {pos: d.querySelector('.sv-pos').textContent, src: d.querySelector('.sv-img').getAttribute('src'), prev: d.querySelector('[data-sv=prev]').disabled,
        next: d.querySelector('[data-sv=next]').disabled, ex: d.querySelector('.sv-ex').hidden, note: d.querySelector('.sv-note').hidden ? '' : d.querySelector('.sv-note').textContent,
        focusIn: d.contains(document.activeElement)}; });
    await page.click('dialog.sv-dlg [data-sv=next]');
    let p = await pos();
    check(p.pos === 'Slide 3 of 4: Inhibitors and inducers' && p.src === 'deck/svA/03.webp' && p.ex, 'Next shows slide 3, without an explanation it has none of', p);
    await page.click('dialog.sv-dlg [data-sv=next]');
    p = await pos();
    check(p.pos === 'Slide 4 of 4: Phase II' && p.next && !p.prev && p.focusIn, 'at the last slide Next is off, Previous on, and focus stays in the viewer', p);
    await page.keyboard.press('ArrowLeft');
    p = await pos();
    check(p.pos === 'Slide 3 of 4: Inhibitors and inducers', 'the left arrow key goes back a slide', p);
    for(let i = 0; i < 3; i++) await page.click('dialog.sv-dlg [data-sv=prev]', {timeout: 2000}).catch(() => {});
    p = await pos();
    check(p.pos === 'Slide 1 of 4: CYP families' && p.prev && !p.next && p.focusIn, 'at the first slide Previous is off, Next on, and focus stays in the viewer', p);
    await page.keyboard.press('Escape');
    await closed();
    const back = await page.evaluate(() => ({open: document.querySelector('dialog.sv-dlg').open, card: document.activeElement && document.activeElement.classList.contains('sv-card'),
      src: document.querySelector('dialog.sv-dlg .sv-img').getAttribute('src')}));
    check(!back.open && back.card, 'Escape closes the viewer and focus returns to the card that opened it', back);

    /* the keyboard on a slide link */
    const focusLink = at => page.evaluate(at => { const l = [...document.querySelectorAll('#v-quiz .sv-link')].find(x => x.dataset.svDeck + '/' + x.dataset.svPage === at && !x.closest('.cite'));
      l.scrollIntoView({block: 'center'}); l.focus(); return document.activeElement === l; }, at);
    check(await focusLink('svB/2'), 'a slide link takes focus');
    await page.keyboard.press('Enter');
    await page.waitForSelector('dialog.sv-dlg[open]');
    p = await pos();
    const lbl = await page.evaluate(() => document.querySelector('dialog.sv-dlg .sv-deck').textContent);
    check(lbl === DECKS.svB.label && p.pos === 'Slide 2 of 3: Passive diffusion' && p.ex, 'Enter on the link opens deck B at slide 2', {lbl, p});
    await page.keyboard.press('Escape');
    await closed();
    const kb = await page.evaluate(() => ({open: document.querySelector('dialog.sv-dlg').open, at: document.activeElement && document.activeElement.classList.contains('sv-link') ? document.activeElement.dataset.svDeck + '/' + document.activeElement.dataset.svPage : ''}));
    check(!kb.open && kb.at === 'svB/2', 'Escape returns focus to that link', kb);

    await page.evaluate(() => { const l = [...document.querySelectorAll('#v-quiz .sv-link')].find(x => x.textContent === 'slides 3–4'); l.scrollIntoView({block: 'center'}); l.focus(); });
    await page.keyboard.press(' ');
    await page.waitForSelector('dialog.sv-dlg[open]');
    p = await pos();
    check(p.pos === 'Slide 3 of 4: Inhibitors and inducers' && p.note === 'Cited: slides 3–4.', 'Space on a range opens its first slide, with the "Cited: slides 3–4." line', p);
    await page.click('dialog.sv-dlg [data-sv=next]');
    p = await pos();
    check(p.note === 'Cited: slides 3–4.', 'the line stays while the slide is inside the range', p);
    await page.click('dialog.sv-dlg [data-sv=prev]'); await page.click('dialog.sv-dlg [data-sv=prev]');
    p = await pos();
    check(p.note === '', 'and goes on a slide outside it', p);
    await page.click('dialog.sv-dlg [data-sv=close]');
    await closed();
    const cl = await page.evaluate(() => ({open: document.querySelector('dialog.sv-dlg').open, t: document.activeElement && document.activeElement.textContent}));
    check(!cl.open && cl.t === 'slides 3–4', 'Close closes the viewer and focus returns to the link', cl);
    await page.click('#v-quiz .sv-card');
    await page.waitForSelector('dialog.sv-dlg[open]');
    const box = await page.evaluate(() => { const r = document.querySelector('dialog.sv-dlg').getBoundingClientRect(); return {left: r.left, top: r.top, bottom: r.bottom, h: window.innerHeight}; });
    await page.mouse.click(Math.max(1, Math.floor(box.left / 2)), Math.floor(box.h / 2));
    await closed();
    const bd = await page.evaluate(() => ({open: document.querySelector('dialog.sv-dlg').open, card: !!(document.activeElement && document.activeElement.classList.contains('sv-card'))}));
    check(!bd.open && bd.card && box.left >= 2, 'a tap on the dimmed page around the viewer closes it, and focus returns to the card', Object.assign(bd, box));

    /* colours */
    for(const scheme of ['light', 'dark']){
      await page.emulateMedia({colorScheme: scheme});
      await page.click('#v-quiz .sv-card');
      await page.waitForSelector('dialog.sv-dlg[open]');
      const c = await page.evaluate(() => { const d = document.querySelector('dialog.sv-dlg'), probe = (prop, v) => { const e = document.createElement('div'); e.style[prop] = `var(${v})`; d.appendChild(e);
        const x = getComputedStyle(e)[prop === 'background' ? 'backgroundColor' : 'color']; e.remove(); return x; };
        const cs = getComputedStyle(d);
        return {bg: cs.backgroundColor, paper: probe('background', '--paper'), fg: cs.color, text: probe('color', '--text'),
          ex: getComputedStyle(d.querySelector('.sv-ex')).backgroundColor, surface: probe('background', '--surface')}; });
      check(c.bg === c.paper && c.fg === c.text && c.ex === c.surface, `${scheme}: the viewer is drawn in the core's --paper, --text and --surface`, c);
      await page.keyboard.press('Escape');
      await closed();
    }
    await page.emulateMedia({colorScheme: 'light'});

    /* the parser, through the module's api */
    const api = await page.evaluate(() => { const a = FX.api('slide-viewer'); return {decks: a.decks,
      unit: a.scan('slides 3, 9 days', '', 'svA').map(l => l.page), clock: a.scan('slide 12:30', '', 'svA').length, two: a.scan('slides 2–3 and 4', '', 'svA').map(l => [l.page, l.to]),
      ii: a.decksIn('Fixture Absorption II (Other.pdf) slide 2'), both: a.decksIn('Fixture Absorption I and Fixture Lecture 7'),
      near: ['Fixture Absorption II, slide 2', 'see Lecture 12, slide 2', 'Other.pdf slide 2', 'Fixture Lecture 70 says slide 2'].map(t => a.scan(t, '', 'svA').length),
      own: ['Fixture Absorption I (SVDeckB.pdf) slide 2', 'Fixture Absorption I (Copy-2026.pdf), slide 2', 'Copy-2026.pdf (Fixture Absorption I), slide 2'].map(t => a.scan(t, '', 'svA').map(l => l.deck + '/' + l.page).join()),
      far: a.scan('Other.pdf. Then slide 2', '', 'svA').map(l => l.deck + '/' + l.page).join()}; });
    check(JSON.stringify(api.unit) === '[3]' && api.clock === 0 && JSON.stringify(api.two) === '[[2,3],[4,0]]',
      'the parser: a later number followed by a unit is not a slide, nor a clock time; "slides 2–3 and 4" is two controls', api);
    check(JSON.stringify(api.decks) === '["svA","svB"]' && !api.ii.length && JSON.stringify(api.both) === '["svB","svA"]',
      'a match string is not found inside a longer one ("Fixture Absorption II"); decks come in the order the line names them', api);
    check(JSON.stringify(api.near) === '[0,0,0,0]', 'a number right after another lecture\'s name ("Fixture Absorption II", "Lecture 12", "Other.pdf", "Fixture Lecture 70") stays text', api.near);
    check(JSON.stringify(api.own) === '["svB/2","svB/2","svB/2"]' && api.far === 'svA/2',
      'a file name written beside a deck\'s match string is that deck\'s; another lecture\'s name before a sentence end does not claim the number', {own: api.own, far: api.far});

    await wide('the page with the card');
    const writes = await page.evaluate(() => window.__writes.filter(w => !/^setItem:.*:place$|^removeItem:.*:place$/.test(w)));
    check(!writes.length, 'nothing is written to storage and no database is opened while the links, the card and the viewer are used', writes);
    const other = reqs.filter(u => !/\/deck\/sv[AB]\/\d{2}\.webp(\?r=\d+)?$/.test(u));
    check(reqs.length > 0 && !other.length, `the only requests are slide pictures (${reqs.length})`, other.slice(0, 4));

    console.log('\n=== a missing picture, and a source line that names no deck ===');
    await L.quizOn(page, 'sv-q3');
    await page.click('#v-quiz .opt');
    await page.waitForSelector('#v-quiz .sv-card');
    await page.locator('#v-quiz .sv-card').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#v-quiz .sv-card').classList.contains('sv-noimg'), null, {timeout: 10000}).catch(() => {});
    const miss = await page.evaluate(() => { const c = document.querySelector('#v-quiz .sv-card'); return {noimg: c.classList.contains('sv-noimg'), text: c.textContent.replace(/\s+/g, ' ').trim(),
      img: getComputedStyle(c.querySelector('img')).display}; });
    check(miss.noimg && miss.img === 'none' && miss.text === 'Slide 3 Carrier transport', 'a card whose picture is missing shows its slide number and title alone', miss);
    await page.click('#v-quiz .sv-card');
    await page.waitForFunction(() => { const e = document.querySelector('dialog.sv-dlg .sv-err'); return e && !e.hidden; }, null, {timeout: 10000}).catch(() => {});
    const err = await page.evaluate(() => { const d = document.querySelector('dialog.sv-dlg'), e = d.querySelector('.sv-err');
      return {shown: !e.hidden, text: e.textContent, again: !!e.querySelector('[data-sv=again]'), pos: d.querySelector('.sv-pos').textContent, next: d.querySelector('[data-sv=next]').disabled}; });
    check(err.shown && /did not load/.test(err.text) && err.again && err.pos === 'Slide 3 of 3: Carrier transport' && err.next, 'the viewer says the picture did not load and offers Try again', err);
    await page.keyboard.press('Escape');
    await closed();
    const lab = await page.evaluate(() => { const w = [...document.querySelectorAll('#v-quiz .wtxt')].find(x => /Fixture Lecture 7/.test(x.querySelector('b').textContent));
      return w ? [...w.querySelectorAll('.sv-link')].map(l => l.textContent + '>' + l.dataset.svDeck + '/' + l.dataset.svPage) : null; });
    check(JSON.stringify(lab) === '["slide 2>svB/2"]', 'an option whose own label names another deck ("Fixture Lecture 7"): its explanation\'s number stays on the source line\'s deck', lab);

    console.log('\n=== a page the course does not show (omit) ===');
    const oreq = [];
    const onReq = r => { if(!/^data:/.test(r.url())) oreq.push(r.url()); };
    page.on('request', onReq);
    await L.quizOn(page, 'sv-q4');
    await page.click('#v-quiz .opt');
    await page.waitForSelector('#v-quiz .sv-card');
    const oc = await page.evaluate(() => { const c = document.querySelector('#v-quiz .sv-card');
      return {img: !!c.querySelector('img'), noimg: c.classList.contains('sv-noimg'), text: c.textContent.replace(/\s+/g, ' ').trim(), at: c.dataset.svDeck + '/' + c.dataset.svPage}; });
    check(!oc.img && oc.noimg && oc.text === 'Slide 1' && oc.at === 'svB/1', 'the card of an omitted page has no picture: its slide number alone', oc);
    await page.locator('#v-quiz .sv-card').scrollIntoViewIfNeeded();
    await page.click('#v-quiz .sv-card');
    await page.waitForSelector('dialog.sv-dlg[open]');
    const om = () => page.evaluate(() => { const d = document.querySelector('dialog.sv-dlg'), f = d.querySelector('.sv-full'), w = d.querySelector('.sv-wait'), img = d.querySelector('.sv-img');
      return {pos: d.querySelector('.sv-pos').textContent, wait: w.hidden ? '' : w.textContent, fullShown: getComputedStyle(f).display !== 'none' && f.getClientRects().length > 0,
        href: f.getAttribute('href'), src: img.getAttribute('src'), prev: d.querySelector('[data-sv=prev]').disabled, next: d.querySelector('[data-sv=next]').disabled}; });
    let o1 = await om();
    check(o1.pos === 'Slide 1 of 3' && o1.wait === 'Slide 1 is not shown here.' && !o1.fullShown && o1.href === null && o1.src === null && o1.prev && !o1.next,
      'the viewer on an omitted page says "Slide 1 is not shown here.", with no picture and no visible "Open full size" nor an address on it', o1);
    await page.click('dialog.sv-dlg [data-sv=next]');
    await page.waitForFunction(() => { const i = document.querySelector('dialog.sv-dlg .sv-img'); return i && i.complete && i.naturalWidth > 0; }, null, {timeout: 10000}).catch(() => {});
    const o2 = await om();
    check(o2.pos === 'Slide 2 of 3: Passive diffusion' && o2.wait === '' && o2.fullShown && o2.href === 'deck/svB/02.webp' && o2.src === 'deck/svB/02.webp',
      'Next goes on from it to slide 2, with its picture and "Open full size"', o2);
    await page.click('dialog.sv-dlg [data-sv=prev]');
    o1 = await om();
    check(o1.pos === 'Slide 1 of 3' && o1.wait === 'Slide 1 is not shown here.' && !o1.fullShown && o1.href === null, 'Previous comes back through it, the full-size link hidden again with no address', o1);
    await page.keyboard.press('Escape');
    await closed();
    page.off('request', onReq);
    check(!oreq.some(u => /\/deck\/svB\/01\.webp/.test(u)), 'no request is made for the omitted page\'s picture', oreq);

    await L.quizOn(page, 'sv-q2');
    await page.click('#v-quiz .opt');
    await page.waitForSelector('#v-quiz .cite', {state: 'attached'});
    const q2 = await page.evaluate(() => ({links: document.querySelectorAll('#v-quiz .sv-link').length, cards: document.querySelectorAll('#v-quiz .sv-card').length}));
    check(!q2.links && !q2.cards, 'a question whose source line names no deck: nothing linked, no card', q2);
    check(!errors.length, 'no page error', errors.slice(0, 3).join(' | '));
    await ctx.close();

    console.log('\n=== a preview build ===');
    const pv = require('child_process').spawnSync('python3', ['build.py', '--preview'], {cwd: s.src, encoding: 'utf8', timeout: 600000});
    const pvPage = path.join(s.repo, 'preview', 'index.html');
    if(pv.status !== 0 || !fs.existsSync(pvPage)) check(false, 'the preview build of the scratch copy is written', ((pv.stdout || '') + (pv.stderr || '')).trim().split('\n').pop());
    else {
      const o = await L.openPage(browser, pvPage);
      await L.quizOn(o.page, 'sv-q1');
      await o.page.click('#v-quiz .opt');
      await o.page.waitForSelector('#v-quiz .sv-card');
      await o.page.locator('#v-quiz .sv-card').scrollIntoViewIfNeeded();
      await o.page.waitForFunction(() => { const i = document.querySelector('#v-quiz .sv-card img'); return i && i.complete && i.naturalWidth > 0; }, null, {timeout: 10000}).catch(() => {});
      const r = await o.page.evaluate(() => { const i = document.querySelector('#v-quiz .sv-card img'); return {src: i && i.getAttribute('src'), loaded: !!i && i.complete && i.naturalWidth > 0, preview: BUILD.preview}; });
      check(r.preview && r.src === '../deck/svA/02.webp' && r.loaded, 'a preview build reads the pictures from the live site\'s folder (../deck/)', r);
      await o.ctx.close();
    }

    console.log('\n=== the module on, no SLIDE_DECKS ===');
    if(none.code !== 0 || off.code !== 0) check(false, 'the copies without SLIDE_DECKS (module on, module off) build', (none.code ? none.out : off.out).split('\n').pop());
    else {
      const parts = async file => {
        const o = await L.openPage(browser, file);
        await L.quizOn(o.page, 'sv-q1');
        await o.page.click('#v-quiz .opt');
        await o.page.waitForSelector('#v-quiz .cite', {state: 'attached'});
        await o.page.waitForTimeout(300);
        const r = await o.page.evaluate(() => ({wtxt: [...document.querySelectorAll('#v-quiz .wtxt')].map(x => x.innerHTML.replace(/^<b>[A-Z]\. /, '<b>')).sort(),   // the letters follow the shuffle
          teach: (document.querySelector('#v-quiz .teach') || {}).innerHTML, cite: document.querySelector('#v-quiz .cite').outerHTML,
          after: (document.querySelector('#v-quiz .cite').nextElementSibling || {}).className || '',
          extra: document.querySelectorAll('.sv-link, .sv-card, dialog.sv-dlg').length,
          mods: typeof FX !== 'undefined' ? FX.modules().filter(m => m.name === 'slide-viewer' && m.on).length : 0}));
        r.errors = o.errors.slice();
        await o.ctx.close();
        return r;
      };
      const a = await parts(none.page), b = await parts(off.page);
      check(a.mods === 1 && b.mods === 0, 'the module is on in one copy and off in the other', {on: a.mods, off: b.mods});
      check(!a.extra && JSON.stringify(a.wtxt) === JSON.stringify(b.wtxt) && a.teach === b.teach && a.cite === b.cite && a.after === b.after,
        'with no SLIDE_DECKS the explanations, the concept box and the source line are as without the module: no control, card or viewer', {on: a, off: b});
      check(!a.errors.length && !b.errors.length, 'no page error in either copy', a.errors.concat(b.errors).slice(0, 3).join(' | '));
    }
  } finally {
    await browser.close();
    s.rm(); none.rm(); off.rm();
  }
  L.finish(NAME);
})().catch(e => { console.log('FAIL: ' + NAME + ': crashed: ' + (e && e.stack || e)); process.exit(1); });
