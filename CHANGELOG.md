# Changelog

Dated kit changes, newest first.

## 2026-12-21 (slide-viewer v1: DEENT's slide links and slide viewer as a module, for Medicinal Chemistry first)
- `features/slide-viewer/` (new): module v1, ported from DEENT's course files (read at `fe463ba`: `slide_ui.js`, `slide_peek_ui.js`, `slide_explain_ui.js`; catalogued as source-page-viewer v2-deent, port queue item 32) onto the kit core's hooks (X.rendered, X.api). After a question is answered, "slide N", "slides N, M" and "slides N–M" in its option explanations, concept box and source line open that slide of the deck the source line names (the course's `SLIDE_DECKS` with `match` strings); a card under the source line shows the first linked slide's picture, number and title; the viewer has the deck, "Slide N of P", the picture, Previous and Next, "Open full size (new tab)", Close (Escape and Close return focus to the link or card), and "What this slide teaches" from `SLIDE_EXPLAIN`. Pictures are `deck/<deckId>/NN.webp` beside the page. The build step refuses unknown keys, pages outside a deck and markup in text. Off unless a course names it in `features`; a course without `SLIDE_DECKS` is unchanged; nothing is stored; touches no core file, no other module and no course data.
- What it does differently from DEENT: the deck comes from the course's match strings, not DEENT's own parser (its deck short names, two "Sun" decks, page-cited deck, handout pages, printed slide numbers, cited-to-clean page map); only what follows an answer is linked, not the reading tabs; the viewer is a centred dialog, without DEENT's movable and dockable window, which stores its place in the browser (new browser data waits for Louis's yes).
- `features/ci-combinations.txt`: slide-viewer with formulas-in-text, wrong-number-diagnosis and structure-atlas (the other modules that draw inside an answered question's explanation). `FEATURES.md` slide-viewer (new) and source-page-viewer (points to it), `features/README.md`, `review/port-queue.md` item 32.

## 2026-12-18 (reading-layout v1: DEENT's reading layout as a module, for Medicinal Chemistry first)
- Louis asked on 2026-12-18 for Medicinal Chemistry to "update the wording and reading layout to match and improve like the sites like DEENT". `features/reading-layout/` (new): module v1, ported from DEENT's course files (read at `0c6a19c`: `tables_ui.js`, `prose_ui.js`, `clean_ui.js` section 4, `refsep_ui.js`) onto the kit core's markup. In Guides, Tell apart and Reference: a table whose cells hold sentences becomes one card per row (tiles labelled with their column, side by side on a wide screen, one under the other on a phone, the Slide column a line at the foot); a table of four or more columns becomes cards on a phone; a paragraph, list item or tile of more than 180 characters with two or more sentences shows one point per sentence; "(T)" shows as a small grey "said in lecture" tag (option `tLabel`; the mark stays, only its look changes); more space above section headings. Off unless a course names it in `features`; touches no core file, no other module and no course data.
- What it does differently from DEENT: it works on the tab's HTML before the core draws it (X.reading), so a jump, Back and the place after a reload land where they should; it keeps table semantics for screen readers; colours are the core's variables, so the theme module's dark mode applies; a first column that is content rather than row names becomes a tile; a stop, "?" or "!" inside a quotation (curly marks; straight marks when the paragraph or tile holds an even number of them), the last stop of an ellipsis ("... Then") and a stop before a closing aside do not split; a dash or empty cell is left out of a card off screen rather than with display:none, so later cells keep their column headers for a screen reader; "(T)" inside a figure token's caption is left as written; the last three tabs handled are kept in memory for the page, so a tab switch, jump or Back does not parse the tab again. Not ported: DEENT's Lines / Bullet points switch, because it stores the choice in the browser (new browser data waits for Louis's yes).
- `features/ci-combinations.txt`: exam-groups, explain-it and reading-layout together (the other modules that change the reading tabs). `FEATURES.md` reading-layout (new) and reading-layout-deent (points to it), `features/README.md`.

## 2026-12-18 (Exam filter on Topics, and the exam line follows it; Louis's yes on 2026-12-18)
- Louis asked on 2026-12-18 for Medicinal Chemistry to filter by the exams taken in the course. `core/views.js`: the filter bar on Topics gains an Exam row (All, Exam 1, Exam 2, …) when the course's lectures (course.js `lectures[].exam`) name more than one exam; a question belongs to the exam of its lecture, and the row works with the Professor, Weighting and Question type rows like they work with each other (topic list, Start practice, the passes). Clear filters clears it too. Courses whose lectures name one exam show no Exam row, as before. Nothing is stored.
- `core/test.js` section 10 checks that each exam chip selects only questions of that exam and that All leaves out nothing.
- Louis asked on 2026-12-18 that the exam line at the top of Topics follow the picked exam. `core/views.js` `pickedExamInfo`: with one exam picked, the line shows that exam's name, question count, minutes, date and note from the course's optional `examInfo` (course.js, keyed by exam number; an entry `{exam:'<id>'}` takes those details from that entry of `exams`), then that exam's share of the question bank. A detail `examInfo` does not give is left out, never filled in from another exam. With All picked, or in a course with no Exam row, the line is as before.
- `core/test.js` section 10 also checks the line for each exam with and without `examInfo`, and an entry that names an exam of `exams`.
- Review fixes: "Everything" with an exam picked is a set the student chose, not the broad adaptive session (so a retried question stays in that exam); exam numbers are compared as text, so `1` and `'1'` make one chip; the line's numbers and every filter chip's value and label go through `esc()`; the countdown stays on the line when the picked exam's `examInfo` entry names the active exam. `template/course.js` documents `examInfo`. Test 10 checks the broad/chosen split.

## 2026-12-18 (design polish from the Impeccable and emil-design-eng skills)
- Louis said yes on 2026-12-18 ("Yes add it") after a Medicinal Chemistry preview of four changes the two design skills recommend. `core/shell.html`, one new block at the end of the styles:
  - Phone header on one row (under 620 px the course title and a long profile name shorten beside the theme picker and Switch), as DEENT did on 2026-12-16.
  - Drawn arrows (one SVG chevron as a CSS mask) in place of the ▸ and ▾ text characters on topic rows, the Home Screen card, the reference list and the More tab. The More tab's arrow span is now empty in `core/views.js` and drawn in CSS, so the theme test no longer reads a text character against the drawn shape; in forced-colours mode the arrows use the system text colour.
  - Boxes that had a coloured stripe down one side (What's new, the Home Screen card, select-all notes, citations, missed questions, Atlas notes) become fully outlined boxes with a light tint. The tinted border colours use `color-mix()` only inside `@supports`, so browsers older than Safari 16.2 keep a plain outline.
  - Buttons, chips and answer options shrink to 97 % while pressed (160 ms ease-out), only when the reader's device does not ask for reduced motion.
- No question, saved progress or setting changes.
- Third review: with the theme module on, the header's right-hand controls (name, theme menu, Switch) are about 300px wide and cannot shrink, so at 320px a long name pushed Switch past the edge. Now the name shortens to 5em at 430px and below, and below 380px the course title takes its own row again (as before this change), with the controls on the right as before.

## 2026-12-18 (explain-it v1: an Explain it step for guide sections)
- `features/explain-it/` (new): module v1. At the end of a guide section named in the course's `EXPLAIN_IT`, an Explain it step: question cards answered out loud or in the student's head, Reveal (a model answer that explains the why, its parts to tick, Forgot / Partly / Knew), Learn it first (the answer, then hidden and asked again), Connect two ideas cards, a tally of the ratings, and two buttons that copy a starter line for Claude in Chrome and a prompt for the course's Claude project built from the cards not rated Knew. Off unless a course names it in `features`; stores nothing; touches no core file and no other module.
- The build step refuses an entry or card with a missing field, a section named twice, a tag or entity in a text field (the text is plain and escaped), or options of the wrong kind. `ci/oncourse.js` puts the test's fixture (Medicinal-chemistry's CYP3A4 cards) on the course's first guide section.
- `FEATURES.md` explain-it, `features/README.md`.

## 2026-12-16 (structure-atlas v2: a board's button says it is open as soon as it opens)
- `features/structure-atlas/current/structure-atlas.js`: a board's button set `aria-expanded` only on the board's `toggle` event, which comes a task after the board opens. In the WebKit run with every module on, a board opened by a jump was read in between (open, `aria-expanded="false"`). The button now also follows the board's `open` attribute as soon as it changes.

