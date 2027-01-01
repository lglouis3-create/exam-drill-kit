# Feature catalog

Every optional feature any drill has built, in the format of `KIT_DESIGN.md` §5.
Nothing here is discarded (decision 4). The Phase 1 version of this file is
`review/FEATURES.draft.md`.

Where each version lives: a version line names the course and the commit it came
from. Until a feature is ported into `features/<name>/` (decision 7: when a course's
material calls for it), that commit in the course repo is where the version is kept,
unchanged. A ported feature has `features/<name>/current/`, `archive/vN/` and its
test.

How the fields were filled:
- **Date and commit** on each version line are the first commit that contains the
  code (`git log -S` on the function or file name, or the commit the course's notes
  name, checked to exist). Medicinal-chemistry's features are dated 2026-09-20
  because `7aa5816` (2026-09-20) is their first appearance on GitHub; they were
  built earlier, in sessions whose work is not in git. Pharmacology hashes marked
  (branch) are on `claude/eager-heisenberg-ig6y2o` only; `main` holds the
  squash-merges.
- **Best for** states what the course material needed, from the reason the
  course's notes record. **Weaker at** says "not evaluated" wherever no retro,
  study data or exam outcome exists, which is every entry today.
- **Evidence:** the only learning-science citations recorded in any repo are two,
  in BDK commit `577d5b6`'s message and BDK `reviews/LOG.md` (2026-10-28 entry):
  Haladyna, Downing & Rodriguez 2002, and Couch, Hubbard & Brassil 2018, named by
  author and year only, with no full reference, and not read in this phase.
  Files were searched for citation patterns and method names on 2026-10-31 and
  commit messages on 2026-11-01. Where a method is named in code without a source,
  the entry says so.
- **Enable** lines: `course.js` `features` switches on a module that has been ported
  into `features/<name>/` (the build reads it since 2026-11-01; `features/README.md`).
  For a feature not yet ported, the line is the name it will have.
- Courses: MC = Medicinal-chemistry (PHAR 4342), PK = Basic-Pharmacokinetics-
  (PHAR 4221), PH = Intro-Pharmacology- (PHAR 4344), BDK = BDK (PHAR 4232),
  DEENT = DEENT (PHAR 4346; its features added by the retro of 2026-12-10 from `main`
  `a9158c3`, each in a course file `src/<name>_ui.js` with its first commit named).

Parts moved to the shared core rather than catalogued here (see
`review/proposed-core.md`): course manifest, storage and profiles, scheduler and concept
statuses, service worker and install manifest, update notice and place restore,
build, checks, Pages setup, exam draw, analytics and progress export, the answer
history (first built in BDK on 2026-11-01), and the Home Screen card (BDK `080d5fa`,
2026-11-01), because Safari's 7-day storage rule affects every drill opened on an
iPhone or iPad.

---

## Exam organisation and navigation