## 2026-12-16 (structure-atlas v2: DEENT's Atlas as a module)
- `features/structure-atlas/` (new): module v2, ported from DEENT `955e7ba` (`src/atlas_ui.js`, `src/mol_ui.js`, `src/exfig_ui.js`; port queue item 41). On the core's Atlas tab it adds DEENT's tile layout (priority badge, deck page and exam, citations moved to Sources, Also in the lecture, Compare structures, Deeper understanding), the study controls (Show reference-only, Hide key features), folders by deck and exam, a structure drawn inside a reading tab, and "See it on the structure" after an answer. Off unless a course names it in `features`.
- It keeps two settings in the browser under the course's namespace, `<ns>:atlas:ref` and `<ns>:atlas:shade` (DEENT used the fixed prefix `phar4346-atlas:`), written only when the student presses the button. That is new browser storage, so the pull request waits for Louis's yes.
- Course-side tools beside the module: `gen_atlas.py` (RDKit drawings, `atlas.js`), `gen_exfig.py` (`exfig.js`) and `verify_pubchem.py` (each SMILES against PubChem and ChEMBL), with the decks, defaults and course name moved from DEENT's code into the course's `atlas_data.json`. The build never runs them.
- The build step checks the course's data with DEENT's `atlas_check.js` rules 1 to 5 and 7, read from each item's `meta`: the PubChem check date, a passing status, the PubChem CID, the ChEMBL id where the item is exact or was cross-checked with ChEMBL (`verify_pubchem.py --merge` now writes `chembl_checked`, since stereo-unspecified and tautomer can come from PubChem alone; data without the field, as DEENT's, is held to DEENT's rule), a note where not exact; no excluded item as a tile; each comparison two different drawings of two different structures (the canonical isomeric SMILES `gen_atlas.py` records for each) on an item with a lecture drawing; a question's drawing that names its answer nowhere (labels, titles, ids, class names, text); no question showing, comparing or (through two or more options the core draws side by side, names resolved in `FG`'s order as the core's `fgKey` does) drawing a reference-only or unverified structure; no scored question showing or comparing a structure off the assigned pages. Each rule has a refusal test. On DEENT's own data at `955e7ba` it refuses 10 questions whose options the core would draw beside a reference-only structure (`FEATURES.md` structure-atlas, Known issues).
- The tools stop with a sentence instead of a traceback on a missing field or an option without its value; `gen_atlas.py` refuses a `<` in a tell (plain text), a Deeper understanding source that is not `https:`, an excluded item that is a tile and a lecture drawing that is the item's own structure written another way, and writes the check date only when `pubchem_checked` is true; `verify_pubchem.py` refuses a `chembl_id` that is not `CHEMBL` and digits before any query, quotes the name it looks up whole, marks an item PubChem or ChEMBL answers HTTP 400 as `not-checked` and checks the rest, and replaces `atlas_data.json` on `--merge` only once the new file is whole.
- The Atlas's two buttons keep one label each and say their state with `aria-pressed`; a stored setting other than "1" or "0" reads as the default; a board in a folder keeps its `h3` heading, which holds the button that opens it; links that open a new tab say so.
- `features/structure-atlas/ci/oncourse.js`: the module's CI course, from the test's fixture (DEENT's data cut to 9 structures), its two reference-only structures included. It needs the `core/ux_test.js` change of kit pull request #120 (test only), on which this pull request is based.
- `FEATURES.md` structure-atlas (v1 recorded as the core's own Atlas; the v2 line, Enable, Evidence, Known issues, Test), `features/README.md` (the module and its tools), `review/port-queue.md` item 41, `coordinator/improvements.json` `rdkit-atlas-generator` (awaiting-approval), `atlas-study-controls` (awaiting-approval, #118) and `structure-priority-tiers` (still evaluating; the check half in #118). No change to `core/`, `template/` or another module.

## 2026-12-16 (exam-groups v2: readable with the theme module's dark colours)
- `features/exam-groups/current/exam-groups.css`: with the theme module on and dark colours showing, the pressed exam button's text was white on the light dark-mode accent (2.26 : 1) and a professor's name in the third to eighth colours was dark on the dark paper (2.54 : 1); the kit's check run with every module on (theme's contrast scan) found both. The pressed button now takes dark text and those six colours lighter values (7 : 1 or more on the dark paper) through CSS `light-dark()`, which follows the page's color-scheme; only the theme module sets a dark one, so a course without it, on any device, is unchanged. A browser without `light-dark()` keeps the light colours.

## 2026-12-16 (exam-groups v2: a second review's notes; still "Port (incomplete)")
- `features/exam-groups/current/exam-groups.js`: without the switch, a jump from another tab into a closed exam opens that exam as well and leaves every other exam folder as it was (stored, else open only for the default exam: Back's, the stored pick, else the active exam's), where before the active exam's folder closed. Professors' colours cycle through eight distinct ones in course.js `professors` order (before, every professor after the fourth had the third colour). A row with no section id gets a Back key of its own (its place among the tab's sections). The reading hook folds HTML an earlier module changed only when it still holds at least half of the tab's own ids, so a part of a tab is left as it is. The api has `colour(prof)`.
- `exam-groups.css`: the professors' folders stand two to a row when the exam's folder is at least 900 px wide (a container query on the folder's own width) instead of on a screen from 1100 px, which on a kit page (`main` at most `--maxw`, 860 px) gave two columns of about 400 px; on a kit page they now stay in one column unless a course widens the page. Four more professor colours.
- `test.js`: the folders in one column while the exam's folder is under 900 px wide, and two to a row with the page widened at 1280 px (Across professors and a folder with a row open the whole width); eight distinct professor colours, then the first again, and each folder wearing its professor's; a jump into a closed exam without the switch leaving the other exam folders as they were (with nothing stored, and as stored); the reading hook on a part of a tab and on a whole tab changed by an earlier hook.
- `FEATURES.md` (Does, Known issues: the 900 px folder width and what it needs, the colours, a section heading inside a row's `<summary>` reached differently by screen readers' heading navigation; Test), `features/README.md`, `module.json` `does`.

## 2026-12-16 (exam-groups v2: an independent review's findings fixed; still "Port (incomplete)")
- `features/exam-groups/current/exam-groups.js` and `.css`: inside a professor's folder each section is now a closed row whose header is its heading (DEENT's rows), so the folder opens on a short list of headings; an "Across professors" row names its professors under its heading, in course.js `professors` order (as is the folder's own line); from 1100 px the professors' folders stand two to a row (DEENT). A jump, the jump list, a link, Back and printing open or put back the rows as they do the folders; a jump to a `<section>` whose heading became its row's header lands on the row. The professor folder's "Open"/"Close" and the rows' are drawn in elements hidden from screen readers; each exam button's accessible name is "Exam 1, Mon 11/09" (name and date apart); the Exam N button of the earlier-exams note moves the focus to that exam's button in the switch; in print, the exam folders' headers are printed as the exams' headings.
- The stored exam pick (`<ns>:readExam`) is now `{tab: {exam, active}}`: a pick made under another course.js `activeExam`, or stored in DEENT's shape `{tab: number}`, is not used.
- A professor that course.js `professors` does not list, named in an entry or as a lecture's `prof`, is refused by the build step (and reported by the module). A top-level heading between sections that starts none (`stray`) and an entry whose id starts no section (`unused`) are reported, and the module's test fails on a course's page on either. The ids the core gives `<h3>`s with none are counted with the `<!--DIA:key-->` figures put in, as the core counts them, in the module and its build step.
- `ci/oncourse.js`: adds the fixture's professors to the check course's `professors`. `test.js`: the checks for all of the above; storage checked by attributing each write to the module's own code across reloads and by the keys new in localStorage; resolve of lectures across two exams; two more build-step refusals; its header comment says what is checked.
- `FEATURES.md` (Does, Enable, Known issues with what is still left out of DEENT's copy and what a student sees, Test), `features/README.md`, `module.json` `does`. Still left out, so the pull request is "Port (incomplete)": the Diagrams tab's exam folders, DEENT's Topics exam folders, the wrapping of the core's `placeAnchor`, the professor card's initials badge. No change to `core/`, `template/` or another module; no course repository changed.

## 2026-12-16 (feature module exam-groups v2: reading tabs in exam folders, then professor folders)
- `features/exam-groups/current/` (new): the module, ported from DEENT's `src/examfold_ui.js` (DEENT `955e7ba`, read-only). Guides, Tell apart and Reference are drawn as one folder per exam (the exam being studied open) and, inside each exam, one folder per professor; a row of exam buttons shows one exam at a time. Which exam and professor each section belongs to comes from the course's own data: a data file declaring `EXAM_GROUPS` (section id to lecture id, or exam and professor) and course.js `lectures`, `exams`, `professors` and `activeExam`, in place of the maps DEENT typed into its file. Off unless a course names it in course.js `features`; a course that does not builds as before.
- It stores, on the device only and under the course's namespace: `<ns>:readExam` (the exam picked with the buttons) and `<ns>:readExamOpen` (the folders the reader opened or closed). This is new browser data, so the pull request waits for Louis's yes before it is merged, and switching it on in a course is a separate decision.
- `features/exam-groups/current/test.js` (checks on the course's own page, and on scratch copies with DEENT's sections, exams and professors), `ci/oncourse.js` (switches it on in the kit's check course) and `ci/deent_fixture.js` (writes the test's fixture line from a DEENT checkout).
- `FEATURES.md` (exam-groups: a v2 line marked `current/`, the Enable line, Known issues and Test), the modules table in `features/README.md`, and `review/port-queue.md` item 37.
- Louis asked for the feature for his Renal course on 2026-12-16 ("One folder per exam and when each opens it has the specific professors split up. I would use the DEENT REPO as a good reference."). No change to `core/`, `template/` or any other module; no course repository changed.

## 2026-12-16 (Atlas "e.g." label readable in dark mode)
- `core/shell.html`: the Atlas example label (`.ateg .ateglbl`, the words "e.g.") no longer fades to 70 % opacity; it is set upright instead, so it still stands apart from the italic example after it. Faded, it read at 4.24 : 1 in dark mode on Medicinal Chemistry, below the 4.5 : 1 that the theme test requires, and the theme job on that course failed on main from 2026-12-16 (run 49848475033). Light mode reads better too. The template course has no Atlas examples, so its jobs never showed it.

## 2026-12-16 (theme: ready to switch on; design check fix 7)
- Louis chose to turn on dark mode on 2026-12-16 ("Turn on dark mode", in the design-check thread), after the choice told him that a picked Dark can flash light for a moment on reload (known limit T1, which still needs the core change B5 of #30). The module comes out of draft with T1 as a documented known limit.
- `features/theme/current/theme.css`: dark values for main's design-check changes: the keyboard focus outline (#86AEEC, 6.5 to 8.4 : 1 on the dark backgrounds; the core's #1F4E99 is about 2 : 1 there), the chosen-not-graded exam letter (`.opt.exsel .k`, white on the dark accent was 2.26 : 1, now 8.38 : 1), the top edge of the sticky Next bar, and a 44 px, 16 px header picker on phones.
- `features/theme/current/test.js`: the dark contrast scan also covers an exam paper with an answer chosen and the open More menu.

## 2026-12-16 (ux_test: the Atlas count check reads the count before it hides a tile)
- `core/ux_test.js` section 5, test only: "the count leaves out a tile hidden by a class" now reads the Atlas count just before it hides a tile and expects one tile fewer, the same total and the same words after it. Before, it expected "N-1 of N structures" outright, which a course whose own controls already leave tiles out cannot read: with structure-atlas v2 on (kit pull request #118), reference-only tiles start hidden and the count reads "N-3 of N structures · 2 reference-only hidden". An Atlas that shows every tile, as the template's does, must still read "N structures" before and "N-1 of N structures" after, so the template course is checked exactly as before; a count of "S of N" with nothing after it to say what else is hidden fails, as it did. No page code changes.

## 2026-12-16 (design check: phone layout fixes 1 to 6)
- Louis picked all seven fixes of the design check of 2026-12-16 ("Make all seven"; page "Drill site design check"). This entry holds fixes 1 to 6 in the core; fix 7 (dark mode) is the theme module, port queue item 5, handled on its own.
- `core/shell.html`, `core/views.js`: (1) the answer screen on a phone: an option's explanation starts beside its mark, its figure on the line below, the concept box reads in the page's font, and Next question with the buttons beside it stays on screen (`overflow: clip` on the card where supported); (2) the tab strip keeps Topics, Quiz, Exam sim, Guides and Atlas or Diagrams, the other tabs go under a More menu that marks and names the view shown (`navArrange`; `course.js` `tabs.main` names other main tabs, `tabs.more: false` keeps the old strip); (3) filter chips, Start buttons, small buttons and Switch 44 px tall on screens up to 620 px, tags, counts and labels no smaller than 12 px, the keyboard ring dark blue `#1F4E99` (8.0:1 on white) on the page and light blue on the dark bars; (4) `--ok` `#17763F` (5.1:1 on its pale green) and `--warn` `#8A5300` (5.8:1 on its pale amber); (5) a topic's line on Topics shows its `label` when it has one, its `cite` otherwise; (6) What's new is one line (heading, date, count, Got it) until it is opened.
- `core/features.js`: a module's tab is put before the tab it names wherever that tab sits, the strip or the More menu.
- `core/check_lib.js` `tab(page, v)`: opens a tab as a student does (through More when it sits there); the browser checks and module tests that clicked a tab use it. `core/ux_test.js` section 6 checks the new layout at 390 and 360 px; section 3 measures More when the tab opened last sits in its menu.

## 2026-12-10 (the first switch-on of a feature with approved storage)
- `skill/SKILL.md` and `skill/installed/SKILL.md`: the first time a feature whose storage Louis approved is turned on in a course, the ask tells and shows him in plain, easy-to-read words what it will do for the site and how it helps him study, with a `/preview/` example (Louis, 2026-12-10).
- `review/standing-autonomy-2026-12-10.md` §4: his words. `review/decisions-2026-12-10.md`: that condition, and the storage report (#66) added as a record.

## 2026-12-10 (Louis's working rules and his decisions on the waiting approvals)
- `skill/SKILL.md`: "Louis's working rules for every drill": features chosen from each course's material and exams; what runs on its own and is reported weekly; what asks him first, with a `/preview/` example and pros and cons for content changes and for removals or whole-site redesigns; research only when needed; an outside-view message he sends himself. Mode 1 step 3, Mode 2's design check, Mode 5, Publishing, Mode 7 step 2 and the recommendation method follow it.
- `skill/installed/SKILL.md`: the rules section rewritten to match; Louis reinstalls it from a review card.
- `KIT_DESIGN.md` (decisions 1, 6 and 10), `CLAUDE.md` and `coordinator/RUN.md` (the weekly summary) widened to match. Unattended runs may now change a live site for the "decides on its own" list.
- `review/standing-autonomy-2026-12-10.md` (his words) and `review/decisions-2026-12-10.md` (his answers to the decision sheet, A1 to C4, and what is held).

## 2026-12-10 (the installed skill loads this kit's skill)
- `skill/installed/SKILL.md` (new): the proposed installed `exam-drill-builder` skill. It attaches the kit, reads `skill/SKILL.md` from `origin/main` at the start of every session, and keeps Louis's standing rules. It replaces the installed version that still pointed new courses to `exam-drill-template/` in Medicinal-chemistry, a folder no longer on that repository's `main` (read 2026-12-10). Louis chose this fix on 2026-12-10 ("Yes do that please", to the proposal to update the drill skill first).
- `skill/SKILL.md`: a note on the installed copy; "harvest <course> into the kit" starts Mode 6; reuse before building (search the catalog, the modules, the improvement registry and the other courses first; a feature built in a course before an exam is recorded in `coordinator/improvements.json` the same session); the kit-update run is described as weekly, Thursday 11:47 PM Central, as `coordinator/automations.json` records (it said every day at 2:47 AM).

## 2026-12-10 (retro: DEENT's features catalogued and queued)
- `FEATURES.md`: DEENT added to the course list; DEENT version lines on most-likely-stars, source-page-viewer, glossary, recorded-narration, guide-walkthroughs, exam-groups and structure-atlas, and a note on drug-list-tab; a new section with 14 entries built in DEENT as course files (review-next-folders, numbers-quiz, practice-modes, topic-hub, start-screen, site-search, try-it-after-reading, practice-these-buttons, one-page-layouts, diseases-tab, case-dropdowns, lecture-video, handout-pages, professor-colours) and reading-layout-deent. Source: DEENT `main` `a9158c3`, read-only.
- `review/port-queue.md`: Tier 4, items 27 to 44 from DEENT (numbered after #107's proposed 22 to 26); the core-change list gains the reading-tab speed fix, review folders and the Start screen, the reading layout, graded case drop-downs, four small core fixes, DEENT's edits to nine core tests, and page and site size.
- `coordinator/improvements.json`: `core-reading-tab-speed` and `site-size-budget` (proposed, high).
- `COURSES.md`: DEENT's features line (core `64302e2`, 50 course files, the retro).
- Louis asked for this on 2026-12-10 ("Okay do that", to the proposal to review DEENT and add its features to the kit's catalog and queue). No code changed; no course repository changed.

## 2026-12-10 (records: two merged items no longer shown as waiting)
- `coordinator/improvements.json`: `blank-item-type` and `drug-list-persistent-outcomes` are `adopted`. Both merged on 2026-11-09 (kit pull requests #97 and #92) and still read `awaiting-approval`.
- `review/port-queue.md`: item 23 (drug-list-tab v2) is done (#92). The core-change list no longer names fill in the blank (#97) or a paper for pools with `marks:null` (`core/nullexam.js`, 2026-11-01) as open; a closing line records both.
- Louis asked for this cleanup on 2026-12-10 ("Okay do that", to the proposal to correct the records). No code changed.


## 2026-12-04 (port queue: a core change moved off the porter's list)
- `review/port-queue.md`: "Core changes found by the assessments (not nightly)" now lists tidying a professor's quoted words in question fields and course pages (Intro-Pharmacology `tidyQuoted`, `tidyHtml`). The porter's scope check of 2026-11-09 (PR #15, comment 6734123022) found that neither is part of the short-answer and graphs source, and that the kit's core draws question fields. Louis approved the move in the porter session on 2026-12-04 ("Do everything you recommend needs to be done", after the porter's list named this proposal). No code changed.

## 2026-12-04 (APC is a reference course; five starter features queued)
- `coordinator/improvements.json`: five entries from APC (rx case cards, guide layout pieces, topic order, SBAR practice, colored-chart cases), status proposed, each a starter that the course improves and the kit then upgrades. `review/port-queue.md` Tier 5 items 45 to 49 (proposed as 22 to 26; renumbered on 2026-12-10, because 22 and 23 were already used), status pending. `COURSES.md` and `coordinator/courses.json`: APC recorded as a reference course (Louis, 2026-12-04); the kit session does not edit it. No course changes; nothing switched on.
## 2026-12-04 (short-answer-graphs: the last open item moves to the core-change list)
- Port queue item 20 (`short-answer-graphs`): the source's tidying of its questions' quotes, notes and explanations (`tidyQuoted`) and of page text (`tidyHtml`) is not part of this feature's source (scope check of 2026-11-09, PR #15 comment 6734123022). Louis approved moving it to the list "Core changes found by the assessments (not nightly)" in the porter session on 2026-12-04. No module code changed. The draft stays a draft: each question's `fg` figure is left out (C15, kit PR #30), and `DB.sa` (typed short answers) is new persistence that waits for Louis's approval.

## 2026-12-02 (coordinator records: DEENT Exams 2 and 3 are published)
- `coordinator/courses.json`: DEENT's Exam 2 (Mon 11/16) and Exam 3 (Mon 11/23) are recorded as published with their site ids; source: DEENT `CLAUDE.md` (read 2026-12-02). `coord_test.js` keeps its logic tests on the 2026-11-06 state (a clone with those two exams planned) and the dashboard row test follows the new record. Not changed: DEENT's question counts, kit pin, `inDevelopment` list and the kit-update pause, which are still the 2026-11-06 records and wait for a coordinator run to read them.

## 2026-12-02 (coordinator: queue every reusable feature it notices)
- `coordinator/RUN.md` step 3: besides recording improvements, a run queues every recorded reusable feature or upgrade as a `review/port-queue.md` entry (no per-run cap) with an evaluation plan; the Kit feature port task builds them; the Kit update run may trial one in a course's `/preview/` and compare it with the live page; publishing or a study-behaviour change waits for Louis. A run opens nothing in a course repository, writes no retrospective on its own, prepares no core, storage, import, recovery or scheduling change, and switches nothing on in a live course (Louis, 2026-12-02: "Lets do your recommendation"). The scheduled task "Kit coordinator weekly" (Thursday 7:13 PM America/Chicago) is recorded in `automations.json`.

## 2026-11-09 (fill in the blank: the near-miss note)
- Fill in the blank: the note under a near miss no longer says "Close: check the spelling", which was wrong for real other terms one letter apart (IL-17RA for IL-17A, cystine for cysteine; found by the DEENT session). It now says "Not accepted: it is close to an accepted answer. Check the exact term."; with `blank: {typo: 1}` a counted slip says "Counted as right: one letter differs from an accepted answer. Check the spelling." A text that another blank item accepts is plain wrong with no note in both modes (the set of every blank item's normalized answers is built once per page). Grading is unchanged otherwise.
- `blank_test.js`: a passing standalone run leaves no scratch folder (the copies that did their job are removed at once; a failing run keeps them and names them). The test's paper check counts what each pool can hold when numeric and matching items take slots.

## 2026-11-09 (fill in the blank)
- New core item type `type:'blank'`: the student types the missing words; `accept` lists the right answers, the first one shown. Grading ignores case, spaces at the ends, a run of spaces, hyphens or en dashes, a final period, and reads α β γ δ κ as their names; digits and % are kept. A one-letter slip in an answer of 5 or more characters is wrong with "Close: check the spelling"; `course.js` `blank: {typo: 1}` counts it right with the note, except where the letter is a digit or lies in a one-character token or a Roman numeral ("vitamin E" for "vitamin D", "CYP3A5" for "CYP3A4", "type III" for "type II"): that is plain wrong in both modes. The typed text is cut to the longest accepted answer plus 100 characters. Recorded like a calculation (the typed text as `picked`); no new storage. Weak spots, the missed list and the bank export show the typed and accepted answers. On exam papers with `exams[].typed: true`, blank items are drawn, typed, kept through a reload, graded and reviewed; `exams[].blanks: n` asks for n per paper within the pools' marks and `dupOf` (source: Louis, after DEENT Exam 1, 2026-11-09: around 5 of the 50 questions; DEENT `src/course.js` at main 4d3b3f6, Exam 1 blurb). `test.js` rejects a blank item without a non-empty `accept` or `why`/`teach`, or with duplicate entries; the build stops on `blanks` without `typed` and on a bad `blank`. New check `blank_test.js`; the answer helpers of the other checks answer a blank item too. A course with no blank item is unchanged apart from the new code in the page.

## 2026-11-09 (feature: drug-list-tab v2, not merged without Louis)
- `features/drug-list-tab` v2 (queue item 23): with the new option `recallFields`, recall mode asks for one field at a time and Forgot / Partly / Knew rate that fact, kept in the profile's progress as `DB.drugs`; the line under each row shows the ratings and, apart from them, the status of the bank questions the course's optional `DRUG_FACTS` maps to the fact. Off by default, and with `recallFields` empty (its default) nothing is stored, as in v1. v1 is kept unchanged in `archive/v1/`. Louis decided on 2026-11-09 that this pull request goes to him before any merge or any course switches it on.

## 2026-11-09 (bookkeeping: drug list outcomes queued)
- `review/port-queue.md` item 23 and `review/porter-policy.md` section 1: drug-list-tab v2, the Drug list's per-fact outcomes kept in each profile's progress (`drug-list-persistent-outcomes`). Louis, 2026-11-09: develop and test it; the pull request goes to him before any merge or any course switches it on. Source: DEENT at `main` `b747e49`, read-only. `coordinator/improvements.json`: the entry set to implementing, with his decision. Nothing is built by this change.

## 2026-11-09 (figures)
- Enlarge: the placeholder that holds a figure's place takes the figure's exact height (`getBoundingClientRect`), not the rounded `offsetHeight`. A figure with a fractional height (DEENT's acne-cascade, 487.22 px at 390x420) made the page 0.22 px shorter while enlarged, so at the end of the page Enlarge then Close moved the scroll by 1 px (DEENT's ux_test, y 18062 then 18061).

## 2026-11-09 (checks: scratch folders)
- The checks' scratch folders are removed when their run passes and kept when it fails (reported by the DEENT session on 2026-11-08: 4,121 leftover folders, about 22 GB, filled its container's disk and stopped browser checks mid-run). `check_lib.js` records each folder `scratchRepo` makes (and so `scratchBuild`) and removes those, by exact path, when the check exits with no failed check; on a FAIL, a crash or a timeout it keeps them and prints `kept for inspection: <paths>`. `run_checks.sh` removes its `drill-checks-*` log folder when no check failed (it reads a check's summary from the line before the "kept" line, so every PASS, FAIL, NOT RUN and REPORT line reads as before). `ci_course.sh` removes its `kit-ci-*` work folder and the log folder when it exits 0, from a trap on EXIT, and otherwise keeps and names them. `state_check_test.js` lists its shallow clone (`state-test-*-shallow`) with its scratch copy. `KEEP_TEST_TMP=1` keeps everything. After SIGTERM or SIGINT nothing is removed, even if another handler then exits 0; `ci_course.sh` removes the log folder only when it is directly in `$TMPDIR`. `checks_test.js` section 7 checks the rule: a passing check removes its folder, a failing one keeps and names it, `KEEP_TEST_TMP=1` keeps it, and `run_checks.sh` still reads a REPORT as REPORT with the kept line after it. No other check's assertions or results change. Test only.

## 2026-11-08 (build: link-preview tags)
- `course.js` `share` (optional; requested by the DEENT session): `title`, `description`, `url` and `image` give the page its `<title>` and the og:/twitter: tags that iMessage, Slack and social sites read when its address is shared; every value HTML-escaped; og:url ends in `preview/` on a preview build; `image`, a PNG in `src/icons/`, is copied to the site root. A wrong value stops the build before it writes. Without `share` every file the build writes is byte for byte what it wrote before (`share_test.js`, against main's `build.py`).
- `course.js` `manifest.short_name` (optional): the manifest's `short_name`, the name under the Home Screen icon; the page keeps `short`.

## 2026-11-08 (bookkeeping: registry)
- `coordinator/improvements.json`: two candidates recorded at the DEENT session's request, `deent-narration-walkthroughs` (discovered) and `drug-list-persistent-outcomes` (proposed; new progress storage and Import behaviour wait for Louis); `bdk-study-features` set to implementing with #75, #82, #83 and #85. The header of the 2026-11-06 optional-topics entry names its merge (#72, efd9386).

## 2026-11-08 (feature modules: the paper hook)
- `X.paper` again accepts a paper of the same length with other questions in place, as before #80 (paper-picker draws another exam's paper; #80's same-questions rule refused it and paper-picker's test failed 3 of 3). A result of another length, with an entry that is not a question of the bank, or with a question twice, is refused, the drawn paper kept and the module switched off for the visit. #80's protection stays: the hooks do not run on the opening page's sample draws. `features_test.js` checks a replacing hook and each refusal (wrong length; a copy that is not the bank's question; a question twice; each on its own visit); the throw test clears the sampled count after it (the review of #80).

## 2026-11-08 (exam opening page and feature modules)
- The exam's opening page draws 20 sample papers to describe its select-all items (#59). A feature module's `X.paper` hook no longer runs on those sample draws, only on a paper that starts (`EXAM_SAMPLING` in `views.js`, read by `features.js`). Before, a hook ran 20 times on opening the Exam tab; a hook that saves (paper-picker, not merged) wrote the progress for papers nobody started. A hook only reorders a paper, so the select-all count is unchanged. `features_test.js` checks it (20 hook calls before, 0 after; a real draw still runs the hook once).

## 2026-11-08 (checks)
- `optional_test.js` decides from `exams[].questions` alone whether the course sets a question count. With `marks: null` and a count set, `nullexam.js` draws full papers, and the test had expected empty ones (DEENT: questions 50, marks null; 1 of 47 checks failed while its 20 papers held 1,000 items, none optional). Test only.
- `optional_test.js`: the Optional-badge check takes an optional question that has option buttons; on a course whose optional questions are calculations (plan-the-problem, quiz-prep-cards) it skips with that reason instead of stopping with a TypeError. A card that draws no option button fails a named check. Test only.

## 2026-11-08 (checks: exam review)
- `exam_review_test.js`: its answer helper sets an answer instead of toggling it. A select-all option clicked a second time is taken off, so when question 1 of the paper was a select-all item, answering it again after Next and Back emptied it; "Chromium · medicinal-chemistry" then failed (the overview read "not answered" for questions 1 and 2, and "all 50 answers are recorded once (history +49)" failed) on main since 9711ce2 (runs 42470418238, 42470992560). Test only.

## 2026-11-08 (plan)
- BDK's study features are planned as kit modules any course can switch on, in four parts (`review/bdk-study-features-plan.md`, Louis 2026-11-08): the drug list, comparison and field colours first; existing study tools next; new storage, scheduling behaviour and the builder's recommendation keep their own approvals. Recorded as `bdk-study-features` in `coordinator/improvements.json`; port queue items 11-17 are `planned` by part. Nothing is built by this change.

## 2026-11-06 (exam paper)
- Exam paper: the last question's "Review" no longer grades and submits the paper. It is now "Review answers" and opens an overview of the paper (each question number, answered or not answered, a way back to any question, one submit button). The overview shows no answers, grades or explanations and records nothing; its submit asks the same question as "Submit paper", and Cancel keeps the paper running (`exam_review_test.js`).
- Exam paper: a chosen answer is drawn in the neutral selection colour (blue), the same for a right and a wrong choice; green and red appear only on the result page.
- Exam opening page: it describes select-all items from papers drawn by the engine's own draw (20 sample papers per exam and bank), worded as a sample about practice papers, not a guarantee or the official exam format: "Practice papers drawn from this bank carry about N" (one count seen, N > 0) or "carry between lo and hi select-all items" (several) "...; yours may differ.", or "... are not expected to carry select-all items (none in 20 sample draws)"; never "about 0". It replaces "about 0 of the 50 are select-all". "No explanations until you finish" no longer adds "same as the real thing".
- Exam overview: the question opened from it takes the focus; with more than six unanswered the "Not answered" line gives the count and the first five. A chosen answer has an inner ring as well as the filled letter, so it differs from an answer under the pointer.
- Exam overview: its Submit, numbers and Back do nothing when left on screen after a switch to another profile (no error, nothing recorded for either profile).

## 2026-11-06 (optional topics; merged as #72, efd9386, on 2026-11-08)
- A TOPICS entry may carry `optional: true`. Its questions stay in the bank and on their own topic (the topic's Start, each subtopic's Start, guide and atlas links), and the topic line shows an "Optional" label. They are left out of "Everything, adaptive" (filtered or not) and the count on Start practice, the pass of every question, the filtered pass, the exam pools (so exam papers, the exam-weighted pass, the pool cards on Weak spots, mark weights and the exam-day scheduling scope), What to review next and the mastered count, and a broad session's retry; a question card of the topic shows "Optional" instead of "Exam N · …". A course with no optional topic is unchanged. New check: `optional_test.js`. `test.js` fails a question of an optional topic that shares its `concept` with a question outside optional topics, since scheduling state is per concept (review of #72).

## 2026-11-06 (study pages, #70)
- The Topics tab opens with a short Start here block: Learn a topic, Start practice, Review weak concepts, Practice exam (existing views only). The whole-bank passes move below the topic list.
- On a narrow screen: a wide reading table keeps its first column in view while the rest scrolls, with a line that says which side has more columns; the tab bar shows a chevron on the side with more tabs and scrolls the opened tab into view; the tab bar no longer slides under a header that wraps to two lines.
- Step-through figures: every control and dot is a 44 px touch target, the current dot is ringed, the step is announced, the arrow keys step, and Enlarge shows the figure across the screen (Close or Escape).
- Atlas: course.js `atlasTitle`, `atlasNoun` and `atlasExampleLabel` set its heading, its noun and the "e.g." label (defaults unchanged); a Reveal name button per tile with aria-expanded; in Hide names mode no drawing label, board heading, intro, section label or note names a structure; the count leaves out tiles a class hides; "Back to the atlas" after a jump out of it.
- `test.js` accepts read links to any view this course shows (the Atlas's `at-<board>`, Diagrams' `dg-<key>`) and fails a link whose anchor its view does not draw. New check: `ux_test.js`.
- Review of #70: an enlarged figure keeps Tab inside it, returns focus to Enlarge, and closes before another tab or a redraw (no scroll lock left); a table with a rowspan or colspan keeps no fixed column; the tab-bar chevrons cover the bar's edge; the Atlas's narrowed count reads "n of N" as before unless `atlasNoun` is set; Start practice says it follows the filters, and the whole-bank passes sit under "Mixed drills and whole-bank passes".
- Enlarge and Close on a step-through no longer move the page: a placeholder holds the figure's place while it is enlarged, and the page returns to where it was. Also with the figure's top at the top of the screen (the placeholder goes in after the figure leaves the flow, and neither anchors the browser's scroll).

## 2026-11-06 (WebKit install)
- In the WebKit jobs the install of Playwright, WebKit and pdfplumber has its own limit of 6 minutes, apart from the checks' 30. After any failure of the first attempt, an error or running longer than 6 minutes, the install is tried once more. Before that second attempt, any process the first left behind is stopped (including dpkg and the Playwright CLI's node child), apt waits up to 120 s for a dpkg lock, an interrupted dpkg run is finished, a line is written to the job summary, and the mirror list is printed; if the list names hosts other than `azure.archive.ubuntu.com`, that host is left out. A second failure fails the job through a step named "NOT RUN: the WebKit install failed twice, so no check ran". The checks are never retried. Diagnosis: `review/ci/webkit-install-2026-11-06.md`.

## 2026-11-06 (records)
- A tab's last save (the per-tab record) keeps a feature module's part of the progress: worksheets-ink's `DB.ink`, equation-drill's `DB.eq`, or any key outside the core's own parts, as Import decides.
  - **A record behind the stored progress, or with no answers:** if it holds a module part that the stored progress does not hold the same, it becomes a copy (Settings, "Put back the progress from …"). Before, only the settings were compared, and the record was removed 60 s later.
  - **A record with no answers whose settings differ from the stored ones:** kept as a copy ("apart"), as the settings-only case behind the stored answers already was. Before, it was taken as stored and removed.
  - **A later record that continues the stored answers:** it no longer replaces a progress whose module part it lacks; it becomes a copy instead.
  - **A record not yet placed, met by Erase, Put back, a replacing Import or Delete the copies:** if it holds a module part the stored progress lacks, it becomes a copy with its history entries. Under a full storage the record, the only stored copy of that work, is never removed to make room: it stays in storage, a notice says it is not yet a copy Settings can put back, and a later check makes the copy once there is room (Louis, 2026-11-06). With every write refused, the record is still in storage after a reload.
  - **This tab's own record under a full storage:** still removed when the stored progress continues it (`placeOf` `own`).
  - **Put back:** the per-tab records are retired after Put back writes its copy list, so a record's module part kept as a copy stays on that list, with storage full or not (the review of #69, N1). Before, Put back's own list write dropped that copy, and with storage full the record had already been removed: the module part was lost.
- New check `core/record_modules_test.js`. On main 3f8ba20 it fails 17 of 36 checks (`review/record-modules/before-main-3f8ba20.log`). The Put back checks fail 3 of 43 on adbcb82 (`review/record-modules/before-putback-fix-adbcb82.log`) and pass 43 of 43 with this change (`after-putback-fix.log`).
- equation-drill and worksheets-ink stay off in every course until this merges (Louis, 2026-11-06).

## 2026-11-06 (checks)
- `import_test.js` section A, a writer that leaves without handing over (task 56): the next tab's take-over waits for the leaving tab's writer lock, and in WebKit job 128009951139 that lock was still held 20 s after the page closed, so the single 20 s wait found the take-over still waiting and the answer recorded next was not stored. `tookOver` now waits on the real condition in two bounded parts: the lock free of every holder but this tab within 60 s, then the take-over finished within 6 s, the core's own 5 s deadline plus a margin. A lock never freed, or a take-over that does not finish once the lock is free, still fails, with what was seen. No core change (`review/takeover/`).
- `import_test.js` "a profile switch frees the old profile's lock": the second tab now asks for the lock until it is granted or 2000 ms have passed, instead of once straight after the switch. The page frees the lock by resolving its lock callback's promise and the browser frees it after that; the lock was still held at the single request in job 127949917972. Before the switch the check now confirms that the second tab is read-only and that the browser lists exactly one held lock under the name it waits on, so a wrong lock name on either side fails it. A lock still held after 2000 ms fails the check and says how many holders remain (`review/lock-test/`).
- A check can report one case as NOT RUN (`check_lib.js` `notRunCase`). It is counted apart from passes and skips, named in the check's summary, and listed by `run_checks.sh`. `ci_course.sh` accepts exactly one such case, listed in `core/ci_exclusions.sh`: the worksheets-ink PDF's size in WebKit (Louis, 2026-11-06). Any other NOT RUN case, and the same case in Chromium, fails the run. When worksheets-ink is on, its PDF check (Chromium) and its four print-layout checks (Chromium and WebKit) must each appear as a passing line in its log (`REQUIRED_PASSES`; `notruncase_test.js`).

## 2026-11-06
- A running exam paper, quiz session or targeted review now belongs to the profile that started it. Before, a profile switch left it on screen: the next profile saw the paper and its picks, a pick saved it under the next profile, and submitting it, or its clock running out, recorded the answers in the next profile's history. A switch now saves the paper under its own profile and puts it and the quiz session away; switching back brings both back as they were. A paper is submitted at most once. A reload brings the quiz place back only for the profile it was saved under, so a reload after another tab switched the profile does not carry the question over; that place record (per tab, sessionStorage) now names its profile (`ownership_test.js`). No progress, history or paper format changes.
- The improvement coordinator (`coordinator/`):
  - records each course's whole exam schedule apart from what its site has released;
  - classifies each course's lifecycle from that schedule in America/Chicago;
  - plans reviews by lifecycle and by what changed since the last reviewed commit;
  - checks that a site lists only released exams;
  - keeps an improvement registry;
  - shows "Show my Exam Drill Dashboard" in Claude Code (`.claude/skills/exam-drill-dashboard/`).

  `coordinator/coord_test.js` runs in Kit checks. DEENT is registered in `COURSES.md` and
  `coordinator/courses.json`, with its published and unreleased question counts labelled by
  branch.
- The coordinator reads a course file as text and never runs it. It reads the release state at the commit GitHub Pages last deployed, or says the live revision is unknown. Credentials are removed from every shown or cached error. Approvals come from an "Approval:" line in each pull request. A final exam with no date no longer stops it.
- The kit-update run reads each course from the branch Pages serves (`pagesBranch`), never
  the default branch, and skips the kit-update preview of a course whose `kitUpdate` is
  paused while keeping its read-only checks (`coord.js kitupdate`). DEENT is paused until
  its pending release is resolved (Louis, 2026-11-06).
- A coordinator run records improvements and prepares none, and writes a retrospective only
  when Louis asks; preparing improvements and automatic retrospectives are a separate
  proposal.

## 2026-11-05
- With storage full, a closed tab's per-tab record settled by this page no longer replaces the history this page holds unsaved: its entries join the page's held history, settling writes no history, and no copy of another tab's progress, while the progress or history write is refused; the record stays, and is settled again as soon as a refused write is kept.
- The answer history is no longer cut silently at 20,000 entries: past it a notice offers Export progress and a removal of the oldest entries that names how many and their dates and needs an OK; until then new entries go on being added (`cap_test.js`).
- Study progress first when storage is full: while a progress write is refused, the answer history is held (on the page, named in the notice, in Export) and written after the next progress save; this tab's own per-tab record, proven stored, is removed to make room and the progress write tried once more.
- "Use it here" with only history unsaved no longer stores an entry twice when the other tab already placed this tab's per-tab record.
- With storage full: the notice has an Export progress button and says when this tab's per-tab record is off; the new-version bar's Reload asks first when writes are refused; closing the tab while refused work is not exported gets the browser's leave question.

## 2026-11-04
- Settings shows how much this site stores in this browser (every drill, in characters, against 5,242,880), this drill's part (progress, history, preview copies, copies kept by Import and their number) and this profile's answers kept and recorded.
- A warning in the Quiz tab and in Settings when the space left is less than one more profile of the largest size here, or a first preview of a course here, would need; it names the largest items and offers Export progress and Delete the copies kept by Import. Nothing is deleted automatically. The page says the figures are an estimate and the limit differs by browser.
- `core/storage_use_test.js` checks the figures, the warning on each side of its boundary and the estimate wording.
- Storage in Settings: the Chromium limit is given as measured exactly (5,242,880 characters, UTF-16 units, per origin); each writing tab's pending records have a line of their own; another drill's items name its namespace; a preview page counts and deletes the same copies.
- A profile switch away and straight back no longer leaves the page read-only behind the "open in another tab" wall.
- A tab that closes or reloads without handing over its profile no longer loses its last save to the next tab: each writing tab keeps that save in a record only it writes; the next tab starts from it, or keeps it as a copy (Put back) when it has saved since. Records are removed only after they are read back as stored and 60 s have passed.
- A history write the browser refuses no longer deletes the oldest half of the answer history: every entry is kept on the page, the "did not save" notice names the answer history and points to Export progress (whose file holds them), the page counts them as unsaved (the stop wall's export; "Use it here" adds them to the saved history, or keeps them in its copy), and the next save the browser keeps writes them all (for a profile switched away from, once no tab holds that profile; Louis, 2026-11-04).
- Switching profile with progress or history the browser refused asks first and offers the export; the history of a profile switched away from is written by a later save once the browser has room and no tab holds that profile, and only if no other tab changed that history meanwhile (otherwise a notice offers its export).
- The "did not save" notice shows again for a refusal after everything refused had been saved.
- With the whole site's storage full, progress now stops saving sooner than before, because the history is no longer cut to make room (for Louis to decide; `core/README.md`).

## 2026-11-03
- Import progress shows what a file holds and would change, and saves only when confirmed.
- Import refuses a file of another course or of no course, and replaces progress only with a record that continues it.
- Import compares every part of a file's progress, not only its answers: a file whose concept progress, settings or scheduling state differ goes into a new profile.
- A page whose profile another tab or window saved since stops saving and offers a reload, instead of writing its older progress over the newer one.
- Each profile has one writing tab at a time (Web Locks): another tab of the same browser opens it read-only, takes no answers, and offers "Use it here", which moves the profile after the other tab has saved. A stopped page covers itself, takes no answers, and offers to export what it has not saved before a reload.
- Import keeps a copy of the progress it replaces; Put back never loses either record.
- Put back and "Delete the copies" do nothing when another tab or window saved the profile or changed the copies while their question was open, and Erase does nothing when the profile was saved there meanwhile; copies another tab deleted are not offered or written back.
- Kit checks on GitHub: each module course the plan selects also runs in WebKit (job "modules-webkit"), and a module course fails unless each module's own test passed at least one check in that job's browser.
- An answer or a setting changed just before the page is reloaded, closed or hidden is saved at once; it was lost when the 150 ms save had not yet run.
- `core/test.js` section 7 runs its miss-and-return trial 20 times instead of once, and passes the cool-down by adding to the answer count, so a scheduler that always ignores the different-wording rule is caught in every run, and a topic with few concepts no longer fails it falsely.
- Standing autonomy (Louis): `KIT_DESIGN.md` §12 decision 10 says which pull requests Claude merges on its own after an independent review, which checks must pass (every applicable `checks.yml` job, with "success", on the final head commit), and Claude's readings; `review/porter-policy.md` follows it; no course update goes live without Louis's reply.
- `core/test.js`: the check that a missed concept returns as a different wording takes its two questions from one topic, so a concept with wordings in two topics no longer fails it falsely.
- Kit checks on GitHub: the WebKit job now blocks a merge, as the Chromium jobs do.
- `FEATURES.md`: the focus-switch "Use when" line no longer quotes a professor by name; its source reference is kept.
- `core/test.js`: two lectures with the same id in `course.js` fail the check.
- `core/offline_test.js`: "server down" refuses connections; dropped ones broke WebKit's network session at random.

## 2026-11-02
- `core/style_check.js`: "given as" in a dose or a problem (given as an IV infusion) is no longer flagged.
- `core/home_test.js`: answers a select-all question it picks, with its right boxes, so it no longer fails at random.
- Kit checks on GitHub: every pull request runs the checks in Chromium and, as information, in WebKit.
- Checks open built pages over HTTP from 127.0.0.1, not from disk, so WebKit no longer refuses the manifest.
- Kit checks on GitHub: each changed feature module, and each module that needs it, is checked on a course of its own.
- `core/render_test.js`: answers calculation and matching items with their own controls; no more random failures.
- New feature module `theme` v1 (`features/theme/`), from Basic-Pharmacokinetics `ac2eb73`
  (`src/views.js` 6323-6333 and `src/shell.html` 979-1042): dark colours for the whole page
  (the core has light colours only) and the student's choice of Match device, Light or Dark
  in the header and in Settings. The choice is kept in the browser under `<ns>:theme` for
  every profile, not in the progress, so Export does not carry it. Its test has 46 checks,
  run on Basic-Pharmacokinetics questions as well as the course's own (first frame, reload
  timing, Export and Import, storage denied and full, contrast); run on a copy with the
  module's code emptied it fails. Known limit: on a page of 1.5 MB or more a stored Dark can
  show light for a moment when the page opens, and a stored Light dark (on 2026-11-03, 6 to 10
  and 4 to 8 of 12 reloads of a 1.6 MB page); the test reports it as a skip labelled KNOWN LIMIT
  T1 with its count, and the fix needs a core change (a script in `<head>`). `features/theme/ci/oncourse.js` switches it on in the kit's
  CI courses. No course switches it on yet.
- New feature module `short-answer-graphs` v1 (`features/short-answer-graphs/`), from
  Intro-Pharmacology `929cd62` (`exam1-drill/src/app.js` 2402-2444, 3716-3778 and
  3821-3854): a Short answer page, where the student writes an answer, shows the model
  answer and ticks the key points it covers (self-check, as in that course; the draft and
  ticks are kept in the progress as `DB.sa`), and a Graphs page, one card per figure of the
  professor's, where "Drill this figure" asks that figure's questions in turn, a wrong pick
  names the reading question skipped, each answer shows how to read the figure, and the end
  of the pass lists what was skipped. The prompts, the figures and the miss-tag tables are
  the course's `SHORT_ANSWERS`, `GRAPHS`, `GRAPH_MISS` and `GRAPH_EXAMS` data; each page
  appears only when its data is there. A prompt's quote is shown through the course's
  `tidySpeech`, as its short-answer page shows it. Not ported: the same tidying of the
  questions' quotes, the page cache and the one-exam focus mode. A saved short answer of another shape is
  cleaned when the progress is read in. `ci/oncourse.js` writes the module's own course
  from that course's data. Its test (that course's `browser_test.js` 114-123 and C8 and
  `test.js` 60-84 ported, with persistence checks): 70 checks pass (2026-11-08), 7 of them build
  refusals; with the module's code left out, 1 of 1 fails. Port queue item 20 is partial
  (left: the same tidying of the questions' quotes, notes and explanations, and of page
  text, `tidyHtml`).

## 2026-11-01
- `core/`: an exam with `questions: null` or a pool with `marks: null` no longer breaks the page (`nullexam.js`).
- `core/`: a pool without marks makes the whole exam unweighted; `minutes: null` with a count gives an untimed paper.
- `core/`: a practice paper keeps the timing it started with when the course later sets a time limit.
- `core/`: a fault at start-up can no longer cost saved progress (Louis approved the fix).
  Found in a scratch move of Pharmacokinetics: a `DIAGRAMS` list of another shape made a
  tab step throw, start-up stopped before the saved progress was loaded, and the next
  answer's save replaced it. Start-up now loads the progress before any step that builds
  the page; every write of the progress, the answer history and the exam paper waits for
  a load that worked in this visit; when the load fails (not valid JSON, or a value it
  cannot convert) the stored value is left as it was, Import and Erase do nothing, and one
  notice says "Your saved progress could not be loaded. Nothing will be saved during this
  visit, and the saved progress is left as it was." Each later start-up step runs on its
  own: one that throws is skipped with its error on the console, and a tab whose list
  cannot be built is removed. A stored answer history that cannot be read is no longer
  written over. New check `startup_test.js` (77 checks; 40 of them fail on the d187207
  core and on Medicinal-chemistry's live page, where 5 saved answers were replaced by a
  save of 1). `run_checks.sh`: template scratch course 23 PASS, 0 FAIL, 1 NOT RUN,
  1 REPORT; the Medicinal-chemistry copy 22 PASS, 0 FAIL, 2 NOT RUN, 1 REPORT.
- New feature module `wrong-number-diagnosis` v1 (`features/wrong-number-diagnosis/`), from
  Basic-Pharmacokinetics `ac2eb73` (`missDiagnosis`, its `src/shell.html` 1270-1338, written
  into the module by `port_from_pk.py`): after a wrong typed number, in the quiz and on a
  paper's result page, up to two lines say what the number is and which kind of miss that
  is, and the engine's miss chip it points to is marked. The pick stays the answer's `miss`
  (what Weak spots counts), the reading is kept as `missSuggest`, and a progress saved with
  PK's `missKind` gets `miss` from it when loaded or imported. Its test (PK `test.js`
  368-387 ported): 15 checks pass; with the module's code left out, 1 of 1 fails.
- New feature module `equation-drill` v2 (`features/equation-drill/`), from
  Basic-Pharmacokinetics `ac2eb73`: an Equations tab over the course's `EQUATIONS`, grouped
  by module, each equation marked on the sheet, not on it, or to memorise, and opening what
  each symbol is, when it holds, how to reach it and its source; a writing drill types the
  right-hand side (any spelling of the same algebra counts) or builds it from pieces, some
  wrong, learned at 3 right in a row. It needs `formulas-in-text`. Its code is PK's,
  assembled by `features/equation-drill/port_from_pk.py`. Not ported: the set-up drill, "How
  she asks it", the variables quiz, the sheet map. Its test (PK `equation_test.py` and
  `test.js` 5d ported): 30 checks pass; with the module's code left out, 1 of 1 fails.
- New feature module `chained-problem-sets` v2 (`features/chained-problem-sets/`), from
  Basic-Pharmacokinetics `ac2eb73`: the course's `CHAINS` (problems asked in parts) get a
  "Problems asked in parts" card on Topics; a set runs in the professor's order with "part i
  of n", the vignette above each part and a closing card naming it; a part met alone names
  its set and offers it from part 1; a paper keeps a set's parts together and in order (the
  new `X.paper` hook). Its build step stops the build on a set naming a missing question.
  Its test (PK `problemset_test.py` and `test.js` 5c, 760-807 ported, including the check
  that every earlier result a part uses is stated in its stem): 17 checks pass; with the
  module's code left out, 5 pass, 2 fail, then it stops (no Start button).
- `core/`: an exam in `course.js` with `typed: true` (new, off unless set) puts
  `exam_typed.js` in the page, and that exam's papers draw numeric and matching items by
  the same rules as the rest (the engine's own draw, with their `type` set aside while it
  runs); on the paper a calculation is typed and a matching item picked row by row, kept
  through a reload, graded as in the quiz, recorded on submit and reviewed with the answer
  and the working. New check `exam_typed_test.js` (17 checks pass; on the `d187207` core
  4 pass, 5 fail, then it stops: no box to type the number). `test.js`, `browser_test.js`
  and `history_test.js` answer a calculation or matching item when one is first on a paper.
  Feature modules get one more hook, `X.paper`: a new paper's questions, in order, before
  it starts (`features_test.js`: 40 checks).
- `core/`: `course.js` `numeric` (new, off unless a course sets it) puts `numeric.js` in
  the page: a typed number is read with its unit after it (`2.6 hr`, `0.17 1/hr`,
  `0.17 hr-1`), two numbers are never joined into one, and with `numeric.margin` an item is
  right within max(`tol`, margin × |key|) (Basic-Pharmacokinetics: `{margin: 0.02}`); the
  verdict names the margin. On PK's 534 numeric items, PK's own grader and this option
  agree on every item typed eight ways; without the option the core agrees with PK on 145
  of 534 at the key + 1.5%, 400 at the key and ` 1/hr`, 0 at ` hr-1`, and on 152 at the key
  and ` 5` (382 right only in the core) (`core/README.md` "Typed numbers"). New check
  `numeric_test.js` (16 checks pass; 9 of 16 fail on the `d187207` core).
- New feature module `formulas-in-text` v1 (`features/formulas-in-text/`), from
  Basic-Pharmacokinetics `ac2eb73`: formulas typed in plain text are drawn as the slides
  print them, as each question is drawn (`{{frac:a|b}}` stacked, powers, the course's
  subscripts from the `symbols` option, t½, × and −), and fractions in the reading tabs
  stack; stored text is unchanged. A module, not core: the symbol table is course data and
  only calculation courses need it. Its test: on 8 PK questions and 1 calculation, every
  stem (8), option (32) and worked step (3) is drawn exactly as PK's own formatter draws
  it, plus PK's control cases (6 formulas, 3 runs of ordinary text); 11 checks pass, 1 skip
  on the template course (no fractions in its bank). With the module's code left out the
  same test fails 4 checks and then stops (`FX.api('formulas-in-text')` is null).
- Feature modules (`features/README.md`): `course.js` `features: {<name>: {version,
  ...options}}` now switches on a module copied from the kit's `features/<name>/current/`
  to the course's `src/features/<name>/`. `build.py` checks the pinned version, the
  options and the modules a module needs, runs its build step, and puts `core/features.js`
  (the hooks: a tab, a question type, a step after an answer, a pass after a view is drawn,
  reading-tab HTML, a Settings section, a start-up step, a progress converter) and the
  module into the page; a module that throws is skipped and the page carries on. With no
  module on the page is unchanged: the template course built from the same sources by the
  `d187207` core and by this one differs only in the build stamp (241,642 bytes each, with
  the 15 lines of documentation this change adds to `template/course.js`'s header).
  `run_checks.sh` adds `build.py --list-checks`: the checks of what a course switches on.
  New check `features_test.js` (39 checks; on the `d187207` core 4 pass, 9 fail, then it
  stops at the first browser step: `FX is not defined`). `run_checks.sh` on the template
  scratch course: 22 PASS, 0 FAIL, 1 NOT RUN, 1 REPORT, as before.
- `core/`: the Home Screen card no longer appears on Topics; in Settings it is a section
  that starts closed, its one line the card's heading ("Keep your progress: add <short>
  to your Home Screen" in Safari on iPhone and iPad, "Progress from Safari" in a Home
  Screen copy with no progress, "Install <short>" where the browser offers an install
  prompt), opening to the same steps and buttons as before (Louis, after trying
  Medicinal-chemistry's preview on his phone). "Not now" is gone. `home_test.js` checks
  it (33 checks; 15 of them fail on the d13462e core). `run_checks.sh`: template scratch
  course 22 PASS, 0 FAIL, 1 NOT RUN, 1 REPORT; the Medicinal-chemistry copy 21 PASS,
  0 FAIL, 2 NOT RUN, 1 REPORT.
- `core/`: the course tables of `cite_check.py` (`ALIASES`, `LECTURES`, `BARE_MAP`),
  `explain_check.js` (`WEIGHTY`) and `harvest_mask.py` (`SPEC`) move into `course.js`
  `tools` (`citeAliases`, `citeLectures`, `citeBareMap`, `explainTerms`, `harvestMasks`),
  so a core update no longer resets them to the kit's empty ones; the three files hold
  no course data. Each tool prints what it read with `--tables`; the build stops on a
  `tools` field no tool reads or a table of the wrong shape. New check `tables_test.js`
  (20 checks; 15 of them fail on the 47bf534 core). On a scratch copy of
  Medicinal-chemistry's `kit/move-to-core` with its tables moved into `tools`, the tools
  read the same tables, and `explain_check.js` (816 lines) and `cite_check.py` against
  its 20 decks (PASS, 1191 slide references) print the same output as with the course's
  own three files; with the kit's empty tables `cite_check.py` fails on 1 citation.
  `run_checks.sh`: template scratch course 22 PASS, 0 FAIL, 1 NOT RUN, 1 REPORT; the
  Medicinal-chemistry copy 21 PASS, 0 FAIL, 2 NOT RUN, 1 REPORT.
- `core/`: the site opens straight to the drill and never asks for a name on its own
  (Louis): with no name stored it opens the saved progress used most recently, else a
  profile named "me"; the Switch button still asks. `storage_test.js` and `test.js`
  check it.
- `core/`: fixes found moving Medicinal-chemistry onto the core. The data files are
  listed in `course.js` `files` instead of `build.py` (copying the `9f2f2a4` `build.py`
  over Medicinal-chemistry's left 39 of its 479 questions in the page, with no error), and
  the build stops on a question file the list leaves out; `build.py --list-files`. The
  page's question count is `QUESTIONS.length` (it said 13 for the template's 7 and 551
  for Medicinal-chemistry's 479). `scheduler_test.js` finds the first question file from
  the list; `test.js` and `render_test.js` run without a `DIAGRAMS` list; the offline,
  old-cache and preview tests run on a course with its own `oldCachePrefix` and a large
  page; `update_test.js` pauses its fake clock (its 15-minute check failed in 4 of 20 runs
  on Medicinal-chemistry, then in 0 of 20 on each course); the comparison's arms are
  hashed with `COURSE.ns`, the same in a preview; `course.js` `manifest` gives the web
  manifest `description` and `orientation`; wide tables in the reading tabs scroll in
  their own box on a phone (approved by Louis). New check `files_test.js`. With these,
  `run_checks.sh` on a template scratch course: 21 PASS, 0 FAIL, 1 NOT RUN, 1 REPORT; on a
  scratch copy of Medicinal-chemistry's `kit/move-to-core`: 20 PASS, 0 FAIL, 2 NOT RUN,
  1 REPORT.
- `core/`: `course.js` `oldCachePrefix` for a drill that had its own service worker
  before the core (Medicinal-chemistry: `phar4342-drill-`); the worker deletes those
  caches and no other; `oldcache_test.js`.
- `core/` and `template/`: the recovered template split into the shared engine and the
  new-course skeleton, with the build writing to the repository root, `store` for
  refused writes, the offline copy scoped to each course's own caches, the exam draw
  keeping dupOf families off one paper across pools, the update offer and place after
  a reload, check exit codes with `run_checks.sh` and the Safari lint, the answer
  history and the Home Screen card. Each change has a test shown failing on the
  template first.
- `KIT_DESIGN.md` §12.9: how kit updates reach courses (Louis's choice). Feature and core
  updates are built to each course's preview automatically and go live on his reply;
  catalog bookkeeping and `small-fix` changes go live automatically when every check
  passes, the progress format is unchanged, and no exam is within N days (N not set).
  `skill/SKILL.md` Mode 7 and the phrase table describe the kit-update run and undo.
  Then, also from Louis: Claude explains each feature or core pull request in plain
  terms and merges it after his yes; automatic updates skip only the day of an exam;
  the scheduled task "Kit update run" runs daily at 2:47 AM Central.
- `core/`: the approved scheduler (`review/scheduler-proposal.md` §4-§5): exam-date
  spacing, "I was sure of that" with a later-day check, the calculation preset, the
  FSRS-7 option through ts-fsrs 6.0.0 (MIT, in `core/vendor/`), the per-concept
  combination with its comparison, three new answer-log fields, and a converter for
  progress saved by the earlier core; `scheduler_test.js` (109 checks). Parameter
  fitting is not built.
- `core/`: `build.py --preview` with `preview_test.js`; `state_check.js` with
  `state_check_test.js`.
- The kit-update run moved into a dedicated session, "Kit updater", after a test showed
  a fresh scheduled session starts with no repository. Each run begins with a preflight,
  confirms deploys with `gh api` (no connector needed), reverts an update whose deploy
  fails or does not finish in 10 minutes, and notifies Louis only when something needs
  him. Course repositories are attached to that session by Louis's own message.
- `review/recommendation-proposal.md`: how the kit recommends features (material-profile
  signals, a rule table with evidence levels, a within-course random comparison of
  concept clusters, decision rules), with nine questions for Louis; research notes in
  `review/research-notes/recommendation-2026-11-01.md`. `skill/SKILL.md` "Recommending
  features" and `KIT_DESIGN.md` §12.7 describe it, pending approval.
- `KIT_DESIGN.md` §12: design changes Louis approved after Phase 1.
- Skill archives moved to `history/`; recovered template kept in
  `history/exam-drill-template-2026-10-02/` (from Medicinal-chemistry's unpushed `baed236`).
- `FEATURES.md` (50 entries), `COURSES.md` (4 courses), `CLAUDE.md`, `features/README.md`
  created from the Phase 1 drafts.
- `review/scheduler-proposal.md` approved: concept scheduler default with exam-date
  spacing, confident-error check, calculation preset and answer log; FSRS-7 option;
  off-by-default combination with a built-in comparison.

## 2026-10-31
- Phase 1 evaluation: `review/findings.md`, `review/proposed-core.md`,
  `review/FEATURES.draft.md`, `review/COURSES.draft.md`.

## 2026-10-30
- `KIT_DESIGN.md` (design brief) and the two skill archives added.