## exam-groups
Does: one site for every exam of the course. v1 (PH): Topics, Guides, Reference, Tell apart, Terms and Readings show one fold per exam, the exam being studied open; an exam switch on Topics, Exam sim, Weak spots and Terms. v2 (the kit module): Guides, Tell apart and Reference are drawn as one folder per exam, the exam being studied open, and inside each exam one folder per professor (a section for several professors goes in an "Across professors" folder, first); inside a professor's folder each section is a closed row whose header is the section's heading, so the folder opens on a short list of headings (an "Across professors" row names its professors under its heading); the professors' folders stand two to a row when the exam's folder is at least 900 px wide (on a kit page, which is at most 860 px wide, only in a course that widens the page); a row of exam buttons (the switch, on by default) shows one exam at a time, the others hidden until find-in-page reaches them (where the browser supports it); an exam whose paper also draws on earlier exams says so, with a button to each.
Use when: a course has several exams and progress should carry across them (PH: four exams on one site, `share/FEATURES.md` "Exams as collapsible groups"); v2 when the reading tabs serve several exams and professors (Louis for Renal, 2026-12-16: "One folder per exam and when each opens it has the specific professors split up").
Do not use when: the drill serves one exam only (MC's final drill).
Enable: v2: copy `features/exam-groups/current/` to `src/features/exam-groups/`; course.js → features['exam-groups'] = { version: 'v2' }, with a data file listed in `files` that declares `const EXAM_GROUPS = {sections: {<section id>: <lecture id> | [<lecture ids>] | {exam: N, prof: '<name>' | [names]}}, otherwise?: <lecture id>, lines?: {<exam number>: {<professor>: '<line>'}}}`. It reads course.js `lectures` (each lecture's `exam` and `prof`), `exams` (`name`, `date`, the exam number from the digits ending `id`, and `pools` for the earlier-exams note), `professors` (the order of the professor folders; every professor an entry names, outright or through a lecture, must be listed) and `activeExam`. A section's row takes as its header the section's start when that is a heading, else the heading that is the start's first element (the template's `<section class="gobj">` with its `<h3>`). Options (`module.json`): `tabs` (default all three), `start` (per tab, the CSS selector of the top-level elements that start a section; default `section, h3`; DEENT's Guides: `{guide: 'h2.gdeck'}`), `switch` (default true), `byProfessor` (default true), `profNames` (shown names, such as `{Smith: 'Dr. Smith'}`).
Versions:
  v1  2026-10-05  from PH (`bffda5c`, `exGroup()`)   best for: multi-exam courses with per-exam pages   weaker at: not evaluated   course copy (PH; not ported into the kit)
  v2-deent  2026-11-14  from DEENT (`b7fb866` `examfold_ui.js`: Guides, Tell apart and Reference in one folder per exam, then per professor; the exam switch and professor cards 2026-12-05)   best for: a kit-core course with several exams   weaker at: not evaluated   course copy (`examfold_test.js`, `examswitch_test.js`), the source of v2
  v2  2026-12-16  from v2-deent (DEENT `955e7ba`, the state after `main` `a9158c3`), with the exam and professor of each section taken from the course's data instead of maps typed into the code   best for: a kit-core course whose reading tabs serve several exams and professors   weaker at: not evaluated   current/ (queue item 37)
Evidence: none recorded.
Used by: PH (v1), DEENT (v2-deent, its own copy); the kit module (v2): none yet (Renal is the first course it is meant for).
Known issues: with the theme module's dark colours, the pressed exam button and the professors' colours from the third on use CSS `light-dark()`; a browser without it keeps the light values on the dark page. v1: adding an exam needs three page files and a `PAGE_BY_EXAM` entry (`share/FEATURES.md`). v2-deent stores the exam shown and the folders open in `localStorage` under the course's namespace (`<ns>:readExam`, `<ns>:readExamOpen`). v2 stores, on the device only and through the core's `store` under the course's namespace (a preview build: its own `-preview` namespace), `<ns>:readExam` ({tab: {exam, active}}: the exam picked with the switch and the course.js `activeExam` it was picked under; a pick made under another active exam, or stored in DEENT's shape {tab: number}, is not used, so once the course moves on to the next exam every tab opens on it) and `<ns>:readExamOpen` ({tab: {"<exam>": true|false, "<exam>/<professor>": true|false}}: the folders the reader opened or closed by their header); rows are not stored; nothing in the progress, the history or Export; this is new browser data, so switching it on in a course waits for Louis (decision 10). A section with no entry in `EXAM_GROUPS` (and no `otherwise`) goes with the section before it; a top-level heading between sections that is not below the sections' own headings (an `<h2>` between `<h3>` sections) starts no section and is filed with the section before it; an entry whose id is written in a tab but starts no section (the id of a `<section>`'s heading rather than of the `<section>`) does nothing. The build step cannot see which top-level elements start a section (that is a CSS selector), so these three are reported in the browser, and the module's test fails on the course's page until each is fixed; the build refuses an entry that names a lecture course.js does not list, a professor course.js `professors` does not list (outright or as a lecture's `prof`), or an id no reading tab has. An `<h3>` with no id keeps the id the core gives it (`<tab>-<n>`), counted on the tab with its `<!--DIA:key-->` figures put in, as the core counts them (the module puts the figures in before it counts, which also means a `{{fig:...}}` token inside a figure of diagrams.js is turned into its image, where the core leaves it as text; the template's figures have none). A jump or a link to a `<section>` whose heading became its row's header lands on the row, after the core has scrolled to the section (one more scroll, smooth unless the reader asked for reduced motion). `hidden="until-found"`, `beforematch` and find-in-page opening a closed `<details>` need a browser that supports them (Chromium; which Safari versions do was not checked in this port): where they are missing, a hidden exam or a closed row is not searched by find-in-page and is reached with the switch or by opening the row. The professors' folders stand two to a row only when the exam's folder is at least 900 px wide (a CSS container query on the folder's own width; DEENT went by a screen of 1100 px): the kit's `main` is at most `--maxw` (860 px) wide, so on a kit page they stay in one column unless a course widens the page; it needs CSS container queries (Chromium 105, Safari 16, Firefox 110) and `:has()` (Chromium 105, Safari 15.4, Firefox 121), and without either the folders stay in one column. Each professor's colour follows their place in course.js `professors`: eight distinct colours, then the same eight again (a ninth professor shares the first's). A section's heading is moved into its row's `<summary>`, so it stays a heading but sits inside the disclosure's button: whether a screen reader's heading navigation reaches it, and how it announces it, varies by screen reader (as in DEENT). What v2 leaves out of v2-deent, so the pull request is titled "Port (incomplete)" (`review/porter-policy.md` §4), with what a student sees: the Diagrams tab's exam folders and key (the Diagrams tab lists every figure as the core draws it, not one exam's at a time); DEENT's Topics exam folders (Topics is the core's own layout, with no exam folders); the wrapping of the core's `placeAnchor` (modules may not wrap engine functions): after a reload the core comes back to the line it kept, which can be one inside a folder or row that is closed or hidden, so the page can come back a little off the line the reader left, where DEENT leaves closed folders out of that choice; the professor card's round initials badge (the card shows the name in the professor's colour, without the badge); the professor card that cannot be closed (here it is a folder, open at first, that the reader can close). Not applicable to a kit course, and so not ported: Tell apart's list of the Diseases tab's comparisons (the kit has no Diseases tab), pausing a walkthrough or narrated figure in a folder or row that closes (the kit core has no read-aloud), the slide citations repeated inside a row (DEENT's slide links; the kit core has none), the walkthrough index, stars and tab-drawing cache of other DEENT files, a deck that is one `<details class="gdetails">` becoming the row itself (DEENT's own markup), and the wrapping of `RET.push` (in the kit core only a `data-jump` button makes a Back entry). Guides' counts say "sections", where DEENT's say "decks": the kit's Guides have one section per objective (template `guide.js`), not per deck.
Test: `features/exam-groups/current/test.js`: on the course's own page (every section has an entry, no stray heading, every entry names a section start, nothing lost or renamed against the tab drawn without the module, one exam shown); on scratch copies with DEENT's sections, exams and professors from DEENT `955e7ba` (`ci/deent_fixture.js` writes the fixture line): the switch and its buttons' accessible names, each section a closed row whose header is its heading in its exam's folder and its professor's folder, the Across professors rows naming their professors in course.js order, the professors' folders in one column while the exam's folder is under 900 px wide (390 px and 1280 px) and, at 1280 px with the page widened, two to a row with Across professors and a folder with a row open the whole width, eight distinct professor colours then the first again, the jump list, the earlier-exams note and its buttons moving the focus to the switch, the stored choices across a redraw and a reload, a stored pick made under another active exam (or in DEENT's shape) not used, a jump from another tab and inside the tab with Back (rows as the reader left them), the reading hook folding a whole tab an earlier hook changed but not a part of a tab, the jump list's and an in-page link into a closed folder, find-in-page's `beforematch`, the place after a reload, printing (folders and rows; the exam headers shown in print), the Settings export, resolve of lectures across two exams, and storage (every write made by the module's own code is to its two keys, across reloads; the keys new in localStorage are those two and keys the core alone wrote); no switch with a section without an entry, a stray `<h2>`, an entry naming a heading's id, Guides as `<section>`s whose headings become the rows' headers, and a jump to one landing on its row; a jump into a closed exam leaving the other exam folders open or closed as before (the active exam's open with nothing stored, else as stored); Reference only without professor folders and with `otherwise`; a refused start selector; eight build-step refusals (two of them a professor course.js does not list). DEENT's own tests (`examfold_test.js`, `examswitch_test.js`) stay with its copy.

## focus-switch
Does: one switch that hides the exams and pages a professor does not test, says what it hides, and offers "Show all exams".
Use when: a later exam covers only one of several instructors (source: PH (T) 10/26, `exam1-drill/src/course.js:108`).
Do not use when: every exam draws on every lecturer.
Enable: course.js → features.focus-switch = { version: 'v1', prof: '<name>' }
Versions:
  v1  2026-10-20  from PH (`96e33bf`; notice `54a3c4a` (branch), 2026-10-26)   best for: sequential two-professor courses   weaker at: not evaluated   current/
Evidence: Louis asked why Exam 3 material disappeared (PH notes §1), which led to the notice.
Used by: PH (v1)
Known issues: PH notes date the first commit `c289f63` (2026-10-21); `git log -S FOCUS_EXAM` finds `96e33bf` (2026-10-20).
Test: none found.

## explain-more-links
Does: after each answer, chips link to the guide, reference and tell-apart sections for that question, with "Back to the question" restoring the question and scroll position.
Use when: the course has guides or reference tables a missed question should send the student to (PH `linksFor0()`).
Do not use when: the drill has no explanation pages.
Enable: course.js → features.explain-more-links = { version: 'v2' }
Versions:
  v1  2026-10-01  from PH (`842074f`, keyword rules per exam)   best for: per-lecture keyword routing   weaker at: not evaluated   archive/v1/
  v1-port  2026-10-02  PK copy (`d9b6a4e`)   separate code in PK `src/views.js`
  v2  2026-10-24  from PH (`620890f`, routing by the guide's Sources lines; reading and tell-apart links `d1df52f` 2026-10-30)   best for: guides that list their question ids   weaker at: not evaluated   current/
Evidence: a phone review found Exam 4 answers linked only to the guide (PH notes §2, `d1df52f`).
Used by: PH (v2), PK (v1-port)
Known issues: link tables are course-specific regexes (`share/PORTING.md` §2).
Test: `exam1-drill/src/test.js` checks that anchors exist.

## back-navigation
Does: a Back button and a "Back to your …" bar that return to the previous screen; the phone back gesture pauses a session.
Use when: study screens link to each other (BDK Compare links; Louis asked for "a back button to go back to previous area the user was at", BDK notes §1).
Do not use when: the drill is a single linear quiz.
Enable: course.js → features.back-navigation = { version: 'v1' }
Versions:
  v1  2026-10-27  from BDK (`e362e6a`, `leaveCurrent`, `assets/app.js:1040`)   best for: many cross-linked screens   weaker at: not evaluated   current/
Evidence: Louis's request (BDK notes §4).
Used by: BDK (v1)
Known issues: none recorded.
Test: `tests/refresh.js`, `tests/ui.js` (BDK).

## whats-new
Does: a "What's new" card on Topics from `CHANGELOG.md`, which the build embeds; bullets of at most 120 characters.
Use when: classmates use the site and content changes between visits.
Do not use when: a single user who makes every change.
Enable: course.js → features.whats-new = { version: 'v1' }
Versions:
  v1  2026-10-02  from PH (`29d912e`, `newsCard()`)   best for: shared sites updated daily   weaker at: not evaluated   current/
  v1-port  2026-10-02  PK copy (`c01b619`)
Evidence: none recorded.
Used by: PH (v1), PK (v1-port)
Known issues: PH `4dd68c7`: a changelog edit committed without a rebuild did not show on the page.
Test: `style_check.js` bullet-length rule (PH, PK).

## module-colours
Does: colours module titles and sections by module, never a question or option, and prints the equation sheet in module colours.
Use when: a course's exams are organised by module and the student wants to see which module a page belongs to (PK: "Can we color coded the module titles every just not the questions because that would give it away", 2026-10-27).
Do not use when: colour would sit on an answer option or reveal the answer.
Enable: course.js → features.module-colours = { version: 'v1' }
Versions:
  v1  2026-10-27  from PK (`d71d237`)   best for: module-organised courses   weaker at: not evaluated   current/
Evidence: Louis's request (PK notes §4).
Used by: PK (v1)
Known issues: its run-time style made `sheets_test.py` mark the worksheet PDFs stale (PK notes §2; fixed in `f013ced`).
Test: `src/modcolor_test.py` (PK).

## field-colours
Does: colours the headings of the fields a course names as hardest (BDK: Pharmacologic category teal, Common indications pink) as text colour, in the panes of feature tabs: drug-list-tab's column headings now, and any element a later module marks `data-field="<field>"` in its pane (compare-tab's row headers, port queue item 12, once built). Display only; stores nothing.
Use when: a fact table has fields the student finds hardest (BDK: category and indication "are the hardest of the basic info", 2026-10-22).
Do not use when: the colour would mark the answer.
Enable: course.js → features['field-colours'] = { version: 'v1', fields: [['category', '#0f766e', '#5eead4'], ['indication', '#a21caf', '#f0abfc']] } ([field, light colour, dark colour]; these are the defaults, BDK's), with drug-list-tab (or another module that marks its headings) on
Versions:
  v1  2026-10-22  from BDK (`bf91dc0`)   best for: drug-list tables   weaker at: not evaluated   current/ (ported 2026-11-08 from BDK `05c36c3` `assets/style.css` 367-383 and `assets/app.js` 2598: the colours and the coloured list headings)
Evidence: Louis's request (BDK notes §4).
Used by: BDK (v1, its own copy); the kit module: none yet.
Known issues: Shares its purpose with module-colours; a later upgrade could merge them. Themes: the kit core's page is light only (`core/shell.html` has no dark rule), so the dark colours apply only under the theme module's dark theme (kit #20, not merged: `:root[data-theme="dark"]`, and Match device on a dark device when the theme module is on); BDK's rule for a dark device (`style.css` line 370) is not ported, since on the core's light page it would put light text on a light background. Contrast, measured on 2026-11-08 by the test on the heading's own background (the headings are 12 px, weight 700, so 4.5:1 is needed): light, on `#F2F4F7` (the core's `--surface`), `#0f766e` 4.97:1 and `#a21caf` 5.74:1; dark, with the theme module of kit #20 (branch `port/theme` at `b4af772`) on `#10161D`, `#5eead4` 12.30:1 and `#f0abfc` 10.34:1. Not ported: the after-answer drug card's field colours and the `.asked` shading of the field a question asked (BDK `assets/app.js` `ROW_KEY` 903, `rowCard` 904-918, `kindClass` 934, `ASKED_ROW` 899-902; `style.css` 374-381, and the `.drug dt` parts of 372-373) and the field labels in question prompts (`style.css` 372-373, whose `th.k-cat` and `th.k-ind` parts are ported; their `.drug dt.k-cat`, `.drug dt.k-ind`, `.term-label .k-cat` and `.term-label .k-ind` parts are left out); they wait for a kit view that shows a question's drug fields. No field card is built.
Test: `features/field-colours/current/test.js` (on BDK's 26 pages with drug-list-tab on, at 390 px and 820 px; contrast measured with the WCAG 2 formula; options; drug-list-tab off; the theme module's dark theme when that module is in the course; four build-step refusals).

## theme
Does: dark colours for the whole page, and the student's own choice of Match device (the default: the phone's or computer's light or dark setting), Light or Dark, in the header and in Settings. The kit core has no dark colours: its `shell.html` sets light colours only, and `browser_test.js` renders every tab with the browser set to dark (no sideways scroll, no "undefined", no page error) on a page that stays light. The choice is a device setting: it is kept in this browser's storage under `<ns>:theme`, the same for every profile, beside `<ns>:profile`, and not in the progress, because the progress is per profile and moves to another device with Export progress while a colour choice belongs to the screen it was made on. Export does not carry it, Import and a profile switch do not change it, and a browser that refuses storage keeps it for the visit.
Use when: the student studies on a phone or computer kept dark, or wants dark colours whatever the device is set to (PK has the choice in its header since before `ac2eb73`).
Do not use when: none recorded; the module reads no course data.
Enable: course.js → features.theme = { version: 'v1' }
Versions:
  v1  2026-11-02  from PK (`ac2eb73` `src/views.js` 6323-6333, the choice; `src/shell.html` 979-1042, the dark colours and the header control; first commit not looked up: the read-only clone has one commit)   best for: any course   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PK (its own copy, where the choice is named System); the kit module: none yet.
Known issues: PK's dark rules for classes the core does not have (`.misskind`, `.shortfall`, `.rtab`, `.mtab`, `.stsvg`, `.stepfig`, `#zoom`, `.mrow`, its module colours `.m0`-`.m7`) are not ported. The kit adds dark values PK's shell did not need: the atlas colours (`--at-*`, `--wash`), the figure boxes (`.fgshow`, `.cmpcell`, `.wfig`), the `.tag.p3`/`.tag.p4` tags and dark text on the light buttons; each value is one of PK's dark palette. The queue's source range `views.js` 6323-6383 runs into the module-colour code (Tier 3), which is not part of this module. Without the module a page stays light on a dark device, as before. Known limit (fault T1, found by the integration run of 2026-11-03): on a large page a student who picked Dark can see the light colours for a moment when the page opens. theme.js sets `data-theme` when its script runs, at the end of the page's one script block, and the browser paints the tabs before that on a large page. Measured 2026-11-03 in Chromium: on the everything-on scratch course (1,879,886 bytes), 3 of 5 reloads painted the first frame with the tabs light (tabs at 40-62 ms, `data-theme` set at 89-112 ms); on the template course padded to 1,564,690 bytes, 3 of 5; on the 273,848-byte template course, 0 of 3. Measured again 2026-11-03 after the rework (Chromium, 12 reloads each, template course padded to 1.6 MB, five runs: `evidence/theme` folder `rework-*`): a stored Dark on a light device showed a light frame in 10, 8, 9, 7 and 6 of 12 reloads; a stored Light on a dark device showed a dark frame in 8, 4, 8, 5 and 6 of 12; on the 0.3 MB template course, 0 of 3 both ways. A module cannot put a script in `<head>` (module.json has `js` and `css`; `build.py` allows one script block), so the fix needs a core change: see `evidence/theme` `fix-t1-*/FINDING.md`.
Test: `features/theme/current/test.js` (53 checks on the template course since 2026-12-16; in Chromium each of the two checks of a page of 1.5 MB or more either passes or shows as a "KNOWN LIMIT T1" skip from run to run, so a job reads 51, 52 or 53 passed with the rest skipped; 46 checks and 2 known-limit skips on 2026-11-03; each run uses a scratch copy that adds four Basic-Pharmacokinetics questions (`ac2eb73` `src/q15_module7b.js`, every field as the course has it, the professor's name included) in a topic of their own: the two dark blocks hold the same 20 rules; each of the core's 24 `:root` colours has a dark value; the module loads in the engine run in node; in Chromium, a stored Dark on a light device and a stored Light on a dark device are on the page from its first frame (the first frame with the tabs, and every frame painted until 600 ms after them, read from tracing screenshots) in 3 reloads of a page under 1.5 MB, and the same measured over 12 reloads each of a page of 1.5 MB or more (a wrong frame there is a skip labelled "KNOWN LIMIT T1" with its count, never a pass, while the page has no script in `<head>`, and a failure once it has one); Match device, Light and Dark on light and dark devices, through a reload (0, 100 and 400 ms after a pick), in Settings, across a profile switch; absent from the progress and the Export file (after 30 answers); Import in a fresh browser leaves that browser's choice; storage refused, storage denied and storage full (the core's notice shows, nothing saved is overwritten, all loads once storage works); every tab, five quiz cards unanswered and answered, an exam paper with an answer chosen and the open More menu, at 4.5 : 1 or better in the dark colours, as PK `src/modcolor_test.py` lines 61-68 checks its dark badges; the calculation answer box dark; the page and the Settings radios drawn dark). PK has no test of the choice itself. CI course script: `features/theme/ci/oncourse.js` (switches the module on; writes no data).

## exam-countdown
Does: shows the next exam or quiz by calendar days ("today", "in progress", "over"); BDK's version picks the lab day for lab-week quizzes.
Use when: exams or quizzes are frequent (BDK weekly quizzes; PK three exams).
Do not use when: no exam dates are known.
Enable: course.js → features.exam-countdown = { version: 'v2' }
Versions:
  v1  2026-10-02  from PK (`c01b619`)   best for: a few fixed exam dates   weaker at: not evaluated   archive/v1/
  v2  2026-10-22  from BDK (`58c441d`; lab-day choice `0fab858`)   best for: weekly quizzes with variable days   weaker at: not evaluated   current/
Evidence: BDK week 10 ran across lab days 10/20–10/22 and the banner showed the wrong day (BDK notes §2).
Used by: PK (v1), BDK (v2)
Known issues: none open.
Test: `tests/cram.js` pins the clock to `QUIZ_DAY` (BDK).

## question-map
Does: colour-coded tiles of every question by lecture and concept.
Use when: the bank is large and the student wants to see coverage at a glance (PH).
Do not use when: the bank is small.
Enable: course.js → features.question-map = { version: 'v1' }
Versions:
  v1  2026-09-30  from PH (`8bbb006`, `vMap()`)   best for: large lecture banks   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: none found.

---

## Practice modes

## full-pass
Does: one straight pass through the whole bank with no scheduling gate.
Use when: the student wants to see every question once before an exam (MC `src/README.md:253-265`).
Do not use when: no case recorded; it runs beside the scheduler and replaces nothing.
Enable: course.js → features.full-pass = { version: 'v1' }
Versions:
  v1  2026-09-20  from MC (`7aa5816`)   best for: a final review of a fixed bank   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: MC (v1); PK's engine has the same mode (`mode === 'all'`, from `08f16b6`).
Known issues: none recorded.
Test: none specific.

## most-likely-stars
Does: marks the questions judged most likely to appear, with a reason each, and offers a drill of only those; PK adds a fixed most-likely paper and a split into concepts and calculations.
Use when: transcripts, homework and quizzes show what the professor emphasises (PK: 197 starred questions, PK notes §1).
Do not use when: the evidence for "likely" is thin; the stars then steer study without support.
Enable: course.js → features.most-likely-stars = { version: 'v2' }
Versions:
  v1  2026-10-22  from PH (`449aa57`, `core:true`, `coreBtn()`)   best for: one professor's quiz format   weaker at: not evaluated   archive/v1/
  v2  2026-10-26  from PK (`f4710c3` fixed paper; `22bfe50` 2026-10-27 concept/calculation split)   best for: mixed concept and calculation exams   weaker at: not evaluated   current/
  v3-deent  2026-11-08  from DEENT (`0281922` `likely_ui.js`; stars in Guides, Tell apart and Reference `4caff86` 2026-11-15 `likely_marks_ui.js`)   best for: stars carried into the reading tabs   weaker at: not evaluated   course copy (`likely_marks_test.js`, `likely_check.js`)
Evidence: Louis asked for the stars and the split (PK notes §4).
Used by: PH (v1), PK (v2), DEENT (v3-deent, its own copy)
Known issues: separate code in PH `app.js` and PK `views.js`.
Test: none specific.

## strict-exam-mode
Does: an opt-in exam paper with no backward navigation.
Use when: the professor's exam forbids going back (PH: her 10/21 remark, PH notes §1).
Do not use when: the real exam allows review.
Enable: course.js → features.strict-exam-mode = { version: 'v1' }
Versions:
  v1  2026-10-22  from PH (`f2090d7`, store key `ns+':noback'`)   best for: exams without back navigation   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: none found.

## short-answer-page
Does: practice of written short-answer items.
Use when: the exam format includes short answer (PH Exam 3: "2 short answer", PH notes §1).
Do not use when: the exam is all multiple choice.
Enable: course.js → features.short-answer-page = { version: 'v1' }
Versions:
  v1  2026-10-22  from PH (`f2090d7`, `src/sa3.js`)   best for: partial-credit short answers   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: none found.

## learn-mode
Does: successive relearning in a session: a new card must be answered right three times, a known card once; list answers take one checkbox per item and name the items missed.
Use when: material is a fixed list of facts to memorise (BDK).
Do not use when: questions are long applied items.
Enable: course.js → features.learn-mode = { version: 'v2' }
Versions:
  v1  2026-10-22  from BDK (`58c441d`)   best for: card decks   weaker at: list answers offered as one bundled option   archive/v1/
  v2  2026-10-28  from BDK (`577d5b6`)   best for: card decks with list answers   weaker at: not evaluated   current/
Evidence: method named "successive relearning" in `assets/app.js:1619`, with no citation. For v2, commit `577d5b6` and `reviews/LOG.md` cite Haladyna, Downing & Rodriguez 2002 (advise against complex, Type K options) and Couch, Hubbard & Brassil 2018 (single-answer multiple choice hides incomplete understanding), by author and year only. Louis's concern that bundled answers "hurts the learner in making a proper connection for each drug" led to v2 (BDK notes §4).
Used by: BDK (v2)
Known issues: none open.
Test: `tests/regression.js`, `tests/ui.js` (BDK).

## card-modes
Does: Test, Written, Flashcards and Scroll (continuous scrolling) over the same cards.
Use when: a card deck is the material (BDK).
Do not use when: items need figures and worked steps.
Enable: course.js → features.card-modes = { version: 'v1', modes: [...] }
Versions:
  v1  2026-10-22  from BDK (`58c441d`)   best for: Quizlet-style study   weaker at: not evaluated   current/
Evidence: Louis asked for a Quizlet-like set of modes and continuous scrolling (BDK notes §1).
Used by: BDK (v1)
Known issues: "pick the item" questions are left out of Flashcards because a typed answer could name a different correct item (BDK notes §2).
Test: `tests/ui.js` (BDK).

## match-game
Does: tap pairs (brand and generic) against a timer.
Use when: the material has many two-sided pairs (BDK).
Do not use when: items are not pairs.
Enable: course.js → features.match-game = { version: 'v1' }
Versions:
  v1  2026-10-22  from BDK (`0fab858`)   best for: name pairs   weaker at: not evaluated   current/
Evidence: Louis's request (BDK notes §4).
Used by: BDK (v1)
Known issues: none open.
Test: `tests/ui.js` (BDK).

## cram-mode
Does: for the day before or the day of a quiz: skips strong cards, asks a guess first on unseen cards, retests at growing gaps, then a Last look sheet; the student chooses multiple choice, select-all or written answers.
Use when: quizzes are frequent and some study happens the same day (BDK: "user might study the day of", 2026-10-22).
Do not use when: exams are weeks apart.
Enable: course.js → features.cram-mode = { version: 'v2' }
Versions:
  v1  2026-10-22  from BDK (`302b151`)   best for: same-day study   weaker at: the First look screen gave nothing to do (BDK notes §2)   archive/v1/
  v2  2026-10-22  from BDK (`3f3e816` guess first; `175571e` answer formats)   best for: same-day study   weaker at: not evaluated   current/
Evidence: Louis's statements (BDK notes §4); no citation recorded.
Used by: BDK (v2)
Known issues: the Cram button shows only within a day of a quiz, so tests pin the clock (`tests/lib.js`).
Test: `tests/cram.js` (BDK).

## memory-model-fsrs
Does: schedules each card with FSRS-4.5 (default parameters, pass/fail grading, target retention 0.9) and shows predicted recall on the quiz day.
Use when: a fixed fact list is studied over weeks (BDK). Proposed as an alternative scheduler behind the core interface (`proposed-core.md` §3).
Do not use when: items are grouped by concept and retested in other wordings (the core scheduler does that).
Enable: course.js → features.memory-model-fsrs = { version: 'v1' }
Versions:
  v1  2026-10-22  from BDK (`0fab858`, `assets/app.js:374-384`)   best for: card decks   weaker at: not evaluated; no confidence grades (pass/fail only)   current/
Evidence: formulas from the open-spaced-repetition wiki ("The Algorithm", `assets/app.js:376`). Louis asked for research on improving memory (BDK notes §1, transcript 2026-10-22T00:41:05Z); no citation is recorded in the repo.
Used by: BDK (v1)
Known issues: none recorded.
Test: `tests/data.js` (BDK); scheduler-specific assertions not checked.

## explain-it
Does: an Explain it step at the end of a guide section. Explain it cards ask one question each; the student answers out loud or in their head, taps Reveal, reads a model answer that explains the why, ticks the parts their answer had and rates it Forgot, Partly or Knew. Learn it first shows the answer and its parts, then hides them and asks again. Connect two ideas cards ask how two facts of the section link. Two buttons copy a starter line for Claude in Chrome (which reads the guide page and quizzes the student on it) and a prompt for the course's Claude project, built from the cards rated Forgot or Partly or not yet rated and the parts not ticked, for a spoken teach-back checked against the slides and transcripts. Stores nothing: ticks and ratings last until the Guides tab is drawn again.
Use when: the course has guide sections by objective and the exams ask the student to explain a mechanism or link two facts, not only to recognise an answer.
Do not use when: the course has no guide sections, or no model answers have been written from its sources.
Enable: course.js → features['explain-it'] = { version: 'v1', project: 'Med Chem', chrome: true, voice: true }, with EXPLAIN_IT in a data file listed in course.js `files`: [{section: '<guide section id>', title, where, cards: [{kind: 'explain' | 'connect', q, ans, pts: [[text, where], ...], note?}]}]. All text is plain: no tags or entities such as &mdash; (a bare < is fine).
Versions:
  v1  2026-12-18  new in the kit, from Louis's teach-back preview (claude.ai artifact, 2026-12-16 to 2026-12-18); Reveal and Forgot / Partly / Knew as in DEENT's drug-list recall mode (`0281922`, via drug-list-tab v2)   best for: guide objectives with mechanisms and drug interactions   weaker at: not evaluated   current/
Evidence: Louis asked for a step that makes the student explain the material, not only recognise it (2026-12-16, from a video's prompt "Ask me to teach this material to you. If my explanation is vague, incomplete, or wrong, keep asking questions until I can explain it clearly."). He picked Explain it cards and Connect two ideas and kept both Claude buttons (2026-12-18), after a first version with a typed box was "time consuming" and unclear about what to explain, and after cards that listed facts "feel like it's just giving a fact" (2026-12-16). No learning-science source was read for this entry.
Used by: MC (v1, preview only: the CYP3A4 cards of Lecture 13 Objective 2).
Known issues: the student grades their own spoken answer; only the Claude buttons give questioning. Claude in Chrome needs Chrome on a computer and checks against the guide page, not the slides. Copying needs the browser's clipboard; where it is refused, or gets no answer within 1.5 s, the text is selected for press and hold. The step goes in the Guides tab only (X.reading while Guides is drawn), not in print or other reading tabs. Placed at the end of a guide section until a topic page (topic-hub) is in the kit.
Test: `features/explain-it/current/test.js` (the course's sections are sections of its guide; a card with no answer stops the build; in the browser on the CYP3A4 fixture: placement, Reveal, ratings and tally, Learn it first and Hide, Hide and try again, the voice prompt's contents, the copy message, 44 px buttons, no block on Tell apart or Reference, nothing stored, chrome and voice off).

---

## Comparison and confusables

## compare-tab
Does: 2 to 5 drugs side by side, one row per field (Drug class, Brand, Rx / OTC / schedule, Indications, Key side effects, US boxed warnings, Other notes, Activity against), each item marked shared (gray: every drug has it) or different (bold), a row the same for all marked "same", and Only differences; drugs chosen by page (a table picker), by Whole class chips or one at a time (the sixth drops the oldest); with drug-list-tab on, its detail row offers "Compare the N drugs in this class". Choices last for the visit only; nothing is stored. In BDK it also tracks which drugs the student mixes up and names "What you picked" and "What you missed" in feedback (not ported, below).
Use when: the material has look-alike items (BDK drugs).
Do not use when: items share no common fields.
Enable: course.js → features['compare-tab'] = { version: 'v1' }, with the tables in a data file listed in `files` (`const DRUG_TABLES = [...]`, the shape drug-list-tab reads); the options `rows`, `sectionLabels`, `ownField`, `seeAbove`, `classField`, `classSkip`, `labelField`, `brandField`, `max` and `defaultTable` default to BDK's (`module.json`)
Versions:
  v1  2026-10-22  from BDK (`0fab858`; feedback `577d5b6` 2026-10-28)   best for: drug tables   weaker at: not evaluated   current/ (ported 2026-11-08 from BDK `05c36c3` `assets/app.js` `viewCompare` 2301-2374, `COMPARE_ROWS` 2290-2293, `factList` 2294-2299, `classmates` 879, `d.short` 297-299, `splitDepth0` 108-120, the Drug list's button 2611, and `assets/style.css` 90, 106, 310-323)
Evidence: Louis's request (BDK notes §1).
Used by: BDK (v1, its own copy); the kit module: none yet.
Known issues: Adapted: BDK builds each drug's lists from its flashcards (`assets/app.js` 283-347), which split each field into items and reword them (abbreviations spelled out, first letters capitalised); the kit's data has no cards, so each row's list comes from the table's fields: Drug class and Brand as one item, Rx / OTC / schedule, Indications and Activity against split at ", ", Key side effects at "; " then ", ", US boxed warnings and Other notes at "; ", all at parentheses' depth 0 (BDK's `splitDepth0`), the essential-knowledge sections split and resolved as drug-list-tab does ("See above"; a section qualified with another drug of the page). Measured by the test against BDK's own lists for the 300 drugs: the same number of items for every drug in Drug class, Brand, Key side effects, US boxed warnings, Other notes and Activity against, for 296 in Rx / OTC / schedule and 292 in Indications (12 drugs differ in at least one row: where the list prints two items with no separator, such as "Elevated IOP Ocular redness" (page 2) or "PO: HTN IV: hypertensive crisis" (page 6), the kit has one item and BDK two); the same items, letter for letter, for 277, 300, 228, 99, 6, 186, 170 and 284 drugs (in that row order; 278, 300, 228, 145, 272, 269, 239 and 289 but for case). Items are compared without case and with spaces collapsed, each shown in its own words: the list writes one fact as "Asthma" for budesonide and "asthma" for montelukast (page 9), where BDK's cards write both alike. Against BDK's own marking (letter for letter, on its lists), over all 1738 pairs of drugs on one page (10781 rows shown), every row is marked "same" exactly where BDK marks it, and 10772 rows give each drug as many shared items as BDK does; over all 44850 pairs of the 300 drugs, "same" agrees in all 290386 rows and the shared-item counts in 290363. The 9 same-page rows that differ: the list prints two items with no separator (page 2's "Elevated IOP Ocular redness" against "Elevated IOP", 3 rows; page 8's "OTC: various omega-3 formulations Rx: Lovaza & Vascepa", 1); an item with commas inside it (page 27's "Advanced bladder, ovarian, and testicular cancer; various cancers", split by the kit at its commas, 2); a stray ";" in the list (page 27's "bone marrow suppression;", 1); BDK's cards put a route before each item ("IV: Hospital-acquired pneumonia (HAP)", page 12, where the list prints "IV: SSTI, HAP, ..." and the kit shares HAP with a drug without the route, 1); and BDK's cards write one fact in two capitalisations ("HIV Infection", "HIV infection", page 13), which BDK marks different and the kit marks shared (1). Across pages the cards also spell one fact two ways ("Community acquired", "Community-acquired pneumonia (CAP)", pages 10 and 11), where the kit, reading the list's "CAP", shares it. Gray and bold mean shared and different among the kit's items, as worded in the list. The tab opens on the option `defaultTable` or the first table; BDK opens on its next quiz's first page (`currentQuiz`, a date rule). Opening Compare with drugs (the Drug list's button) moves the page picker to their page; BDK's `go('compare', refs)` (`assets/app.js` 1250, 2304-2306) keeps the picker on its saved page. Column headings name the drug's table by its short name (BDK `pageName`, "p25 · Pain/Heme/Onc 1"). Row headings carry `data-field`, which field-colours colours (BDK `th.k-cat`, `th.k-ind`, line 2325). Not ported: the "Learn these N drugs together" button (starts Learn, which records answers: part 2, with learn-mode); "Drugs you have mixed up" (reads `PROGRESS.confusions`, stored: part 3); remembering the picked page and Only differences across visits (BDK `store.set('comparePage')`, `store.set('onlyDiff')`, lines 2361 and 2371: part 3; here they last for the visit); Compare links from question feedback and the "What you picked" / "What you missed" feedback (BDK `sourceBlock` lines 919-933, its Compare buttons 928-930, and the feedback at 1018-1019: no kit view shows a drug's feedback); the mix-up tracking used for wrong choices; the glossary links on each item (BDK draws each item with `gloss(x)`, line 2326; the kit shows plain text).
Test: `features/compare-tab/current/test.js` (BDK `tests/regression.js` lines 110-117, the Compare checks that apply, ported, and more: on BDK's 26 pages at 390 px and 820 px; every drug's lists and every same-page pair against BDK's own; the selection rules; a known pair, oxycodone and methadone; Only differences; with drug-list-tab its Compare button; with field-colours the row headings; ten build-step refusals; with drug-list-tab its recall mode).

## pair-up
Does: a page that pairs confusable items (PH Exam 2 work).
Use when: lectures produce confusable pairs beyond the tell-apart tables.
Do not use when: tell-apart tables already cover the pairs.
Enable: course.js → features.pair-up = { version: 'v1' }
Versions:
  v1  2026-10-11  from PH (`f4196e2`, `vPair()`)   best for: lecture courses   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded. Overlaps compare-tab; a retro should decide whether one replaces the other.
Test: none found.

## explain-one-cards
Does: a "Why?" button on each table row and an "Explain one" select, with a floating "Back to the explanation" button.
Use when: reference tables carry rows that need their own explanation (PH).
Do not use when: tables are look-up only.
Enable: course.js → features.explain-one-cards = { version: 'v1' }
Versions:
  v1  2026-10-02  from PH (`26c0b3f`, `showExplain()`)   best for: mechanism tables   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: none found.

---

## Figures, structures and animation

## step-through-figures
Does: figures stepped with Back, Next, Replay, Play all and step dots; motion by FLIP with the Web Animations API; reduced-motion respected.
Use when: a process or derivation unfolds in steps (PH receptor mechanisms; PK dosing models).
Do not use when: a static figure is clearer.
Enable: course.js → features.step-through-figures = { version: 'v1' }
Versions:
  v1  2026-10-02  from PH (`6fd1755`, `stepTo()`, rewritten 10/10 per `ENGINE_UPGRADES.md` §3)   best for: process diagrams   weaker at: not evaluated   current/
  v1-port  2026-10-02  PK copy (`c01b619`), figures drawn by `figures.py`
Evidence: `ENGINE_UPGRADES.md` §3 cites aerotwist.com, MDN and web.dev for the animation technique; no learning-science citation.
Used by: PH (v1), PK (v1-port)
Known issues: separate code in PH `app.js` and PK `views.js`.
Test: `exam1-drill/src/stepper_test.js` (PH), `src/stepper_test.py` (PK).

## diagrams-tab
Does: a tab listing every figure by group with jump chips; PK's version reads each graph axis by axis in five steps.
Use when: the course's questions turn on reading figures (PK: "you've got to pay attention to the axis", `src/figures.py` header).
Do not use when: the course has few figures.
Enable: course.js → features.diagrams-tab = { version: 'v2' }
Versions:
  v1  2026-10-02  from PH (`2204025`, `vDiagrams()`)   best for: lecture figure groups   weaker at: not evaluated   archive/v1/
  v2  2026-10-26  from PK (`b31f652`, axis-by-axis reading; SVG figures from `067799f` 2026-10-04)   best for: graph-reading courses   weaker at: not evaluated   current/
Evidence: the professor's remark quoted above (PK notes §1).
Used by: PH (v1), PK (v2)
Known issues: PK `src/README.md` line 313 still lists `diagrams.js` as dropped (PK notes §3).
Test: none specific.

## scenes
Does: animated process scenes with synchronized narration.
Use when: a biological process is taught as a sequence (PH).
Do not use when: no process content.
Enable: course.js → features.scenes = { version: 'v1' }
Versions:
  v1  2026-10-11  from PH (`f4196e2`, `vScenes()`)   best for: physiology and mechanism sequences   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: `exam1-drill/src/test.js` checks scene scripts for length and misread forms.

## graphs-drill
Does: per-figure question drills with feedback on skipped questions.
Use when: the course tests curves (PH dose–response).
Do not use when: no graph content.
Enable: course.js → features.graphs-drill = { version: 'v1' }
Versions:
  v1  2026-10-01  from PH (`a12b931`, `vGraphs()`)   best for: curve interpretation   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: none found.

## structure-atlas
Does: an atlas tab of drawn skeletal structures (MC: 11 boards, 84 groups on 86 tiles) and generated "name the group" questions with distractors from the same board; question figures use a neutral `aria-label` (`FGQ`) so the figure does not name its answer. v2 (module `features/structure-atlas/`, from DEENT): the structures drawn with RDKit from SMILES that are checked against PubChem and ChEMBL; each tile with a priority badge (Core, Reference only, Needs verification), its deck page and exam, "Not on the assigned pages" where the data says so, its text headed by its priority with the slide and transcript citations moved to a closed Sources box (with the PubChem and ChEMBL records), "Also in the lecture" as a list, "Compare structures" where a lecture slide draws the drug otherwise (both drawings and five rows on the difference), and "Deeper understanding" (closed, sourced, not tested); study controls: "Show reference-only (n)" (hidden by default) and "Hide key features" (the shaded part), a legend, a count that follows the search and the filter, a message when nothing matches; folders, one per deck and exam (the active exam's open), each board a closed entry, opened by a search or a jump to a board; a structure drawn inside a guide, Tell apart or Reference section; "See it on the structure", an annotated figure under a question's explanation once it is answered.
Use when: the course draws structures (MC functional groups); v2 when they are drug structures taught across many slides and decks, with a professor who says which ones are examinable (DEENT).
Do not use when: no structures.
Enable: v1 is the core's own Atlas tab: course.js `atlas: true` and an `atlas.js` with `ATLAS`, `FG` and `FGQ` (core/README.md; nothing to switch on). v2: copy `features/structure-atlas/current/` to `src/features/structure-atlas/`, then course.js → `atlas: true`, `features['structure-atlas'] = { version: 'v2' }` (options `referenceHidden`, default true; `folders`, default true; `legendNote`, default ""), with `atlas.js` (and, for "See it on the structure", `exfig.js`) in `files`. The course writes its data with the module's own tools, which the page build never runs: (1) `atlas_data.json`: its decks (`{id: {short, label, fold, assignedNote}}`), the default deck and exam, the boards, and per structure its key (the name questions use in `fg`, `cmp` and the guides' `data-fg`), name, SMILES, the slide it was checked against, the tell with its citations in parentheses ("(slide 7; T 683-689)") and the optional `eg`, both plain text (no HTML; `gen_atlas.py` refuses a `<`), optional `mark` (a SMARTS of the part to shade), `priority`, `exam`, `deck`, `assigned`, `note`, `deeper` and, where a slide draws it otherwise, `lecture` and `discrepancy` (the full format is at the top of `gen_atlas.py`); (2) `python3 -I features/structure-atlas/verify_pubchem.py --merge` checks every SMILES against PubChem (by InChIKey, then connectivity, then name) and ChEMBL (by the item's `chembl_id`) and writes each status (exact, exact-pubchem, stereo-unspecified, tautomer, teaching-structure, salt-or-form, stereo-differs, not-found, mismatch), and whether ChEMBL was cross-checked (`chembl_checked`), into the data, with a report in `verification/`; mark a skeleton or fragment `"teaching": true`; (3) look at each drawing beside its slide (`gen_atlas.py --png DIR`); (4) `python3 -I features/structure-atlas/gen_atlas.py` writes `atlas.js`, and the build refuses an item whose check did not pass (Known issues lists the rules); a question whose options are all Atlas structures and should not have them drawn side by side sets `cmp: []`; (5) optionally `exfig_data.json` and `gen_exfig.py`, which writes `exfig.js` (`EXFIG_DATA`) from the same SMILES. All three need RDKit (`python3 -m pip install rdkit`); the check needs network access to pubchem.ncbi.nlm.nih.gov and www.ebi.ac.uk.
Versions:
  v1  2026-09-20  from MC (`7aa5816`, `src/atlas.js`, `src/gen_atlas_q.py`)   best for: functional-group recognition   weaker at: not evaluated   in the core (`core/views.js` `renderAtlas`, `fgShow`, `cmpStrip`, `optFig`; the Atlas words and Hide names checks in `core/ux_test.js`); the question generator `gen_atlas_q.py` stays in MC
  v2-deent  2026-11-08  from DEENT (`0281922` `atlas_ui.js` and `gen_atlas.py`: structures drawn with RDKit from SMILES checked against PubChem and ChEMBL, priority badges, study controls; a structure inside a guide `262f8f4` 2026-12-05 `mol_ui.js`; "See it on the structure" `f6ddeec` 2026-11-09 `exfig_ui.js`)   best for: medicinal-chemistry structures across many drugs   weaker at: not evaluated   course copy (`atlas_check.js`, `atlas_fold_test.js`, `exfig_test.js`)
  v2  2026-12-16  v2-deent as a module any course can switch on   best for: medicinal-chemistry structures across many drugs   weaker at: not evaluated   current/ (ported from DEENT `955e7ba` `src/atlas_ui.js`, `src/mol_ui.js`, `src/exfig_ui.js`; course-side tools `gen_atlas.py`, `gen_exfig.py`, `verify_pubchem.py` from the same commit, beside the module's code in `current/`; port queue item 41)
Evidence: Louis: "I have a hard time remembering and distinguishing them" (2026-08-25; MC notes mark this from session memory, unverified). v2: no learning-outcome evidence. A separate reviewer agent evaluated DEENT's Atlas on 2026-11-06 from the DEENT and Medicinal-chemistry builds served locally in Chromium at 390 and 1280 px (`coordinator/improvements.json`): `rdkit-atlas-generator` (DEENT `fb54cf0`) records DEENT's verification then, 69 exact, 2 exact-pubchem, 5 stereo-unspecified, 4 tautomer, 11 teaching-structure, no mismatch, and three slide drawing errors caught; `atlas-study-controls` (DEENT `d48768d`) records 80 of 91 tiles shown by default and 11 behind "Show reference-only"; `structure-priority-tiers` (DEENT `d48768d`) records the priority reasons with transcript times and `atlas_check.js` rule 4. At `955e7ba`, DEENT's `atlas_data.json` holds 225 structures (207 core, 16 reference-only, 2 needing verification; 177 exact, 8 exact-pubchem, 8 stereo-unspecified, 4 tautomer, 28 teaching-structure; 27 not on the assigned pages), counted 2026-12-16; these are counts of the data, not evidence that the Atlas helps learning.
Used by: MC (v1), DEENT (v2-deent, its own copy); the v2 module: none yet.
Known issues: v1 was ported from Louis's artifact `claude.ai/artifact/Qx3Zq6gMVACWS17UBnJiTi` (`src/atlas.js:4`). v2-deent stores its study controls in `localStorage` under the fixed prefix `phar4346-atlas:`; v2 keeps them under the course's namespace instead, `<ns>:atlas:ref` and `<ns>:atlas:shade` (through the core's `store`; one value per course in each browser, shared by its profiles, outside the progress and so not in Export progress), and writes them only when the student presses a button (DEENT wrote both the first time the Atlas was drawn in each visit). That is new browser storage, so switching v2 on in a course waits for Louis. Changed from DEENT: the deck names, assigned-page notes, default deck and exam come from the course's data (DEENT kept them in `atlas_ui.js` and `gen_atlas.py`); `atlas.js` holds data only, the controls are the module's code (DEENT's generator copied `atlas_ui.js` into it); "What he emphasized" reads "What the lecture emphasized"; the Compare drawings are named by their captions, which name no structure, so Hide names leaves no name in a label (DEENT's carried the drug's name); the excluded line reads "on the professor's instruction" (DEENT named the professor); a folder per deck and exam (DEENT: per deck, named by its first board's exam); the legend is built from the decks, with the option `legendNote` for a course's own sentence (DEENT's named its three decks and "Exam 2 has no structures taught"); the buttons show only when there is a reference-only tile or a shaded part, and each keeps one label ("Show reference-only (n)", "Hide key features") and says its state with `aria-pressed`, as the core's Hide names does (DEENT changed the label and set `aria-pressed` too); a board in a folder keeps its heading, an `h3` holding the button that opens the board (DEENT put the heading inside the board's `summary`, where a screen reader may not read it as a heading); a link that opens a new tab says so in its text; the count uses the core's own wording; the guide's structure follows the page's colours (DEENT: white). Left to the core, which now has them: the board headings' "Board n of N" in Hide names mode, and a Reveal button on each tile (DEENT made each drawing a button as well). Not ported: DEENT's "All on one page" cards (`topic_list_ui.js`, port queue item 40), so "See it on the structure" is added in the one-at-a-time drill and a finished paper's review only; the header Search and the Drug list's "structure" button that DEENT's folder test also follows (`search_ui.js`, `druglist_ui.js`); DEENT's `exfig_check.js` (each figure's marks against its question's words) and `atlas_check.js` rules 6 and 8 as DEENT wrote them (its own deck-to-exam pairs, its own Hide names CSS; the module's test checks its own), and the parts of DEENT's checks that read its own files (a deeper text found in a question file). The build step (`step.js`) refuses, with DEENT's `atlas_check.js` rules 1 to 5 and 7 read from what `gen_atlas.py` puts in each item's `meta`: the Atlas off; a section that is not a list of items; an item without the generator's data or without `assigned` true or false; rule 1, an item without the date of its PubChem check (`gen_atlas.py` writes it only when `pubchem_checked` is true), with a status other than exact, exact-pubchem, stereo-unspecified, tautomer or teaching-structure, a drug without its PubChem CID, an exact item without a ChEMBL id (`CHEMBL` and digits; exact means the Atlas, PubChem and ChEMBL keys agree), a stereo-unspecified or tautomer item without one when ChEMBL was cross-checked (`chembl_checked`, which `verify_pubchem.py --merge` writes; both statuses can come from PubChem alone, and then no ChEMBL id is asked for) or when the data does not say (data written before that field, as DEENT's is, is held to DEENT's rule), or an item that is not exact without its note; a Deeper understanding without its text or a source with a citation and an `https:` address; rule 2, an excluded item that is a tile (by key or name); rule 3, a comparison on an item without a lecture drawing, an item with a lecture drawing and no comparison, drawings not labelled "(lecture drawing)" and "(verified drug structure)", or the two the same drawing or the same structure (the canonical isomeric SMILES `gen_atlas.py` records for each, `lecture_smiles` and `verified_smiles`, equal or missing; `gen_atlas.py` itself refuses a `lecture.smiles` that is the item's own structure written another way); rule 5, an FGQ drawing with an aria-label or `<title>` other than "Chemical structure to identify", with its shading, or with its key or name (in full, or before " (") anywhere in it, ids and class names included; rule 4, a question showing (`fg`) or comparing (`cmp`) a reference-only or unverified structure, or one without `cmp` whose every option names an Atlas structure (the core's `cmpNames` then draws the options side by side) when one of them is reference-only or unverified (such a question sets `cmp: []` to keep its options undrawn side by side; names are resolved as the core's `fgKey` does, an `FG` key or the index built in `FG`'s own order, and options are a comparison only when there are two or more, as the core's `cmpStrip` draws none for one; an explicit `cmp` is read entry by entry, as DEENT's rule reads it); rule 7, a scored question (not `lowYield`) showing or comparing (`fg`, `cmp`) a structure with `assigned: false` (it reads the item's `assigned`, which DEENT set from the professor's list of assigned pages; it reads no transcript); a reading tab drawing a structure the Atlas lacks; a figure for a question that is not in the bank or has no explanation. Run on DEENT's own data at `955e7ba` (its `atlas_data.json` through this `gen_atlas.py`, its 3,905 questions; 2026-12-16), the step passes rules 1, 2, 3, 5 and 7 and refuses 10 questions (FS-043, OA-053, OB-031, OC-025, OC-027, S3-085, S3-087, S4H-022, S4H-023, XS-011) whose options the core would draw side by side with a reference-only structure among them (DEENT's page draws them today, after the answer): switching DEENT onto the module first needs `cmp: []` on those or a change of priority, a content decision for Louis. Not refused: the side-by-side drawings the core builds from a scored question's options when one of them is not on the assigned pages (16 such questions in DEENT at `955e7ba`, all the structures core; DEENT's rule 7 reads `fg` and `cmp` only), and the core's drawing beside each option's explanation (`optFig`), which draws any Atlas structure an option names, after the answer. "See it on the structure" shows a figure under each question `EXFIG_DATA.byQ` gives it; a figure that several questions share (DEENT at `955e7ba`: `steroid-rings` S3-069 and S3-070, `cyclosporine-amides` S4-038 and S4-039, `crisa-boron` S3-009 and S3-018) shows, after one of them is answered, the marks that may answer the other, which a student sees before answering it; the step does not refuse a shared figure, because DEENT's data has three. The tile text `tell` and `eg` are plain text: the core writes `tell` as HTML and the module then replaces it with its text, so markup would show as typed; `gen_atlas.py` refuses a `<` in either. The core's `ux_test.js` section 5 read its count check as "N-1 of N structures" outright, which an Atlas with reference-only tiles hidden by default cannot read ("N-3 of N structures · 2 reference-only hidden"); kit pull request #120 (test only) reads it against the count just before, and the module's CI course carries the whole fixture, its two reference-only structures included.
Test: v1: a browser assertion guards the `FG`/`FGQ` split (MC corrected notes §1; `core/browser_test.js`), and `core/ux_test.js` section 5. v2: `features/structure-atlas/current/test.js` (DEENT `atlas_check.js`, `atlas_fold_test.js` and `exfig_test.js`, the checks that apply, ported, and more): on DEENT's data cut to 9 structures on 6 boards with its two figures and two questions, at 390 and 1280 px: every tile's parts, Compare structures, the two settings and their storage (read back after a reload; nothing before a press; nothing under `phar4346-atlas:`), folders, search and jumps, Hide names, the question's drawing before the answer, the guide's structure, "See it on the structure" in the drill and on an exam paper; each board's heading and its button, the links that say they open a new tab, a stored value other than "1" or "0" read as the default; the options off; the module off; the course's own page; 26 build-step refusals (one for each rule above) and 5 builds the rules allow (a `lowYield` question on a structure off the assigned pages; options naming a reference-only structure with `cmp: []`, or as a question's one option; options one of which names an `FG` drawing that is not an Atlas item; a stereo-unspecified item without a ChEMBL id that ChEMBL did not check); and, with RDKit installed, `gen_atlas.py` and `gen_exfig.py` writing the fixture's files again and stopping, with a sentence and no file, on bad data (a `<` in a tell, a source that is not `https:`, an excluded tile, a missing field, an option without its value, a lecture drawing that is the verified structure written another way), and `verify_pubchem.py --merge` run offline on saved answers (`VERIFY_CACHE`) writing `chembl_checked` true for an item whose ChEMBL record it read and false for one PubChem alone checked, which the build step then passes without a ChEMBL id.

## structure-compare
Does: draws structures beside the options (`fgShow` at 240 px, `optFig`, `cmpStrip` with the answer first), automatically when every option is an atlas group.
Use when: options are structures (MC).
Do not use when: no structure atlas.
Enable: course.js → features.structure-compare = { version: 'v1' }   (requires structure-atlas)
Versions:
  v1  2026-09-20  from MC (`7aa5816`)   best for: structure recognition   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: MC (v1)
Known issues: none recorded.
Test: none found.

## source-page-viewer
Does: shows the source page or slide itself: BDK shows each PDF page per quiz; PK shows the cited slide whole only after an answer, because a slide often carries the answer.
Use when: the student studies from a printed source (BDK list pages; PK decks).
Do not use when: the page shows personal marks (BDK `ae8840c` replaced highlighted pages; PH `3b0f4ed` removed a slide with personal text).
Enable: course.js → features.source-page-viewer = { version: 'v1', when: 'after-answer' | 'always' }
Versions:
  v1  2026-09-22  from PK (`7b8338c`, `src/slides.py`)   best for: slides that print answers   weaker at: not evaluated   current/
  v1-bdk  2026-10-22  from BDK (`13ab5a6`, `tools/render_pages.py`)   best for: a list PDF   weaker at: not evaluated
  v2-deent  2026-11-14  from DEENT (`b7fb866` `slide_ui.js`: every slide citation opens that slide in a movable viewer; the cited slide under an answer `342dd94` 2026-12-05 `slide_peek_ui.js`; "What this slide teaches" under the picture `ef15adf` 2026-12-04 `slide_explain_ui.js`)   best for: courses taught from slide decks   weaker at: not evaluated   course copy (`slide_test.js`, `slideview_test.js`, `slide_check.js`)
Evidence: none recorded.
Used by: PK, BDK, DEENT (v2-deent, its own copy). The slide links, the slide under an answer and "What this slide teaches" are in the kit as the module slide-viewer v1 (2026-12-21), below.
Known issues: both privacy incidents above.
Test: none specific.

## slide-viewer
Does: after a question is answered, the slide citations in its option explanations (and the worked steps and matched pairs of the other question types), its concept box and its source line become links to the slides themselves. "slide N", "Slide N", "slides N, M", "slides N–M" and "slides N and M" become controls (inline, with the role of a button, reached with Tab, opened with Enter or Space); a range opens at its first slide. Which deck: the one the question's source line names first, found by the deck's `match` strings; a slide number written right after another deck's match string (at most 40 characters on, no sentence end or semicolon between) goes to that deck, and one written right after the name of a lecture that is no deck stays text: a match string with more letters or digits after it ("Absorption II" beside a deck matched by "Absorption I", "Lecture 70"), or a "Lecture N" or "<file>.pdf" that no match string covers ("Lecture 12", "Other.pdf"), when it ends closer to the number than any deck's match string. A "Lecture N" or file name written right beside a deck's match string, with only a space, a bracket, a comma, a colon or a dash between ("Lecture 13 (MCMet.pdf)"), is that deck's. An option's own bold label, the professor's quotation and the source flag are not read for this. A number outside the deck stays text; a source line that names no deck changes nothing in its question. Under the source line, a card shows the picture of the first slide the source line links (outside the professor's quotation when it can), "Slide N" and the slide's title; tapping it opens the viewer. A page in the deck's `omit` list: the card shows its text alone and asks for no picture, and the viewer says "Slide N is not shown here.", with no "Open full size"; Previous and Next go through it as through any page. The viewer: the deck's label, "Slide N of P" with the title, the picture, Previous and Next (off at the ends; the arrow keys too), "Open full size (new tab)", Close; with a SLIDE_EXPLAIN entry, "What this slide teaches: <title>" with its points, "In class: ..." and "Source: ...". Escape, Close or a tap outside closes it and puts focus back on the link or card that opened it. A picture that does not load says so, with Try again. Stores nothing; the only requests are the slide pictures.
Use when: the course's questions cite slides by number in their explanations and source lines, and the course has a clean copy of each deck as pictures (MC: its source lines name the deck file with the slides, for example "Lecture 13 (MCMet-9_15_2026.pdf), Objective 2 of 3 ..., slides 30-31", as explain-it's fixture quotes it).
Do not use when: the slides carry answers or personal marks the student should not see after an answer (source-page-viewer's Known issues: BDK `ae8840c`, PH `3b0f4ed`), or the questions cite pages of a handout or a textbook rather than slides (only the word "slide" is linked).
Enable: copy `features/slide-viewer/current/` to `src/features/slide-viewer/`, then course.js → features['slide-viewer'] = { version: 'v1' } (no options), with a data file listed in course.js `files` that declares SLIDE_DECKS = {<deckId>: {label, pages, match: [strings], titles: {"<page>": "<title>"}, omit: [pages]}} (`titles` and `omit` optional; `omit` lists pages the course does not show, such as a slide with a reader's marks: no picture is loaded for them, the card shows its text and the viewer says the slide is not shown) and, optionally, SLIDE_EXPLAIN = {"<deckId>/<page>": {title, lines: [...], said, cite}}. The pictures go beside the built page as deck/<deckId>/NN.webp (NN the page, two digits; three past 99), committed with the site; a preview build reads them from the live site's folder (../deck/). `match` holds the words a source line uses for the deck (its file name, "Lecture 13"), each at least 2 characters, matched without regard to case and never inside a longer word ("Absorption I" does not match "Absorption II"); no two decks share one, and none is found as whole words inside another deck's ("Absorption" beside "Absorption I" is refused, since a source line naming "Absorption I" would name both; "Lecture 1" beside "Lecture 13" is allowed). Give each deck both its lecture name and its file name as the source lines write them. All text is plain: no tags or entities such as &mdash;. The build refuses an unknown key, a deck without a whole number of pages from 1 to 999, a title or explanation for a page outside its deck or for a deck that does not exist, an `omit` page outside its deck, a match string shared by two decks or found inside another deck's, a tag or an entity in any text, and SLIDE_EXPLAIN without SLIDE_DECKS. A page in `omit` has no picture committed beside the page (the test fails a deck folder that holds one). A course without SLIDE_DECKS builds and draws as if the module were off.
Versions:
  v2-deent  2026-11-14 to 2026-12-05  in DEENT's course files, catalogued under source-page-viewer above   course copy
  v1  2026-12-21  from v2-deent (DEENT `main` `fe463ba`, read-only: `slide_ui.js`, `slide_peek_ui.js`, `slide_explain_ui.js`), on the kit core's hooks (X.rendered, X.api; no engine function wrapped), with the deck chosen by the course's match strings in place of DEENT's own parser   best for: MC's questions, which cite slides by number with the deck file named in the source line   weaker at: not evaluated   current/ (port queue item 32)
Evidence: Louis's words recorded in DEENT: "I added slides to exam 1, i was thinking we add them to where it says this slides and links them to the corresponding slide" (2026-11-13, `slide_ui.js` header); "Put the slide next to the question" (2026-12-05, option C, `slide_peek_ui.js`); the slides alone do not explain the concept, "if that can be done on everything please" (2026-12-04, `slide_explain_ui.js`). No learning-science source was read for this entry.
Used by: DEENT (v2-deent, its own copy); the kit module (v1): none yet (MC is the first course it is meant for; another session is writing MC's SLIDE_DECKS and pictures).
Known issues: What v1 changes from DEENT: the deck comes from the course's `match` strings and the order the source line names them; DEENT's parser read deck file names and short names from its own table (SLIDES.names), told its two "Sun" decks apart by the professor, read "p. N" as a page of one professor's deck cited by page, skipped handout and textbook pages, read the number printed on a slide ("printed slides 24–33") and the numbers in a table column headed Slide, mapped cited numbers to pages of a clean copy (a cited slide with no page, two numbers on one page, a slide of another deck) and left out course-administration pages; none of that is ported, since it was written for DEENT's decks and professors. A later number of a list followed by a unit ("slides 3, 9 days") and a clock time are not slides, as in DEENT. DEENT's slide titles came from SLIDE_EXPLAIN; v1 reads `titles` first, then the SLIDE_EXPLAIN title. DEENT's data (SLIDES with `dir`, `ext`, `files`, `names`, `sections`, `map`, `omit`; SLIDE_EXPLAIN by deck then page, with `t`, `l`, `s`, `c`) would need converting to v1's format before DEENT could switch on the module. Not ported: links in the reading tabs (Reference, Tell apart, Guides, Atlas, Drug list, Diseases, figure captions) and in Weak spots' "What to review next", since v1 links only what follows an answer (each element holding a source line, `.cite`); DEENT's movable and dockable window (right half, bottom half, full, drag, resize, pinch), because it stores the window's place in the browser (new browser data waits for Louis's yes, decision 10), so v1's viewer is always a centred box over the page; DEENT's "Read more in the Guides" buttons (SLIDE_GUIDE), its handout buttons and its notes on a slide (SLIDES.notes); the clean-up of transcript codes (T@...) in "In class" and "Source" (the course writes them as plain text). Changed: the card shows in every view that draws a source line, a finished paper's review included (DEENT left the paper's review out, because its test copy had no pictures); the page behind stops scrolling only where its scrollbar takes no room (as in DEENT), without DEENT's handling of a window resized while the viewer is open. Pictures are not saved for offline use (the core's service worker serves only its own listed files, so a picture opened offline says it did not load). What the parser does not read, on purpose or not yet: "slides 2 to 4" and "slides 2 through 4" link only 2 (only a dash makes a range); "slide 3a" links "slide 3"; "slide #3", "slide three", "p. 3" and "page 3" are not linked; a number written more than 40 characters after a deck's name, or after a sentence end or a semicolon, goes to the source line's deck; another lecture written by a name that is neither "Lecture N" nor a file name ending ".pdf" (for example "the absorption lecture") is not seen, so a number after it goes to the source line's deck; a "Lecture N" or file name beside a deck's match string is taken as that deck's even when it names another (write "Lecture 13 (MCMet.pdf)", not "Lecture 13 and Other.pdf, slide 4"); only the last 141 characters plus the longest match string before a number are read to find its deck. Each answer's source line is done once: a part of it that the engine changes in place afterwards is not linked again.
Test: `features/slide-viewer/current/test.js`: without a browser, no colour as a hex value or colour name in the stylesheet, and no browser storage or request of its own in the code; on the course's own data, the number of source lines that name a deck (none is a skip, with a line saying nothing would be linked), every deck with a picture folder has every page it shows, and none for a page in its `omit` list; 11 build refusals (an unknown key in a deck, a deck without pages, a title outside its deck, an `omit` page outside its deck, a tag in a title, an explanation outside its deck, an unknown key in an explanation, an explanation for a missing deck, an entity in a line, a match string found inside another deck's, SLIDE_EXPLAIN without SLIDE_DECKS); on a scratch copy with two fixture decks, tiny WebP pictures (one left out, one page in `omit` with none) and four questions, at 390 px: nothing before the answer; exactly the 10 expected controls and no other, with the right deck and slide, no control for 0, 5, 99 or "subslide 3", and "slide 3" after "Fixture Absorption II" left as text; the role, tabindex and title of each control, a later list item named "slide N"; a second pass of the hook adding no control and no second card; "slide N" inside a figure, a button, code, or a part inside a button or a label left as text; an option label naming another deck not claiming its explanation's number; the card under the source line, its accessible name starting with its visible words; the viewer's dialog role, aria-modal, name, focus, label, position, picture (loaded, lazy, alt), "Open full size", "What this slide teaches", Next and Previous at both ends, the arrow keys, a range's "Cited" line, Escape, Close and a tap on the dimmed page closing it and returning focus, Enter and Space on a link; a missing picture on the card and in the viewer; a page in `omit` (no picture on the card and none requested, "Slide 1 is not shown here.", no visible "Open full size" and no address on it, Previous and Next going through it); a source line that names no deck; a preview build reading the pictures from ../deck/; no sideways scroll; the viewer's colours from the core's variables in light and dark; nothing written to storage, no database opened, and only slide pictures requested; the parser's units, clock times and lists, a number after another lecture's name ("Fixture Absorption II", "Lecture 12", "Other.pdf", "Fixture Lecture 70") left as text, a deck's file name beside its match string keeping the number on that deck; no page error; and, with no SLIDE_DECKS, the explanations, concept box and source line as the copy with the module off draws them.

---

## Calculation courses

## formulas-in-text
Does: sets formulas typed in plain text the way the slides print them, as each question is drawn: `{{frac:a|b}}` stacks, a caret raises, the course's symbols take their subscripts (C0, VD, ka), t1/2 reads t½, a spaced x is a times sign and a spaced hyphen a minus; fractions in the reading tabs stack too. Stored text is not changed, and text without these marks is drawn as before.
Use when: the course's formulas are typed into the bank (PK: 5,965 `{{frac:` marks in the 36 files its build ships, 4,267 of them in its 829 questions, counted 2026-11-01 at `ac2eb73`).
Do not use when: no formulas in the bank.
Enable: course.js → features['formulas-in-text'] = { version: 'v1', symbols: [['VD', 'V<sub>D</sub>'], ...], rates: ['k0', ...] }
Versions:
  v1  2026-11-01  from PK (`49e2916` 2026-09-25 `prettyMath`, `679e52f` 2026-09-23 `FRAC_RE`; ported from `ac2eb73` `src/views.js` 1-93 and 3496-3505)   best for: kinetics formulas typed in plain text   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: none yet (PK keeps its own copy until it moves onto the core).
Known issues: a `{{frac:...}}` that a glossary gloss is inserted into is left as typed (the gloss splits the mark); none of PK's `ac2eb73` bank was checked for this. Why a module and not core: the symbol table is course data, only calculation courses have formulas, and a course without the module keeps its page unchanged.
Test: `features/formulas-in-text/current/test.js` (its stems, options and worked steps drawn exactly as PK's own formatter draws them, on 8 PK questions and 1 calculation; PK `src/test.js` 826-874 ported).

## plan-the-problem
Does: before a calculation, asks what is wanted and its unit, which givens apply, and a sanity check.
Use when: the exam supplies the equation sheet, so choosing the line is the skill (PK: "You've got to think about which one do I want to apply in this application", `src/reference.js` line 32).
Do not use when: no calculations.
Enable: course.js → features.plan-the-problem = { version: 'v1' }
Versions:
  v1  2026-10-07  from PK (`fb07443`)   best for: equation-sheet exams   weaker at: not evaluated   current/
Evidence: the professor's remark quoted above (PK notes §1).
Used by: PK (v1)
Known issues: none open.
Test: `src/test.js` (PK).

## equation-drill
Does: type an equation line, build it from pieces ("Build it"), find it on the whole sheet, and "How she asks it"; a sheet map of which lines the printed sheet includes and omits, printed in the sheet's own layout.
Use when: a formula sheet is given at the exam (PK).
Do not use when: no formula sheet.
Enable: course.js → features['equation-drill'] = { version: 'v2', groups: {1: 'Module 1: ...'} }, with formulas-in-text on (it `needs` it) and the equations in a data file listed in `files` (`const EQUATIONS = [...]`, the shape in PK `src/equations.js`)
Versions:
  v1  2026-10-05  from PK (`50a803b`)   best for: equation sheets   weaker at: reordered factors marked wrong; bracket-only lures (PK notes §2)   not ported (kept in PK at `50a803b`)
  v2  2026-10-07  from PK (`164ac5a`; sheet print layout `33789e3` 2026-10-27)   best for: equation sheets   weaker at: not evaluated   current/ (the Equations tab and its drill, ported 2026-11-01 from PK `ac2eb73` by `features/equation-drill/port_from_pk.py`; each equation also opens its symbols, the condition it holds under, its derivation and its source)
Evidence: Louis asked that reordered factors count as right while order still matters in some equations (PK notes §1, from session memory).
Used by: PK (v2, its own copy); the kit module: none yet.
Hold: lifted. Louis held this module, and worksheets-ink (`DB.ink`), from any course until the core fix for module parts in per-tab records was merged (Louis, 2026-11-06). That fix, kit #69 (`core/record_modules_test.js`), is on main as `b0f5046` (merged 2026-11-07 00:23 UTC). Before it, a tab's last save holding `DB.eq` that the stored progress lacked could be removed without a copy. The fix also covers the review's M1, a later record replacing a progress whose `DB.eq` it lacked, and M2, a record retired by Erase, Put back, Import or Delete the copies before it was placed. Switching either module on in a course is still a course change that needs Louis's approval.
Known issues: in PK, the set-up reasoning's `whySentences` uses regex lookbehind (`src/views.js:4937`, added in `0f266e5`); it is part of the set-up drill, which the kit module does not include, so the module has none (`device_lint.js`). Not ported: the set-up drill ("Set-up only") and "How she asks it" (both need plan-the-problem's set-up data), the variables quiz (variables-quiz, Tier 2), the sheet map and its print layouts (`sheet.js`), the exam chip. The normaliser keeps PK's kinetics spellings (half-life, clearance, the ideal-body-weight height term).
Test: `features/equation-drill/current/test.js` (PK `src/equation_test.py` and `src/test.js` section 5d ported: 30 checks on the template course with 14 PK equations added); `src/review_test.py` (PK) was not ported, since the sheet map is not.

## wrong-number-diagnosis
Does: reads an entered wrong number back to the error that produces it (wrong combination of givens, unit factor, reciprocal, missing 0.693, mid-working value, copied given, near miss) before naming the kind of miss.
Use when: numeric items with worked steps (PK).
Do not use when: no numeric items.
Enable: course.js → features['wrong-number-diagnosis'] = { version: 'v1' } (with `numeric` set, a number typed with its unit is read too)
Versions:
  v1  2026-10-07  from PK (`ae9dcb1`, `src/shell.html:1316-1366`)   best for: calculation courses   weaker at: not evaluated   current/ (ported 2026-11-01 from PK `ac2eb73` `src/shell.html` 1270-1338 by `features/wrong-number-diagnosis/port_from_pk.py`)
Evidence: none recorded; the course reason is from session memory (PK notes §1).
Used by: PK (v1, its own copy); the kit module: none yet.
Known issues: none recorded. In the kit the student's pick is the engine's `miss` (what Weak spots counts) and the number's reading is kept beside it as `missSuggest`; PK keeps the pick as `missKind`, which the module converts to `miss` when a progress is loaded or imported. The reading is shown in the quiz and on an exam paper's result page; PK's own placements in its other views are not ported.
Test: `features/wrong-number-diagnosis/current/test.js` (PK `src/test.js` lines 368-387 ported: 15 checks).

## chained-problem-sets
Does: a problem set asked in parts, each part stating the earlier results it uses, kept together and in order on a paper.
Use when: the professor asks one vignette in parts (PK: "at the rate you determined above", `src/BANK_SPEC.md` line 166).
Do not use when: questions are independent.
Enable: course.js → features['chained-problem-sets'] = { version: 'v2' }, with the sets in a data file listed in `files` (`const CHAINS = [{id, name, setup, parts: [...]}]`)
Versions:
  v1  2026-10-07  from PK (`3d9fb75`)   best for: vignette exams   weaker at: 45 parts used an earlier result without stating it   not ported (kept in PK at `3d9fb75`)
  v2  2026-10-17  from PK (`095fdae`, with a test that reads the working)   best for: vignette exams   weaker at: not evaluated   current/ (ported 2026-11-01 from PK `ac2eb73`)
Evidence: PK `notes/PORT_EVALUATION_2026-10-17.md` §5, R5.
Used by: PK (v2, its own copy); the kit module: none yet.
Known issues: the history of PK (searched for the names, 2026-11-01) has `startChain` and `CHAINS` first in `91f1d5f` (2026-09-22); the v1 line names `3d9fb75`, the first commit of `paperOrder`. Not ported with the module: PK's per-module listing of sets on Topics, its review switch ("Stepwise calculations") and its worksheet pages; the kit module lists every set in one "Problems asked in parts" card.
Test: `features/chained-problem-sets/current/test.js` (PK `src/problemset_test.py`, `src/test.js` section 5c and lines 760-807 ported); the build step stops the build on a set that names a missing question or a question in two sets.

## calc-stopwatch
Does: a stopwatch on each calculation and time per kind of item on Weak spots.
Use when: the professor sets a time per calculation (PK: "A few calculations, each meant to take 2 minutes or less", `src/course.js` line 264).
Do not use when: no timed calculations.
Enable: course.js → features.calc-stopwatch = { version: 'v1', targetSeconds: 120 }
Versions:
  v1  2026-10-07  from PK (`5326a60`)   best for: timed calculation exams   weaker at: not evaluated   current/
Evidence: the professor's statement quoted above.
Used by: PK (v1)
Known issues: none recorded.
Test: none specific.

## variables-quiz
Does: which symbol a worded question asks for, and what each symbol means.
Use when: worded calculation questions name a quantity without its symbol (PK: "sometime i forgot in worded concept what variable its asking for", 2026-10-27).
Do not use when: no symbol-heavy content.
Enable: course.js → features.variables-quiz = { version: 'v1' }
Versions:
  v1  2026-10-27  from PK (`f013ced`)   best for: kinetics symbols   weaker at: not evaluated   current/
Evidence: Louis's request (PK notes §1).
Used by: PK (v1)
Known issues: `askSentence` uses regex lookbehind (`src/views.js:1087`, added in `f013ced`).
Test: `src/var_test.py` (PK).

---

## Source material and worksheets

## source-registry
Does: links each problem-set part and quiz item to its original document and problem number; separates instructor solutions from drill explanations.
Use when: exams are built from the professor's own problem sets (PK `src/BANK_SPEC.md` line 32).
Do not use when: questions come only from slides.
Enable: course.js → features.source-registry = { version: 'v1' }
Versions:
  v1  2026-10-21  from PK (`4ce505d`, `src/sources.js`)   best for: problem-set courses   weaker at: not evaluated   current/
Evidence: Louis: "Connect each drill question to its matching source document and problem number" (2026-10-21, PK notes §1).
Used by: PK (v1, its own copy); the kit module `worksheets-ink` v1 reads the same `SOURCES` and writes the question-to-document map in its build step: none yet.
Known issues: a student's name was in four source comments (removed in `4ce505d`).
Test: `src/sources_check.js` (PK).

## drug-list-tab
Does: a Drug list tab: one table per page or section of the course's drug data, under its title, with its legend; group chips (BDK: its quizzes, each naming pages, plus All pages) that narrow the tables shown; a search across every table, not only the chosen group's ("Showing matches from all pages.", "No matches"); a tap, Enter or Space on a row opens a detail row under it with the row's essential knowledge in sections (Key side effects, US boxed warning(s), Other notes), and closes it again; a jump strip to each table shown; a page-image view only when every table gives an image; a recall mode with a writing box and Reveal per row (below).
Use when: the course hands out a drug list as tables, page by page (BDK's 26 pages, 300 drugs, `data/decks.json` at `05c36c3`).
Do not use when: the course has no tables of drugs or items to look up.
Enable: course.js → features['drug-list-tab'] = { version: 'v2', groups: [{label: 'Week 2', tables: [11, 12, 13]}, ..., {label: 'Cumulative', tables: 'all'}], defaultGroup: 'Week 14', headTag: 'p{id}', recallDefault: false }, with the tables in a data file listed in `files` (`const DRUG_TABLES = [{id, title, short, legend, color, image, imageSize, rows: [{generic, brand, ...}]}]`); the options `columns`, `searchFields`, `detailField`, `detailSections` and `detailOwnField` default to BDK's (`module.json`)
Versions:
  v1  2026-10-21  from BDK (`87d17e5`, `viewBrowse`; quiz chips and the search across pages `13ab5a6` 2026-10-22)   best for: drug lists printed as tables   weaker at: not evaluated   archive/v1/ (ported 2026-11-08 from BDK `05c36c3` `assets/app.js` 2553-2618, 42, 882-899 and `assets/style.css`)
  v2  2026-11-09  v1 with Forgot / Partly / Knew ratings kept in the profile's progress (DEENT `b747e49` `src/druglist_ui.js` 98-99, 117-118, 415-428 and `src/drugfacts.js` 38-40, 120-141)   best for: a list a student recalls field by field across visits   weaker at: not evaluated   current/ (queue item 23; Louis, 2026-11-09: the pull request goes to him before any merge or any course switches it on)
Evidence: none recorded.
Used by: BDK (v1, its own copy); the kit module: none yet. DEENT keeps its own, larger copy (`src/druglist_ui.js`, `0281922` 2026-11-08: Browse by category folders, Quiz me, Recall, and Chart with the original chart pages; `druglist_check.js`, `druglist_list_test.js`), the source of this module's recall mode and v2.
Known issues: the build step refuses a table without an id or rows, a group naming a table that does not exist, a column, searched field or detail field that no row has, images for some tables but not all, and a default group that is not a group. Adapted: BDK builds a row's essential knowledge from its flashcards, which split each section into items and reword them; the kit's data has no cards, so the module splits the row's `essential` text at its labels and shows each section as the list prints it, one entry per label, with its qualifier marked; a section qualified with another drug of the same page, such as "(only for ketorolac)", is shown only on that drug's row (on BDK's 300 rows this gives each row the sections and qualifiers its cards give it). That rule is a heuristic tuned on BDK's data: a qualifier counts as naming a drug only when its first word, after "only for", is the first word of a row's `detailOwnField` on the same table, and the row must hold every word of the qualifier, so a qualifier such as "(only for X and Y)" or one using an abbreviation would hide the section from the rows it names. Ported as BDK has it: resolveSeeAbove (`assets/app.js` lines 331-347): a qualified section whose text starts "See above" (option `detailSeeAbove`) shows instead the texts of the same section and qualifier on every row of every table (the row's own included), in the data's order without repeats (BDK's Set per qualifier); in BDK's data, the boxed warnings "(all opioid analgesics)" of methadone (p25) and of hydrocodone, oxycodone and codeine with acetaminophen (p26) show page 25's list, also when page 25 is not shown. The texts are the list's (`essential`); BDK's own detail shows the same six warnings from its cards, reworded ("Central nervous system (CNS) depressants"). BDK's gray marking of side effects shared by the whole class needs the card items and is not ported; "US boxed warning" is plural when a row has more than one such section or the list's label is plural, where BDK counts card items. The tab opens on the option `defaultGroup`: BDK opens on its next quiz, a rule that reads the student's stored lab day (`currentQuiz`, line 1381), and its "· next" chip mark is not ported. Group and view choices last for the visit only (BDK stores them as `listQuiz` and `listView`). Changed from BDK: the page tag beside a table's title is drawn at full colour, not BDK's opacity .75 (`assets/style.css` 268), which reads below 4.5 : 1 on 8 of BDK's 26 page colours (3.61 : 1 on `#ff5050`); the test measures every table's heading and tag. Not ported: saved personal lists ("My drug lists", BDK `lists` and `seededLists`: new storage, part 3); remembering the chosen group or view across visits (storage, part 3); the "Compare the N drugs in this class" button (compare-tab, queue item 12); the Quizlet download files; the glossary pop-ups (`gloss`: the kit's `glossify` adds inline definitions and has no tap pop-up to call); BDK's field colours on the category and indication headings (field-colours, queue item 22). With `recallFields` empty (the default), nothing is written to localStorage, sessionStorage, IndexedDB or the progress; with it, only the ratings below, in the progress.
Recall mode (from DEENT `src/druglist_ui.js` at `0281922`, lines 31-32, 70-71, 160-174, 203-206, 209, 236, 248-253, 256-259; DEENT draws cards, the module draws table rows): a Recall mode chip; with it on, each row shows only the fields of the option `recallShow` (BDK: generic, brand) and every other cell is drawn empty but for a visually hidden "hidden", so no hidden text is in the page until the row is revealed (DEENT draws a card's answer only when it is open, line 174); under each drug row, a row of its own holds a writing box and a Reveal / Hide again button with `aria-expanded` and `aria-controls` (a cell of the table is too narrow to write in; the row spans the table as the detail row does); Reveal shows that row's cells and its detail row, and in recall mode a tap on the row opens nothing and drug rows take no focus and no pointer cursor (Reveal is the control); Show class shows the field of the option `recallClassField` (BDK: category; empty: no chip) on every row; Reveal all shown reveals the rows the chosen group and the search show, Hide all hides every row. What is typed and which rows are revealed are kept in memory for the visit (through a group change or a search) and are gone on a reload; nothing is stored. Differences from DEENT: DEENT opens with recall on, the module only when the option `recallDefault` is true (default false, so BDK's list opens as before); the box's label is the option `recallPrompt`, default "Write what you recall first (self-check: not graded, not saved)", adapted from DEENT's "Write the target or mechanism first"; the note is DEENT's line 209 adapted to the table; a group chip clears the search, as BDK's does, while the Recall mode and Show class chips keep it, as DEENT's do; in recall mode the search looks only in the `recallShow` fields and `recallClassField`, as DEENT's `findText` (line 99: name, other names, brands, class) does, and the note says so; with recall off it looks in `searchFields`, as BDK's does; recall mode draws the table only: while it is on, the Table / page-image choice is hidden, and turning it off brings back the choice and the view chosen before. Not ported from DEENT: its Flashcards (`flash`, `fi`; queue item 16, part 2).
Ratings kept in the progress (v2; option `recallFields`, default empty: none, as in v1): recall mode asks for one field at a time ("Ask for", DEENT's Recall field), and once a row is revealed, Forgot / Partly / Knew with DEENT's criteria rate that fact, `<drug id>:<field>` (the drug id is a slug of the option `idField`, default `generic`: 300 BDK rows, 300 ids; the build refuses two rows with one id). The ratings are kept as `DB.drugs = {v: 1, ev: [{f, r, at}]}`, at most 2,000, the oldest by time dropped past that (at 2,000 BDK ratings the part is 140,245 characters, about 70 a rating, in the progress and again in this tab's own record, measured by the test): Reset clears them, each profile has its own, Export and Import carry them, and this tab's own record (#69) holds them. A second rating of the same opening replaces the first; a new opening is a new rating. A rating is written at once, and the note under the buttons says "Saved" only when the stored progress is this page's and the browser did not refuse the write; otherwise it says it is not saved and points to the core's notice. Nothing typed is kept, and a rating never goes through `record()`: it adds no answer, answer count or history entry. The line under each row shows the field's last rating and count and, apart from them, the status of the bank questions the course's optional `DRUG_FACTS` (`{question id: [fact ids]}`, DEENT's `drugfacts.js` MAP shape) maps to the fact, with DEENT's status words (Not practised, Forgot, Right, but unsure, Remembered, Kept on a later day), read from the answers only; so no event is counted twice. The ratings line adds "Kept on a later day" by DEENT's rule as the DEENT session gave it for ratings (2026-11-09): the last rating is Knew and an earlier Knew in the unbroken run of Knew ratings ending with it falls on an earlier day; Forgot or Partly breaks the run, same-day repeats never count. Days, for the ratings and the bank part, are the core's `dayKey` (the browser's calendar day), worked out when read: only the time is stored. "Not yet Knew" shows the rows whose last rating is not Knew. Import with only the ratings differing (measured by the test): the same file, nothing; a file without the ratings, nothing; an older file of the same profile one rating behind, or a file with one more rating, goes into a new profile (`core/README.md` 805-840), which is the Import behaviour the proposal in the pull request addresses.
Each column heading carries `data-field="<field>"`, which field-colours colours (BDK marks its two coloured headings `th.k-cat`, `th.k-ind`, `assets/app.js` line 2598).
Test: `features/drug-list-tab/current/test.js` (BDK `tests/ui.js` lines 7-28, the list checks that apply, ported, and more: 186 checks on BDK's 26 pages at 390 px and 820 px with recall mode off and on, a copy with other options (recall on at opening, one field shown), a copy whose one column carries a sub-field named in `recallShow` and an image per table, and eight build-step refusals; v2: 106 more on a copy with `recallFields` and `DRUG_FACTS`, at 390 px and 820 px, each storage check read back after a reload, the Import measurements, and six more refusals).

## worksheets-tab
Does: the course's handouts, quizzes and reviews by module folder, with links to the originals, printable blank PDFs and separate solutions.
Use when: the course hands out worksheets (PK).
Do not use when: no handouts.
Enable: course.js → features.worksheets-tab = { version: 'v2' }
Versions:
  v1  2026-10-21  from PK (`e839844`)   best for: module-organised handouts   weaker at: layout was redone twice (PK notes §2)   archive/v1/
  v2  2026-10-26  from PK (`e6ea184`, `2759b31`, Louis's folder layout of 2026-10-26)   best for: module-organised handouts   weaker at: not evaluated   current/
Evidence: Louis's answers of 2026-10-21 and 2026-10-26 (PK notes §4).
Used by: PK (v2, its own copy); the kit module `worksheets-ink` v1 holds the tab, without the PDF files: none yet.
Known issues: PDFs went stale after style changes until `f013ced` limited the style hash.
Test: `src/sheets_test.py` (PK).

## ink-layer
Does: writing with an Apple Pencil or a finger on worksheets and as scratch paper; v2 snaps held strokes to lines and shapes, blocks text selection, adds two-finger undo.
Use when: calculation practice on an iPad (PK).
Do not use when: no written work.
Enable: course.js → features.ink-layer = { version: 'v2' }
Versions:
  v1  2026-10-26  from PK (`c981545`)   best for: freehand working   weaker at: text selection while writing; eraser missed snapped lines; lifting hand ended a stroke (PK notes §2)   archive/v1/
  v2  2026-10-27  from PK (`041274d`)   best for: GoodNotes-like writing   weaker at: not tested on a physical iPad; Pencil pressure unused   current/
Evidence: Louis asked for writing that "can follow how it writes on Goodnotes" (PK notes §4).
Used by: PK (v2, its own copy); the kit module `worksheets-ink` v1 holds the writing layer and the scratch paper: none yet.
Known issues: checked with synthetic pointer events only (`notes/WRITE_ON_WORKSHEETS.md` line 23).
Test: `src/ink_test.py` (PK).

## worksheets-ink
Does: a Worksheets tab with each document the course's questions come from, under its module (homework, quizzes and reviews after the last module they cover, each problem tagged by its module), with the original's Drive links where the course has them, Write on it and Practice in the drill (the document's problems in the sheet's order, as one pass; with chained-problem-sets on, a whole problem set starts as that set, and any other sheet (several sets, or problems in no set) runs as one set of parts: "part i of n", each part with its own set's vignette line where it has one, and at the end "That is every part of <sheet>" with Work the set again, which starts the sheet again). Under an answer, in the quiz and on an exam's result page, a line says where the question came from: "From: <document>, <number> · Worksheet · Original" (Worksheet opens that worksheet to write on; Original opens the Drive copy where the course has one). Write on it opens the worksheet over the page: the professor's problems with a grid to work on (480 px for a calculation, 200 px for a short answer, More room adds 240 px), a drawing layer on the name line and on each problem, pen, highlighter and eraser, three colours and three sizes, undo and redo, Pencil only, Hold to snap, two fingers tapped together undo, Show solutions (the answer, who solved it: the professor's key or the drill, and the working), Save as PDF (the browser's print, with the writing on it) and Clear page. Scratch paper beside a calculation's answer box in the quiz and on an exam paper (the stem over 720 px; a paper's scratch paper is cleared when the next paper's is opened). A Settings section says how much writing is kept and erases it.
Use when: the course hands out worksheets and has calculations worked on paper (PK).
Do not use when: the course lists no source documents for its questions.
Enable: course.js → features['worksheets-ink'] = { version: 'v1' }, with `const SOURCES = [{id, title, type, module, modules?, date?, key?, note?, drive?: {id}, missing?, chains?, items: [{q, label}]}]` in a data file listed in `files` (the shape of PK's `src/sources.js`); options `modules` ([[value, short name, heading], ...] in teaching order), `originalIds` and `changedIds` (which problem sets are in the professor's numbers and which are the drill's re-numbered copies), `drillWorked`, `spokenOnly` and `writtenWorking` (which audits say the drill worked the answer), `calcSkills` (the skills whose matching questions, when every answer is a quantity, are calculations and get the tall work area; a question with no skill the course has counts as the course's first skill, as in PK; PK: the skills its course.js marks `kind: 'calc'`), `tab`, `label`, `before`
Versions:
  v1  2026-11-02  from PK (`ac2eb73`, `src/views.js` 5122-5434 and 6040-6322, the Scratch paper button of `numericInput` 970-981, styles `src/shell.html` 787-808, 813-856, 902-934)   best for: worksheet and calculation courses   weaker at: not tested on a physical iPad or in Safari; no PDF files   current/
Evidence: as worksheets-tab and ink-layer above (PK notes §2 and §4).
Used by: none yet.
Known issues: the writing is kept in the profile's progress (`DB.ink`, one entry per page: the strokes of each problem as fractions of its width, 4 decimals, and the extra room), so Export progress copies it, Import progress brings it back, Erase my history removes it and each profile has its own. Since kit #69, another tab's last save that is not yet placed and holds writing the stored progress lacks is kept as a "Put back" copy when Erase my history, Put back, a replacing Import or Delete the copies runs (`review/record-modules/README.md`); Erase all writing does not remove, and the Settings size figure does not count, writing held in such a copy or in such a record when storage refuses the copy, so in a full storage Erase all writing can free less room than it suggests. PK kept it in localStorage keys of its own (`<ns>:ink:<id>:<variant>`), which the module does not read. A stroke of 13 points drawn with the mouse took 221 bytes in the test; the progress is written whole at every save, and every drill on one site shares one storage quota (in the test, Chromium's localStorage for a file page took 5242634 characters of keys and values, 10.00 MiB as UTF-16). The module writes the progress when the pen lifts, not 150 ms later, so a reload at once keeps the stroke; it writes through the core's own save (`save()` then `saveNow()`, so through `store`, the stale-page guard, the one writer per profile and the per-tab record), as every other part of the progress (kit PR #17, F1, Louis's approval of 2026-11-06; before, a direct `localStorage.setItem` made the core's next save stop the page with the stale-page wall, and nothing done on the page after ink was saved). So a tab that has not got the profile, or whose profile another tab saved since, writes no ink over it and shows the core's wall, and the writing notice says the change was not saved. Through that path the ink is also in this tab's per-tab record (about the size of the progress, core/README.md "Each writing tab's last save"), so much writing takes about twice its size in storage while there is room (when storage is full the core removes this tab's own record first, so the room for the progress is not halved; the cost is then the core's notice that this tab cannot keep its record), and for the 60 s after a reload, until the core retires the earlier page's record, three times: in the test, an Import of 61 pages (1.36 million characters) into a second profile in that minute did not fit (the core said nothing was imported and kept everything), and fitted after it. When the browser refuses that write (storage full), the page goes back to its last saved writing in the progress, the progress is written again without the change, and a notice at the foot of the screen says the change was not saved; the answers and the writing saved before are kept. The core's own notice, shown then because this tab cannot keep its per-tab record, is brought up to date after that second write (`refreshSaveWarn`), so it says the progress is saved. When storage is denied altogether, the notice says the browser is not saving, and the core's own notice shows. Two profiles each holding much writing share the one quota: an Import that does not fit is kept for the visit only, with the core's notice (a core matter). The pen's colour, size, Pencil only and Hold to snap are this device's choice, under `<ns>:ink-prefs`. PK's tables that were code are options (the module headings, the id patterns of the original and changed numbers, the audit phrases that mark the drill's working). Not ported: the printable PDF files and their links (PK built them with `gen/sheets.py`; the From line's Worksheet opens the worksheet in the page instead of its PDF), the ★ marks of the most likely paper (Tier 3), the "missed on this sheet" marks (PK `src/views.js` 5555; they are one part of PK's weak-spot marks across its tabs, 5435-5563 and 6344-6353, with their own switch in Weak spots (2363) and a Redrill button, which the port queue does not list), the Worksheets section of the module pages (port queue item 8). Without chained-problem-sets, a sheet of several problem sets is one plain pass, with no vignette lines. At PK `ac2eb73` no document holds a matching question whose answers are quantities (the one matching question on a document, `fr-7m`, is a tell-apart item), so `calcSkills` changes no PK worksheet; the test checks it on PK's `m4-m-battery`, rendered as a worksheet part.
Test: `features/worksheets-ink/current/test.js` (PK `src/ink_test.py` ported to Node Playwright, its scratch copies holding 8 PK documents verbatim (61 questions with the questions their dupOf names, 12 problem sets, 7 topics, 13 skills, 5 lectures; the professor as the course wrote it): 189 checks pass on the module's own course, 194 with chained-problem-sets on as well, in each of 3 runs (2026-11-08, after the From line, the vignette line of each part and the work area of a matching calculation were ported; 183 and 187 before, 2026-11-06, after the F1 fix and the review of 0769d14; 157 and 161 before that); the 8 checks added on 2026-11-08 each fail on the module code of `eebc3c7` while the other 186 pass, in 3 of 3 runs; they include Practice in the drill with chained-problem-sets off and on, the From line in the quiz and on an exam's result page, much writing (61 pages, 1801 strokes) through Export, Import into a fresh profile, a profile switch and reloads, storage denied, and storage full at Chromium's own quota, and 27 of 27 deliberate breaks of the module are caught (evidence branch `evidence/worksheets-ink`); pen and touch input are synthetic PointerEvents and mouse strokes in Chromium; Apple Pencil, iPad and Safari NOT RUN). `features/worksheets-ink/ci/oncourse.js` builds the module's own course for the kit's CI: the template with 4 of those PK documents (the worked examples of Module 6, the in-class activities of Modules 7a and 7b, the worked examples of Module 8: 19 questions), the ones whose questions meet the core's checks; `run_checks.sh` on it: 33 PASS, 0 FAIL, 1 NOT RUN (`cite_check.py`, no PDFs), 1 REPORT (`explain_check.js`) (2026-11-07, `ci_course.sh module:worksheets-ink` in Chromium after main `0eeb13b`; 32 PASS before #58 added `ownership_test.js`, 26 in the earlier figure, before further core checks were merged).

## readings-page
Does: one card per assigned reading, grouped by exam: summary, status, links into Drive, a Drill button over questions tagged `readingId`, where the lecture used it with verbatim quotes, terms it defines, what lies beyond the lecture.
Use when: the professor assigns readings and tests them as discussed (PH; PK textbook chapters).
Do not use when: no assigned readings.
Enable: course.js → features.readings-page = { version: 'v1' }
Versions:
  v1  2026-10-17  from PH (`a63d34d`, `vReadings()`, `gen_readings.py`)   best for: article and chapter readings   weaker at: not evaluated   current/
  v1-pk  2026-10-17  from PK (`2673dd0`, textbook reading cards under Guides)   best for: textbook chapters   weaker at: not evaluated
Evidence: none recorded.
Used by: PH (v1), PK (v1-pk)
Known issues: PH notes §5: `dipiro-e6` may be the wrong posted chapter.
Test: `exam1-drill/src/test.js` checks `readingId` and anchors (PH).

---

## Audio

## recorded-narration
Does: recorded clips for figure steps, "Hear the why" on questions, scenes and drug walkthroughs, with a device-voice fallback; the site works with sound off; cost reported before generation, one take per clip.
Use when: Louis supplies voice credits and wants spoken explanations (PH; PK "Hear why").
Do not use when: no credits; the device voice then reads the scripts.
Enable: course.js → features.recorded-narration = { version: 'v1', voice: '<id>' }
Versions:
  v1  2026-10-11  from PH (`429f485`, `NARR_Q`, `NAR`)   best for: explanations and processes   weaker at: not evaluated   current/
  v1-pk  2026-10-27  PK "Hear why" (`f013ced`, recorded `d923d9d`)   separate code in PK
  v2-deent  2026-11-08  from DEENT (`0281922` `why_ui.js` "Hear the why"; narrated step-through figures `4d3b3f6` 2026-11-09 `dianarr_ui.js`)   best for: figures and questions explained aloud   weaker at: not evaluated   course copy (`dianarr_test.js`, `whyfig_test.js`)
Evidence: Louis: "On all the most likely questions can we have the narrator explain the why please?" (PK notes §4).
Used by: PH (v1), PK (v1-pk), DEENT (v2-deent, its own copy)
Known issues: quota ran out in both courses (PH 62 of 181 clips on 10/18; PK 166 of 197 recorded) (PH notes §2, PK notes §2).
Test: `exam1-drill/src/test.js` checks spoken forms (PH); `src/why_test.py` (PK).

## listen-deck
Does: on the Readings page, a two-to-three-minute talk per reading with Play all, Shuffle, Next, Stop and speed; the text shows while it plays.
Use when: readings-page is on and Louis wants to listen.
Do not use when: no readings.
Enable: course.js → features.listen-deck = { version: 'v1' }   (requires readings-page)
Versions:
  v1  2026-10-17  from PH (`9b46a29`, `rdPlayFrom`)   best for: readings   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: none specific.

## guide-walkthroughs
Does: a spoken script per guide section, the slide shown beside each part, recorded clips; a reload returns to the same part.
Use when: guides exist and Louis wants them narrated (PH guides 1 to 39; PK 42 walkthroughs).
Do not use when: no guides or no credits.
Enable: course.js → features.guide-walkthroughs = { version: 'v2' }
Versions:
  v1  2026-10-23  from PH (`e1c893b` (branch); recorded `f9b4617` (branch))   best for: lecture guides   weaker at: wrong table shown when parts were tapped out of order (fixed `b307703`)   archive/v1/
  v2  2026-10-26  from PK (`bc8321d`; concept-first rewrite `71ce449`)   best for: concept-first explanation of formulas   weaker at: not evaluated   current/
  v3-deent  2026-11-08  from DEENT (`0281922` `walk_ui.js`, the narration player under each guide objective)   best for: many short walkthroughs across several professors   weaker at: not evaluated   course copy (`walk_test.js`, `walk_check.js`)
Evidence: Louis asked for PK's to be built the way PH built its walkthroughs (PK notes §1).
Used by: PH (v1), PK (v2), DEENT (v3-deent, its own copy)
Known issues: separate code in PH and PK; PH Exam 4 walkthroughs unrecorded pending approval of the cost (PH notes §5); PK's `gwSents` uses regex lookbehind (`src/views.js:5796`, added in `bc8321d`), which older Safari rejects.
Test: `src/walk_test.py` (PK).

## break-clip
Does: a short video after a submitted paper (PK, three clips in rotation) or suggested after an exam sim or 30 minutes of study (PH).
Use when: Louis supplies the clip and asks for it.
Do not use when: no clip; never during a paper.
Enable: course.js → features.break-clip = { version: 'v2', clips: [...] }
Versions:
  v1  2026-10-04  from PK (`7cddf6c`; third clip `802252d` 2026-10-27)   best for: after a paper   weaker at: not evaluated   archive/v1/
  v2  2026-10-22  from PH (`c22e4bd`, `motivSuggest`)   best for: after a paper or long study   weaker at: does not play in the test Chromium, which has no H.264 (PH notes §2)   current/
Evidence: Louis's requests (PK notes §4; PH notes §4).
Used by: PK (v1), PH (v2)
Known issues: as above.
Test: none.

---

## Exam simulation additions

## exam-notes
Does: notes on any question with an export for an AI to review, flags on exam papers, and a Notes tab to read, edit, drill, delete or export.
Use when: Louis wants to record his own questions while practising (PK).
Do not use when: no need to annotate.
Enable: course.js → features.exam-notes = { version: 'v1' }
Versions:
  v1  2026-10-27  from PK (`c1c847e`; Notes tab `87559c1`)   best for: practice papers   weaker at: not evaluated   current/
Evidence: Louis's messages of 2026-10-27 (PK notes §4).
Used by: PK (v1)
Known issues: none recorded.
Test: `src/notes_test.py` (PK).

## weak-spot-marks
Does: marks weak concepts where they are studied (guides, reference), with a switch in Weak spots; marks go away once the concept is understood.
Use when: the student studies from the guide pages (PK).
Do not use when: no guide pages.
Enable: course.js → features.weak-spot-marks = { version: 'v1' }
Versions:
  v1  2026-10-26  from PK (`3797474`)   best for: guide-based study   weaker at: not evaluated   current/
Evidence: Louis: "this feature can be turned off in weak spots and highlighted portions will go away once concept is understood" (PK notes §4).
Used by: PK (v1)
Known issues: none recorded.
Test: `src/weak_test.py` (PK).

---

## Content generation

## table-deck-generator
Does: turns a PDF table into cards by code: one page = one deck set, merged cells read from the drawn cell rectangles (one card naming every drug in a merged cell), text normalisation, an audit report with flags and differences from the prior year.
Use when: the source is a table (BDK list, 300 drugs on 26 pages).
Do not use when: the source is lecture decks and transcripts.
Enable: course.js → features.table-deck-generator = { version: 'v1', spec: '<path>' }
Versions:
  v1  2026-10-21  from BDK (`f32c87a`, `tools/extract.py`, `tools/norm.py`, `tools/build.py`)   best for: drug lists   weaker at: not evaluated   current/
Evidence: Louis's "BDK QUIZLET DECK SPEC" (BDK notes §4).
Used by: BDK (v1)
Known issues: the spec's "check against the existing ID1 deck" step was neither done nor reported as skipped (BDK notes §3).
Test: the audit in `build_report.md`; `tests/data.js` (BDK).

## quizlet-export
Does: `Question<TAB>Answer` import files for every page.
Use when: Louis also studies in Quizlet (BDK).
Do not use when: no Quizlet use.
Enable: course.js → features.quizlet-export = { version: 'v1' }
Versions:
  v1  2026-10-21  from BDK (`f32c87a`, `downloads/BDK_2026-2027_Quizlet_Decks.zip`)   best for: card decks   weaker at: Select ALL answers stay bundled, as the spec requires   current/
Evidence: Louis: "quiz me on the questions of each drug asked like how i like it on quizlet" (BDK notes §1).
Used by: BDK (v1)
Known issues: as above.
Test: none specific.

## single-fact-questions
Does: generates one-fact questions from a table ("which drug?", "pick the item") with look-alike exclusion and the drug's own name masked as "[this drug]".
Use when: table cells hold several facts each (BDK essential knowledge).
Do not use when: the bank is hand-written from lectures.
Enable: course.js → features.single-fact-questions = { version: 'v1' }   (requires table-deck-generator)
Versions:
  v1  2026-10-25  from BDK (`71da38b`; merges `e362e6a` 2026-10-27)   best for: drug-list facts   weaker at: not evaluated   current/
Evidence: Louis approved the formulations (BDK notes §4, 2026-10-25).
Used by: BDK (v1)
Known issues: 16 questions named their own answer before masking (fixed `71da38b`); `maskNames` builds a lookbehind pattern at run time (`assets/app.js:295`), and in a browser that rejects it the decks would not load (`findings.md` §6.5).
Test: `tests/data.js`, `tests/regression.js` (BDK).

## glossary
Does: defines technical terms: MC glosses a term once per question at first use (`GLOSS`); PH builds a Terms bank and page from `glossary.js`; BDK defines a term on tap (198 entries) with a MedlinePlus search link.
Use when: questions use terms the course defines.
Do not use when: terms are already defined in each question.
Enable: course.js → features.glossary = { version: 'v3', mode: 'inline' | 'terms-page' | 'tap' }
Versions:
  v1  2026-09-20  from MC (`7aa5816`, `GLOSS`, 33 terms per MC corrected notes §1)   best for: inline glossing   weaker at: not evaluated   archive/v1/
  v2  2026-09-28  from PH (`0327661`, `vTerms()`, `gen_terms.py`)   best for: a term bank with questions   weaker at: not evaluated   archive/v2/
  v3  2026-10-22  from BDK (`bf91dc0`, `data/glossary.json`)   best for: drug-list terms   weaker at: not evaluated   current/
  v4-deent  2026-11-15  from DEENT (`450e39f` `glossary_ui.js`: a Glossary tab, "Words in this question" after an answer, and My words; a term that is its capitals only `b7fb866` `gloss_ui.js`)   best for: courses with many unfamiliar terms   weaker at: not evaluated   course copy (`glossary_test.js`); My words is new storage
Evidence: Louis asked for tap-to-define (BDK notes §4).
Used by: MC (v1), PH (v2), BDK (v3), DEENT (v4-deent, its own copy)
Known issues: BDK's MedlinePlus link points outside the course material; decision 3 bars outside content from questions, explanations and tables, and a link is not covered by its wording. **Decision for Louis.** BDK's `loadGlossary` builds a lookbehind pattern (`assets/app.js:655`); where that is rejected, tap-to-define would be missing.
Test: `explain_check.js` `WEIGHTY` table (MC, PK).

## table-recall-drill
Does: recall a course table from written answers, row by row (PH drug ↔ receptor: name the receptor and action, or the drug; PH poisoning table).
Use when: the professor tests a table as a table.
Do not use when: no tables to memorise.
Enable: course.js → features.table-recall-drill = { version: 'v1', table: '<id>' }
Versions:
  v1  2026-10-12  from PH (`5a563f4`, `vRxq()`)   best for: drug-receptor tables   weaker at: not evaluated   current/
  v1-b  2026-10-20  from PH (`96e33bf`, `src/poison_table.js`)   best for: the professor's posted table key   weaker at: not evaluated
Evidence: none recorded.
Used by: PH
Known issues: content-bound; `share/FEATURES.md` notes a kinetics course would replace it with an equation drill of the same shape.
Test: none found.

## standalone-diagram-pages
Does: separate diagram pages built from their own sources, with hashes checked by the main tests.
Use when: a set of diagrams is used outside the drill (PH antidotes, built from a 10/19 chat handoff).
Do not use when: figures belong inside questions.
Enable: course.js → features.standalone-diagram-pages = { version: 'v1' }
Versions:
  v1  2026-10-20  from PH (`28018c7`, `antidotes/`)   best for: one-off diagram sets   weaker at: not evaluated   current/
Evidence: none recorded.
Used by: PH (v1)
Known issues: none recorded.
Test: `exam1-drill/src/test.js` checks the hashes (PH notes §1).

---


## Study tools and layout from DEENT (retro of 2026-12-10)

These were built in DEENT as course files (`src/<name>_ui.js`, listed in `course.js` `files`)
on top of the kit core at `64302e2`; none is a kit module yet. Each is queued in
`review/port-queue.md` Tier 4 or in its core-change list. Source: DEENT `main` `a9158c3`
(read 2026-12-10); the requests quoted are Louis's, as each file's header records them.

## review-next-folders
Does: replaces Weak spots' "What to review next" list with topic folders: a "Weakest now" card (the top topic, its weakest subtopic, Review and Drill), grouping by topic, professor or exam, a three-part bar per row (right, missed or unsure, not tried) with counts in words, and "Too few answers to judge" under 3 answers.
Use when: a course has many topics and the student needs to see what was wrong and right, and what to review next.
Do not use when: a bank is too small for topic-level counts to mean anything.
Enable: course.js → features.review-next-folders = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-07  from DEENT (`ff22a18`, `review_ui.js`)   best for: multi-professor, multi-exam courses   weaker at: not evaluated
Evidence: Louis: "how to see clear what was wrong and right. In top of what topics to review and what exactly about those topics" (DEENT `review_ui.js` header).
Used by: DEENT (its own copy)
Known issues: it replaces a block of the core's Weak spots view (views.js renderGaps) after each render; as a kit change it belongs in the core rather than a module. Stores nothing.
Test: `flow_test.js` in DEENT checks the review list.

## numbers-quiz
Does: "Quiz these numbers" on any table of doses or values in the guides: hides the values, then reveal and self-mark.
Use when: the professor names numbers to memorise (DEENT: Dr. Lam's "MUST KNOW" dose tables).
Do not use when: the tables hold no values to recall.
Enable: course.js → features.numbers-quiz = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-07  from DEENT (`ff22a18`, `numquiz_ui.js`; blur only the values `9303a0e`)   best for: dose tables   weaker at: not evaluated
Evidence: Louis asked for a quick way to test and memorise the dose numbers in the guides' "must know" tables (DEENT `numquiz_ui.js` header).
Used by: DEENT (its own copy)
Known issues: self-marked only; nothing is stored.
Test: none specific.

## practice-modes
Does: a Learn | Exam switch on Topics and in the Quiz. Learn mode starts a topic's quiz with foundation questions (tag-based level), offers "Add harder questions", two hints that cross out a wrong answer, "You may be mixing this up with ..." after a miss, a short "A way in" box after two misses on one concept, and an end-of-set summary. Exam mode is the core's behaviour.
Use when: a bank is written exam-hard on purpose and students find practice discouraging (DEENT: classmates said the quiz made them feel they did not know the material).
Do not use when: the bank has a difficulty field the scheduler already uses.
Enable: course.js → features.practice-modes = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-26  from DEENT (`1e1449f`, `modes_ui.js`)   best for: hard banks   weaker at: not evaluated
Evidence: classmates' report, recorded in DEENT `modes_ui.js` header (2026-11-25); no learning-outcome evidence.
Used by: DEENT (its own copy)
Known issues: stores only the chosen mode (`<NS>:mode` in `localStorage`; new browser storage: Louis's yes under the porter policy); writes no progress or history. The level comes from question tags (hard, case, two-facts, reasoning, reverse, exam-style, numbers), so a course needs those tags. Compare with learn-mode (BDK) before porting, so the two do not overlap.
Test: `modes_test.js`, `modes_check.js` (DEENT).

## topic-hub
Does: "Study this topic" on a topic card opens one page for that topic: 1 Learn (the guide section, the narrated walkthrough, the drawn figure, the tell-apart rows, the reference tables, the drugs), 2 Check yourself (single-fact questions), 3 Challenge (exam-level questions). The pieces are copied from the existing tabs, not rewritten.
Use when: a student studies topic by topic and would otherwise switch between Topics, Guides, Tell apart and Reference.
Do not use when: the course has few reading tabs.
Enable: course.js → features.topic-hub = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-26  from DEENT (`1e1449f`, `hub_ui.js`)   best for: lecture courses with several reading tabs   weaker at: not evaluated
Evidence: DEENT `hub_ui.js` header (to learn one topic a student had to open Topics, Guides, Tell apart, Reference, Diagrams and the Drug list).
Used by: DEENT (its own copy)
Known issues: stores nothing; reads the other DEENT course files (slides, video), so a kit version needs those as options.
Test: `hub_test.js`, `hub_check.js` (DEENT).

## start-screen
Does: a Start screen above the topic list and a shorter tab strip (DEENT: Start, Quiz, Exam sim, Drug list, Guides, More), so a new student knows where to go among many tabs.
Use when: a course has more than about eight tabs.
Do not use when: the core's "Start here" block (#70) is enough.
Enable: course.js → features.start-screen = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-26  from DEENT (`1e1449f`, `start_ui.js`)   best for: sites with many tabs   weaker at: not evaluated
Evidence: DEENT `start_ui.js` header (a new student did not know where to go among 14 tabs).
Used by: DEENT (its own copy)
Known issues: an upgrade of the core's "Start here" (#70) rather than a separate module.
Test: `start_test.js` (DEENT).

## site-search
Does: a Search button in the header ("/" or Ctrl/Cmd+K) opens a full-screen search over the Drug list, Diseases, Reference, Guides, Tell apart, Diagrams, Atlas, terms, Topics and questions.
Use when: a site has more reading than a student can browse.
Do not use when: a small site with one reading tab.
Enable: course.js → features.site-search = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-14  from DEENT (`4903bb6`, `search_ui.js`)   best for: large sites   weaker at: not evaluated
Evidence: Louis: "build the search box" (DEENT `search_ui.js` header).
Used by: DEENT (its own copy)
Known issues: indexes DEENT's own tabs by name; a kit version indexes the core's tabs and asks each module for its own.
Test: `search_test.js` (DEENT).

## try-it-after-reading
Does: "Try it" under a reading paragraph that links a slide: one practice question from the bank on that slide.
Use when: guides are long and the student should practise while reading.
Do not use when: no questions cite the slides the reading links.
Enable: course.js → features.try-it-after-reading = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-05  from DEENT (`342dd94`, `qcheck_ui.js`)   best for: guide pages   weaker at: not evaluated
Evidence: Louis: present the reading so it "gets the student learning instead of just reading" (DEENT `qcheck_ui.js` header).
Used by: DEENT (its own copy)
Known issues: stores nothing.
Test: none specific.

## practice-these-buttons
Does: a "Practice these" button in a guide section starts a drill of the questions that section names.
Use when: guide sections map to slides with questions.
Do not use when: guides are not tied to questions.
Enable: course.js → features.practice-these-buttons = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-15  from DEENT (`4caff86`, `guide_drill_ui.js`)   best for: guide pages   weaker at: not evaluated
Evidence: DEENT `guide_drill_ui.js` header.
Used by: DEENT (its own copy)
Known issues: 48 lines; a good first port.
Test: none specific.

## one-page-layouts
Does: a choice between one question at a time and all on one page, in the Quiz (`topic_list_ui.js`) and on the exam paper (`exam_all_ui.js`).
Use when: the student reviews on a phone and wants to scroll a whole set.
Do not use when: strict exam conditions only.
Enable: course.js → features.one-page-layouts = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-08  from DEENT (`77dd18a` `topic_list_ui.js`; exam paper `59dd25d` 2026-11-16 `exam_all_ui.js`)   best for: phone review   weaker at: not evaluated
Evidence: Louis, from his iPhone: "I don't see an option with answering questions in the topic to scroll and see all the questions" (his design: the layout toggle of his Intro to Pharmacology drill); "The exam sim should have the option of seeing all the questions by scrolling" (DEENT file headers).
Used by: DEENT (its own copy); PH has its own one-page layout (port queue item 21)
Known issues: stores the chosen layout in `localStorage` (Louis's yes under the porter policy); merge with item 21 rather than port twice.
Test: `topic_list_test.js`, `exam_all_test.js` (DEENT).

## diseases-tab
Does: a Diseases tab of condition cards: what to know about each condition, the drugs involved in panels, tell-apart sets and terms, not in table form; filtered by exam.
Use when: a therapeutics course is organised by condition.
Do not use when: the course is organised by drug class only.
Enable: course.js → features.diseases-tab = { version: 'v1' } (proposed name)
Versions:
  v1  2026-11-13  from DEENT (`e88e7fa`, `dz_ui.js`, data from `dz_build.py`)   best for: therapeutics courses   weaker at: not evaluated
Evidence: Louis: "a section that properly map out all the diseases and what's needed to know ... all the drugs involved ... with recommendations" (DEENT `dz_ui.js` header).
Used by: DEENT (its own copy)
Known issues: stores nothing.
Test: `dz_test.js`, `dz_check.js` (DEENT).

## case-dropdowns
Does: a short patient case followed by sentences with a drop-down menu for each blank ("Patient is experiencing [seasonal / perennial / episodic] AR").
Use when: a professor teaches or tests by patient cases with chosen classifications (DEENT: Dr. Lam).
Do not use when: no case format in the course.
Enable: course.js → features.case-dropdowns = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-02  from DEENT (`a267577`, `dd_ui.js`)   best for: case-based therapeutics   weaker at: not evaluated
Evidence: DEENT `dd_ui.js` header.
Used by: DEENT (its own copy)
Known issues: shown in Guides only and not graded; a graded version is a core item type (core-change list).
Test: none specific.

## lecture-video
Does: the professor's recorded portions of a lecture, one button per slide, on the topic hub and in Guides.
Use when: Louis supplies recordings of assigned slides.
Do not use when: no recordings, or recordings that may not be shared on a public site.
Enable: course.js → features.lecture-video = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-02  from DEENT (`c917797`, `video_ui.js`)   best for: assigned-slide recordings   weaker at: not evaluated
Evidence: DEENT `video_ui.js` header.
Used by: DEENT (its own copy)
Known issues: DEENT's `video/` folder is 187 MB of the repository; see the core-change list on site size.
Test: none specific.

## handout-pages
Does: the professor's handout, the document she teaches from by learning objective, as the main piece of her topic pages, connected to her slides.
Use when: a professor teaches from a handout rather than slides alone.
Do not use when: no handout.
Enable: course.js → features.handout-pages = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-06  from DEENT (`bd0b951`, `handout_ui.js`)   best for: handout-led lectures   weaker at: not evaluated
Evidence: DEENT `handout_ui.js` header.
Used by: DEENT (its own copy)
Known issues: stores nothing.
Test: `handout_test.js` (DEENT).

## professor-colours
Does: one colour per professor, the same on every label across the site (Start, reading tabs, Diseases, question tags).
Use when: a course has several professors with separate pools.
Do not use when: one professor.
Enable: course.js → features.professor-colours = { version: 'v1' } (proposed name)
Versions:
  v1  2026-12-06  from DEENT (`dcd0283`, `prof_ui.js`, `prof_marks_ui.js`)   best for: multi-professor courses   weaker at: not evaluated
Evidence: Louis chose the layout "pick the exam, then the professor" and asked for the colours to mean the same everywhere (DEENT `prof_ui.js` header).
Used by: DEENT (its own copy)
Known issues: compare with module-colours (PK) and field-colours before porting; text contrast must be checked on every colour, as field-colours was.
Test: `prof_colors_test.js` (DEENT).

## reading-layout-deent
Does: a set of reading-tab improvements: long table cells as lines and phone cards (`tables_ui.js`), one sentence to a line for long paragraphs (`prose_ui.js`), space between sections (`refsep_ui.js`), "On this page" buttons on long guide sections (`g2nav_ui.js`), landing on and highlighting the part a link points to (`jump_ui.js`), iPad and Mac layout with a pinned tab strip that hides while reading (`wide_ui.js`), Topics bars that count answered and right (`topicbar_ui.js`), the exam facts card on Topics (`topics_ui.js`), a purpose sentence on each drawn figure (`purpose_ui.js`), source captions without transcript codes (`figsrc_ui.js`), wider step-through figures (`figwide_ui.js`), and no working notes shown to students (`clean_ui.js`).
Use when: any course with long reading tabs; most of these belong in the core.
Do not use when: n/a.
Enable: core changes (port-queue core-change list), not a module.
Versions:
  v1  2026-11-08 to 2026-11-27  from DEENT (`77dd18a` tables and jumps; `1949880` wide; `d11622d` exam facts card; `b7fb866` purpose and section spacing; `feb79be` page buttons; `8fe0057` Topics bars and figure sources; `78aad96` wide figures; `1e1449f` working notes hidden; `eeb24f2` one sentence to a line)   best for: phone and iPad reading   weaker at: not evaluated
Evidence: Louis's layout rule of 2026-11-22, "If the information results in a bunch of paragraph tables, always find a better layout and a more efficient design" (DEENT `CLAUDE.md`).
Used by: DEENT (its own copies). The cards, the sentences as points, the "(T)" tag and the section spacing are in the kit as the module reading-layout v1 (2026-12-18), below.
Known issues: `wide_ui.js` (the tab strip's auto-hide) and `prose_ui.js` (lines or bullet points, since `342dd94`, though its header still says nothing is stored) store a setting in `localStorage`; each wraps a core view after it draws, which a core version would not need.
Test: `tables_test.js`, `wide_test.js`, `ux_test.js` (DEENT).

## reading-layout
Does: Guides, Tell apart and Reference drawn for reading, with the course's own words. A table whose cells hold sentences (a cell over 140 characters, two or more columns) is one card per row at every width: the first cell is the card's heading (when the first column holds row names of at most 90 characters; otherwise it is a tile like the others, so a two-column comparison stays side by side), every other cell a tile under its column heading in a colour of its column, up to three tiles to a row on a wide screen and one to a row on a phone, a short Slide or Source column one small line at the foot, a "trap" or "mix-up" column tinted. A table of four or more columns with short cells is cards on a phone (700 px and narrower) and a table elsewhere. A paragraph, list item, `<dd>` or card tile of more than 180 characters with two or more sentences shows each sentence as a point on a thread (DEENT's default "Bullet points" look): a point that opens with a short label shows it in bold, one that continues the point before ("So ...") hangs on an arrow, one that sets against it ("But ...") on a two-way arrow, an example on "e.g."; abbreviations (Dr., vs., e.g., i.e., Fig., a single letter), decimals, the last stop of an ellipsis ("... Then"), a stop, "?" or "!" inside a quotation (curly marks always; straight marks only when the paragraph or tile holds an even number of them, since an odd number means an inch mark or a stray) and a closing aside in brackets do not split; the first point of a paragraph has no connecting mark. The "(T)" mark is a small grey tag reading "said in lecture" (option `tLabel`); a column heading's "(T)" reads the same on its tiles. More space and a rule above each section heading of the three tabs. Stores nothing.
Use when: the reading tabs have tables whose cells are sentences or long paragraphs (MC: 17 of the 38 Guides tables have a cell over 140 characters, 64 paragraphs and list items over 180, 253 "(T)" marks).
Do not use when: the reading tabs are short lists and small tables (nothing would change), or the course marks lecture facts some other way than "(T)" (switch the tag off with `tags: false`).
Enable: course.js → features['reading-layout'] = { version: 'v1' }, with the options `tLabel` (default "said in lecture"), `tables`, `points`, `tags` and `spacing` (each default true) and `minChars` (default 180). No data file: it reads the reading tabs' own HTML.
Versions:
  v1-deent  2026-11-08 to 2026-12-05  in DEENT's course files (`tables_ui.js` `77dd18a` and its sentence cards of 2026-11-22; `prose_ui.js` `eeb24f2`, bullet points and the thread `342dd94` and after; `clean_ui.js` section 4, "(T)" read as "(said in lecture)", 2026-12-05; `refsep_ui.js` `b7fb866`), read at DEENT `main` `0c6a19c` (2026-12-18)   best for: phone reading of long guides and comparison tables   weaker at: not evaluated   course copy (catalogued as part of reading-layout-deent)
  v1  2026-12-18  from v1-deent, on the kit core's markup, done to the tab's HTML before the core draws it (X.reading) instead of after: the cards, the points (without the Lines / Bullet points switch), the tag and the section spacing   best for: MC's Guides, Tell apart and Reference   weaker at: not evaluated   current/
Evidence: Louis's words recorded in DEENT: "If the information results in a bunch of paragraph tables, always find a better layout" (2026-11-22, `tables_ui.js` and `prose_ui.js` headers; Reference and Tell apart were "just a bunch of paragraphs in table format which makes it hard to really focus"); "I don't like excessive paragraph text" (2026-12-04, `prose_ui.js`); the points should "feel more connected" (2026-12-05, `prose_ui.js`). For Medicinal Chemistry on 2026-12-18: "update the wording and reading layout to match and improve like the sites like DEENT". His rule that a transcript fact stays marked, because auto-captions garble drug names, is why the mark is restyled and never removed. No learning-science source was read for this entry.
Used by: DEENT (v1-deent, its own copies); the kit module (v1): none yet (MC is the first course it is meant for).
Known issues: What v1 changes from DEENT: the work is done on the tab's HTML before the core draws it (a parse of the HTML in a `<template>` and back), so the page has its final height when the core scrolls to a jump's target or puts Back's position back (DEENT wrapped `show()` for that, which modules may not do); the HTML is returned unchanged, character for character, when nothing in it is changed. A card table keeps its table semantics for screen readers (roles table, row, columnheader, rowheader, cell; the header row stays in the page but off screen) and the label above each tile is drawn with empty alternative text (`content: ... / ""`), so a screen reader reads the column header once (in a browser without that syntax it may read the label twice); a split `<p>` is a list (`role="list"`, its points `listitem`); the tag's brackets are off screen, so a screen reader and a copy read "(said in lecture)". New in v1: a first column that is content rather than row names becomes a tile; a Slide column counts as the source line only with a short heading and short cells; an empty cell is left out of a card as a dash is (both off screen, not display:none, so they stay in the table and the cells after them keep their column headers for a screen reader); a column heading's subscript and superscript digits keep their place in the tile's label (-NH₂); a stop inside a quotation (curly, or straight when the marks pair up), the last stop of an ellipsis and a closing aside in brackets do not split; "(T)" inside a figure token's caption is left as written; colours are the core's variables only (the tiles use --accent, --warn, --ok, --yen, --at-o, --at-x; the trap tile --bad and --bad-bg), so the theme module's dark values apply, where DEENT's tiles had fixed light colours and no dark trap tile. Not ported: DEENT's Lines / Bullet points switch (it stores the choice in `localStorage`, `<ns>:proseLayout`; new browser data waits for Louis's yes, decision 10), its long cells authored as lines (`.ln`, `.nt`: DEENT's own markup, which MC's tables do not have), the transcript codes `T@...` hidden (MC's reading tabs carry none), the deck codes read as deck names, the topic pages' copies of the guides (the kit has no topic pages yet), and the other parts of reading-layout-deent. "(T)" in a heading or a `<summary>` is left as written (the core's jump list and exam-groups' row headers are built from headings); inside explain-it's step (`.xi`) nothing is split or tagged, so its answers keep "(T)" as written. A table with a rowspan, colspan, caption, footer, nested table or no header row stays a table. A wordy table with few rows and a long heading cell may read better as a table; a sentence that ends in a single capital letter ("vitamin D. Next") is not split. The parse adds a little time to the first drawing of a tab (in jsdom on MC's Guides, about 0.4 to 0.5 s; not measured in a browser); the result for the last three tabs handled is kept in memory for the page (not stored), so drawing a tab again after a tab switch, a jump or Back costs nothing. Keeping a quotation whole leaves a long professor quote as one point (on MC's Guides at clean-wording `53f7ba6`: 42 elements split into 95 points, where splitting inside quotations gave 64 into 168).
Test: `features/reading-layout/current/test.js`: without a browser, every colour of the stylesheet is a core variable and the code names no browser storage; on scratch copies with MC excerpts (guide, tell and reference at `09cac9c`) added to each tab, against the same copy with the module off: the same text, ids, rows and elements on each tab and on the fixture; at 390 px the card table (header row hidden, labels, heading, source line, tiles stacked inside the screen, table roles), a column heading's "(T)", the four-column table as phone cards, the comparison as two labelled tiles, the colspan table left as a table, no sideways scroll, the list item split into 4 points with its quotation whole, the "What he said" tile with straight-quoted passages split only outside them (3 points) and its one-sentence neighbour left whole, a straight-quoted passage with a "?" inside kept whole, an odd number of straight marks not read as quotations, an ellipsis not ending a sentence, no connecting mark on a first point, "(T)" in a figure token's caption left as written, the seven-column table's empty cells off screen but not display:none, a one-sentence item and a short `<dd>` left as they are, a `<dd>` of two points with its bold label, the tag (12 px, dim colour, brackets off screen, 8 in the fixture, none left outside headings), abbreviations (i.e. included), the list roles, a short paragraph returned as written, the space above a Reference heading; each tab drawn again the same, the HTML handled twice the same, a jump to a card's row landing and staying, nothing stored, colours in light and dark; at 1024 px tiles side by side and the four-column table a table; with the module off nothing changed; the options `tLabel`, `points`, `tables` and `spacing`.

## Process features (scheduled tasks and agents)

These are routines and agent definitions rather than page modules. They go to
SKILL.md (Mode 5) and `core/agents/` (proposed), and are listed here so they are
not lost.

- **daily-material-check** (PH, PK): lists new Drive files each class morning and never ingests. PH `share/PORTING.md` §6; PK ran 2026-10-18 to 10-27 at 06:52 America/Chicago (PK notes §3). Known issue: PK's task was created without the Drive connector (PK notes §2).
- **daily-polish with simulated students** (PH `3536d71` (branch), 2026-10-26): a daily practice paper and click-through by simulated students. Known issue: the paper showed the correct answer as option A on 28 of 40 questions until options were shuffled (`2395ea7` (branch), 2026-10-30).
- **daily-review** (BDK, task `trig_01VZfFupWhJzsgL7Q4f7mU2a`, `docs/daily-review.md`): reviews pages for errors daily. Known issue: the 2026-10-30 run had no write access and did no review; no run has logged to `reviews/LOG.md` (BDK notes §2, §5).
- **agents**: PH six (`share/agents/*.md`), PK three (`.claude/agents/`).

## Content patterns (rules for SKILL.md, not modules)

- Verbatim polls and quizzes under `sub:"verbatim"`, exempt from the option-length rules (PH `e7c0b61`, 2026-09-29).
- "Why" question banks that ask the reason behind a concept (PH `63baf64`, 121 questions per PH notes §1).
- Problem sets kept in the professor's original wording and numbers, with changed-number practice as an extra (PK, Louis's answer of 2026-10-21).
- Source order for conflicts: her worked solution, her correction in lecture, the slide, then the textbook (PK `src/BANK_SPEC.md` line 18, `30ab70b`); transcript first, then slide, then reading as discussed (PH `share/FEATURES.md`). These two orders differ and need one rule. **Decision for Louis.**
- Citation by slide title when a deck has no page numbers (MC `src/README.md:394-401`; PH `share/FEATURES.md`).
- The explanation standard: concept block opens on the subject, sectioned `teach`, each wrong option names the misunderstanding by category (MC `claude/drill-explanation-standard.md`, per MC corrected notes §1).
- A figure must not carry its own answer in an `aria-label` (MC `FG`/`FGQ`).

## Planned, not built

- **report-a-problem** (capability 6): a button that opens a GitHub issue on the course repo, off by default. No drill has one (searched for `issues/new` in all four, 2026-10-31).
- **cross-course-review** (capability 3): earlier courses' questions at a low rate. Not built.
- **goodnotes-coverage** (capability 4): objectives written up, drilled, or neither, from Goodnotes PDFs in Drive. Not built.
- **listen-to-the-working** (PK `notes/WALKTHROUGHS.md` line 108): proposed, not built.
