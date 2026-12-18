# Port queue: course features into the kit

Louis approved on 2026-11-01: the Tier 1 features of the Pharmacokinetics drill are
ported now (feature modules, formulas in text, number grading, calculations on exam
papers, problem sets in parts, the equations sheet, wrong-number reading); the Tier 2
features below are ported one per night by the scheduled task "Kit feature port"
(session "Kit feature porter"), each as one kit pull request titled "Port: <feature>"
for Louis's yes (since 2026-11-03 merged under `review/porter-policy.md` §7 and
`KIT_DESIGN.md` §12 decision 10 instead). Tier 3 (walkthroughs with audio, Hear why,
the most-likely paper, origin tags, the sheet map, the clip after a paper, textbook reading cards, module
colours) waits until Pharmacokinetics itself moves.

Source lines are in lglouis3-create/Basic-Pharmacokinetics- `src/` at ac2eb73, from the
read-only assessment of 2026-11-01; the port re-reads them. A port pull request sets its
item's status to `done`.

| Order | Item | Pharmacokinetics source | FEATURES.md | Status |
|---|---|---|---|---|
| 1 | plan-the-problem (set-up drill) | `views.js` 4754-5120 | listed | pending |
| 2 | worksheets-ink (write-on worksheets and ink) | `views.js` 5122-5434, 6040-6322 | listed | pending |
| 3 | terms-variables (Terms tab and variables quiz) | `views.js` 1029-1260, 1072-1147 | listed (glossary entry omits PK) | pending |
| 4 | concept-statuses | `views.js` 2506-2725 | FEATURES.md line 36 wrongly says the core has them | pending |
| 5 | theme (light and dark) | `views.js` 6323-6383 | none | done (merged 2026-12-16, #20, merge 56bc260; Louis's yes 2026-12-16). Still left, as before: module colours, `views.js` 6334-6383, Tier 3; PK dark rules for classes the core lacks, each with the module that brings the class (the WebKit run passed on 2026-12-16); known limit T1 waits on core change B5 (#30) |
| 6 | paper-picker (choose a practice paper, paper history) | `shell.html` 1099-1217; `views.js` 3083-3170 | none | pending |
| 5 | theme (light and dark) | `views.js` 6323-6383 | none | pending |
| 6 | paper-picker (choose a practice paper, paper history) | `shell.html` 1099-1217; `views.js` 3083-3170 | added | partial (left: the Progress view's list of practice papers; the line saying when the bank holds fewer select-all items than the exam asks; Topics, Weak spots and the weighted pass following the chosen exam, and papers of another length or clock, which need several exams on one site in the core) |
| 7 | quiz-prep-cards | `views.js` 466-546 | none | pending |
| 8 | module-pages (Concepts, Calculations by type, Worksheets) | `views.js` 722-854 | none | pending |
| 9 | stopwatch | `views.js` 1467-1482 | listed | pending |
| 10 | notes (Notes tab and flags) | `views.js` 5564-5654 | listed | pending |

## Tier 2b: BDK and Intro to Pharmacology (added 2026-11-01)

Louis approved on 2026-11-01 adding the most reusable features of BDK and Intro to
Pharmacology after Pharmacokinetics' Tier 2, in the order below (Claude's ranking: how
many future courses could use it, the study evidence in `review/recommendation-proposal.md`,
and whether it repeats a feature already listed). A port only reads the course's code
(public repositories) and never changes the course or its site. **No item whose source is
Intro to Pharmacology starts before 2026-11-02 11:00 America/Chicago** (Louis: wait until
its Exam 4, 8:30-10:30 am that day, is over). BDK still has quizzes on 11/17-11/19 and
11/30; its items only read its code, so they may run before then.

Sources: BDK = lglouis3-create/BDK `assets/app.js` at c2f87ae; Intro to Pharmacology =
lglouis3-create/Intro-Pharmacology- `exam1-drill/src/app.js` at d0d3d2d (line ranges from the
read-only assessments of 2026-11-01; the port re-reads them).

Items 11-17 were `BDK move` (Louis, 2026-11-01). Since 2026-11-08 they are planned as kit
modules for any course (`review/bdk-study-features-plan.md`): each is built once and BDK's
move then switches it on. Their status is `planned (part N)`; the nightly porter takes only
`pending`, and an item becomes `pending` only when Louis says yes to its part. The BDK line numbers in
this table are from c2f87ae; the plan cites BDK at 05c36c3. `field-colours`
(BDK F8) is in part 1 with the drug list, as item 22 (added 2026-11-08).

| Order | Item | Source | Not before | Status |
|---|---|---|---|---|
| 11 | learn-mode (successive relearning in rounds) | BDK `startLearn` ~1755 | — | planned (part 2) |
| 12 | compare-tab (drugs side by side, differences marked) | BDK ~2244; at `05c36c3`: `viewCompare` 2301 | — | done (part 1: without Learn these drugs together, Drugs you have mixed up and the links from question feedback, see FEATURES.md) |
| 13 | cram-mode (time-boxed pass before a quiz, Last look) | BDK ~2018 | — | planned (part 2) |
| 14 | drug-list-tab (table per page, search across pages; recall mode) | BDK ~2496; at `05c36c3`: `viewBrowse` 2553; recall mode: DEENT `src/druglist_ui.js` at `main` `0281922` | — | done |
| 15 | match-game (timed pairs) | BDK ~2160 | — | planned (part 2) |
| 16 | flashcards (flip, Know it / Still learning) | BDK ~1647 | — | planned (part 2) |
| 17 | progress-dashboard (today's plan, readiness by page, trouble cards) | BDK `viewProgress` ~2320, `todaysPlan` ~1345 | — | planned (part 3, approval) |
| 18 | glossary-tap (tap a term for its definition; upgrade of the Terms work in item 3) | BDK; Intro to Pharmacology `app.js` 1769-1922 | 2026-11-02 11:00 CT | pending |
| 19 | pair-up and table-recall drills (drug ↔ receptor, poisoning table) | Intro to Pharmacology `app.js` 1923-2060 | 2026-11-02 11:00 CT | pending |
| 20 | short-answer page and graphs drill | Intro to Pharmacology `app.js` 2308-2351, 3518-3580 | 2026-11-02 11:00 CT | pending |
| 21 | flags, one-page layout, keyboard shortcuts, strict exam mode | Intro to Pharmacology; BDK | 2026-11-02 11:00 CT | pending |
| 22 | field-colours (the fields a course names as hardest coloured; the field a question asked shaded after the answer) | BDK at `05c36c3`: `assets/app.js` 903-934 (`ROW_KEY`, `ASKED_ROW`, the `asked` class, `kindClass`), the `k-cat`/`k-ind` classes in the list and Compare (for example 2598 and 2325), and `assets/style.css` 367-383; from `bf91dc0` | — | done (part 1: the headings; the after-answer card and its shading not ported, see FEATURES.md) |
| 23 | drug-list-tab v2: per-fact outcomes kept in each profile's progress (`drug-list-persistent-outcomes`; a `DB.drugs` part keyed `drugId:field`; recognition or recall, outcome and self-rating, no typed text; a fact-to-question map so an answer on a fact with a bank question is counted once, on that question) | DEENT at `main` `b747e49`, read-only: `src/druglist_ui.js` 98-99 and 415-428 (this visit's ratings, `{key: 'drug:field', form, rating}`), 117-118 (Forgot, Partly, Knew); `src/drugfacts.js` 38-40 (fields and the question-to-fact map) and 128-142 (`status()`); `src/druglist_data.js` 120 onward (the card ids) | — | done (kit pull request #92, merged 2026-11-09 on Louis's "fix and then approve it"; off by default, and switching it on for a course waits for his yes) |

## Tier 4: DEENT (added 2026-12-10)

Louis asked on 2026-12-10 for DEENT's own features to go into the kit so other courses can
use them ("Okay do that", to the proposal to review DEENT now that its final is over). Each
row is a course file in DEENT `src/` at `main` `a9158c3`, read-only; its `FEATURES.md` entry
names the first commit. DEENT's last exam was on 2026-12-07, so no "Not before" date
applies. Numbers start at 27; APC's starters, proposed on 2026-12-04 as 22 to 26, are Tier 5, items 45 to 49 (renumbered on 2026-12-10, because 22 and 23 were already used).
Rows marked "stores a setting" add browser storage: the porter may build and test them, and
the merge waits for Louis's yes (porter policy). Order: small and widely useful first.

| Order | Item | DEENT source | Not before | Status |
|---|---|---|---|---|
| 27 | practice-these-buttons ("Practice these" in a guide section) | `src/guide_drill_ui.js` (48 lines) | — | pending |
| 28 | numbers-quiz ("Quiz these numbers" on dose and value tables) | `src/numquiz_ui.js` | — | pending |
| 29 | try-it-after-reading (one question under a reading paragraph) | `src/qcheck_ui.js` | — | pending |
| 30 | site-search (header search over every tab) | `src/search_ui.js`; test `src/search_test.js` | — | pending |
| 31 | topic-hub (one page per topic: Learn, Check yourself, Challenge) | `src/hub_ui.js`, `src/hub_data.js`; tests `hub_test.js`, `hub_check.js` | — | pending |
| 32 | source-page-viewer v2-deent (slide links and viewer; the slide under an answer; what the slide teaches) | `src/slide_ui.js`, `src/slide_peek_ui.js`, `src/slide_explain_ui.js`, `src/slide_data.js`; tests `slide_test.js`, `slideview_test.js` | — | pending (stores a setting: the viewer's window) |
| 33 | diseases-tab (condition cards with drug panels, by exam) | `src/dz_ui.js`, `src/dz_build.py`, `src/dz_data.js`; tests `dz_test.js`, `dz_check.js` | — | pending |
| 34 | practice-modes (Learn and Exam modes for the Quiz) | `src/modes_ui.js`; tests `modes_test.js`, `modes_check.js` | — | pending (stores a setting: the mode) |
| 35 | most-likely-stars v3-deent (stars in the reading tabs, by exam) | `src/likely_ui.js`, `src/likely_marks_ui.js`; tests `likely_marks_test.js`, `likely_check.js` | — | pending |
| 36 | professor-colours (one colour per professor across the site) | `src/prof_ui.js`, `src/prof_marks_ui.js`; test `prof_colors_test.js` | — | pending |
| 37 | exam-groups v2-deent (reading tabs in exam, then professor, folders) | `src/examfold_ui.js`; tests `examfold_test.js`, `examswitch_test.js` | — | built as the kit module exam-groups v2 (`features/exam-groups/current/`, branch `claude/exam-groups-v2-2026-12-16`, draft pull request titled "Port (incomplete)": the Diagrams tab's and Topics' exam folders, the core's `placeAnchor` wrapping and the professor initials badge are not ported, FEATURES.md Known issues); the merge waits for Louis's yes, because it stores a setting (the exam picked and the folders opened or closed) |
| 38 | narration on the kit core (guide walkthroughs, Hear the why, narrated figures) | `src/walk_ui.js`, `src/why_ui.js`, `src/dianarr_ui.js`; tests `walk_test.js`, `dianarr_test.js` | — | pending (stores a setting: the player's place) |
| 39 | glossary v4-deent (Glossary tab, Words in this question, My words; merge with item 18) | `src/glossary_ui.js`, `src/gloss_ui.js`; test `glossary_test.js` | — | pending (My words is new storage) |
| 40 | one-page-layouts (Quiz and exam paper all on one page; merge with item 21) | `src/topic_list_ui.js`, `src/exam_all_ui.js`; tests `topic_list_test.js`, `exam_all_test.js` | — | pending (stores a setting: the layout) |
| 41 | structure-atlas v2-deent (RDKit drawings, priority badges, structure in a guide) | `src/atlas_ui.js`, `src/gen_atlas.py`, `src/mol_ui.js`, `src/exfig_ui.js`; `coordinator/improvements.json` `rdkit-atlas-generator` | — | ported as `features/structure-atlas/` v2 (2026-12-16, kit pull request #118, from DEENT `955e7ba`, with `gen_exfig.py` and `verify_pubchem.py`; based on and needing #120, the `ux_test.js` count check); the merge waits for Louis's yes (stores a setting: `<ns>:atlas:ref`, `<ns>:atlas:shade`); switching DEENT onto it first needs `cmp: []` or a new priority on 10 DEENT questions (`FEATURES.md` structure-atlas) |
| 37 | exam-groups v2-deent (reading tabs in exam, then professor, folders) | `src/examfold_ui.js`; tests `examfold_test.js`, `examswitch_test.js` | — | pending (stores a setting: the exam and folders open) |
| 38 | narration on the kit core (guide walkthroughs, Hear the why, narrated figures) | `src/walk_ui.js`, `src/why_ui.js`, `src/dianarr_ui.js`; tests `walk_test.js`, `dianarr_test.js` | — | pending (stores a setting: the player's place) |
| 39 | glossary v4-deent (Glossary tab, Words in this question, My words; merge with item 18) | `src/glossary_ui.js`, `src/gloss_ui.js`; test `glossary_test.js` | — | pending (My words is new storage) |
| 40 | one-page-layouts (Quiz and exam paper all on one page; merge with item 21) | `src/topic_list_ui.js`, `src/exam_all_ui.js`; tests `topic_list_test.js`, `exam_all_test.js` | — | pending (stores a setting: the layout) |
| 41 | structure-atlas v2-deent (RDKit drawings, priority badges, structure in a guide) | `src/atlas_ui.js`, `src/gen_atlas.py`, `src/mol_ui.js`, `src/exfig_ui.js`; `coordinator/improvements.json` `rdkit-atlas-generator` | — | pending (stores a setting: the Atlas study controls) |
| 42 | case-dropdowns, display only (graded version: core-change list) | `src/dd_ui.js` | — | pending |
| 43 | handout-pages (the professor's handout as the topic page) | `src/handout_ui.js`; test `handout_test.js` | — | pending |
| 44 | lecture-video (recorded slides on the topic hub and in Guides) | `src/video_ui.js`, `src/video_data.js` | — | pending (after the site-size item in the core-change list) |

Left in DEENT as course-specific: `ftu_ui.js` (fingertip-unit practice for dermatology),
`eye_flow_ui.js` (the aqueous humor animation), `figph_ui.js` (obsolete since kit #90).

## Core changes found by the assessments (not nightly)

These change the engine itself, so they are done in a kit session, one pull request each
with a plain summary for Louis, not by the nightly porter: several exams on one site and
the next exam by date, with multi-day quizzes (BDK, Intro to Pharmacology); true/false
and typed-recall item types (fill in the blank is done: kit #97, 2026-11-09); questions placed by their own `lecture`; select-all with more than 10 options; a
converter hook for an older saved-progress format; tidying a professor's quoted words in question fields and course pages (Intro-Pharmacology `tidyQuoted`, `tidyHtml`); a generator step in the build; course
files kept beside the page and saved offline; the exam result kept after a reload, with
past attempts; and four check fixes (the scheduler test's skill names, ids with an
apostrophe, `test.js` under `fsrs`, a browser-test crash on large banks). Done and taken off
this list on 2026-12-10: fill in the blank (kit #97, 2026-11-09) and a paper for pools with
`marks:null` (`core/nullexam.js`, 2026-11-01; CHANGELOG.md 2026-11-01).

From DEENT's retro (2026-12-10; DEENT `main` `a9158c3`), for a kit session, one pull request
each:
- **Guides, Tell apart and Reference speed.** The core redraws these tabs on every visit, and
  `boxTables()` reads each table's styles right after placing it. On DEENT's build a tap on
  Guides took 14 to 15 s with the CPU slowed 4 times; DEENT keeps a drawing until the profile,
  the starred filter, the active exam or the tab's HTML changes, and reads all margins before
  making the boxes (`src/tabspeed_ui.js`, `dcd0283`, 2026-12-06, the measurement in its header).
  The same file indexes Exam sim's item families and Start's and Topics' questions by topic.
- **Weak spots "What to review next" as topic folders** (`src/review_ui.js`, `ff22a18`) and the
  **Start screen with a shorter tab strip** (`src/start_ui.js`, `1e1449f`): upgrades of core views.
- **Reading layout** (`FEATURES.md` reading-layout-deent): table cells as lines and phone cards,
  one sentence to a line, section spacing, "On this page" buttons, landing highlights, iPad and
  Mac layout with an auto-hiding tab strip (stores a setting), one sentence to a line or bullet points (stores a setting), Topics bars, the exam facts card,
  figure purpose sentences and source captions, wider step-through figures, and no working notes
  shown to students (`clean_ui.js`).
- **Graded case drop-downs**: a core item type for DEENT's display-only `dd_ui.js`.
- **Small core fixes** DEENT patches in course files: two pieces of core wording corrected after
  a student audit (`coretext_ui.js`, `ef15adf`); `glossify()` matching a term that is its
  capitals only (`gloss_ui.js`); one arrowhead definition per drawn figure, since figures share
  the marker id `arw` and Chromium then draws no arrowhead (`svgid_ui.js`, `33307d6`); the
  browser-tab icon link that `course.js` `share` no longer writes (`icon_ui.js`, `47dcbef`).
- **DEENT's edits to core tests.** DEENT's copies of nine core test files differ from the kit at
  its pin `64302e2` (`browser_test.js`, `exam_typed_test.js`, `flow_test.js`, `history_test.js`,
  `home_test.js`, `nullexam_test.js`, `optional_test.js`, `storage_test.js`, `ux_test.js`; 47
  changed lines in all). A kit update copies the kit's tests over them, so each change is either
  sent to the kit or lost.
- **Page and site size.** DEENT's `index.html` is 18,987,584 bytes (about 2.9 MB of it base64
  pictures and 3.8 MB inline SVG); Intro-Pharmacology's is 16,737,876. DEENT's published files
  come to about 790 MB (audio 449 MB, video 187 MB, slide pictures 64 MB), against GitHub
  Pages' limit of 1 GB for a published site (docs.github.com, "GitHub Pages limits", read
  2026-12-10). Splitting the page so each tab loads its data when opened, and keeping audio and
  video within a budget per course, would keep later courses under the limit and faster on a
  phone.

## Tier 5: starter features from APC (added 2026-12-04, numbered 2026-12-10)

Louis, 2026-12-04: "whatever features you think are new or useful that we don't have", and
that each is a headstart the course using it improves over time; when a course improves
one, the kit's version is updated as that happens. A starter is a first kit version. When
a course's own version of it gets better, the coordinator records an upgrade entry (a new
module version) in `coordinator/improvements.json`, found by its duplicate check, and the
porter builds it like any other port. The source is lglouis3-create/APC at `b11ec55`, from
a read-only scan on 2026-12-04; a port re-reads the lines. Proposed as items 22 to 26; numbered 45 to 49 on 2026-12-10 because Tier 2b already uses 22 and 23 and Tier 4 (DEENT) uses 27 to 44. Nothing is switched on in a live
course. Each port is one pull request for Louis's yes.

| Order | Item | APC source | Improvement entry | Status |
|---|---|---|---|---|
| 45 | rx-case-cards (prescription, label, stock bottle as cards; needs a new generator) | `images.json` `case_sl01..sl17`; `q99_order.js` 15-21 | `apc-rx-case-cards` | pending |
| 46 | guide-layout (cards, stations, ladders, layers, calculation cards; merge with DEENT's cardsx) | `q99_order.js` 23-55; `guide.js` | `apc-guide-layout-pieces` | pending |
| 47 | topic-order (`course.js` `topicOrder`; core pull request) | `q99_order.js` 7-13 | `apc-topic-order` | pending |
| 48 | sbar-practice (template section and question pattern) | `reference.js` 10; `q15_sbar.js` | `apc-sbar-practice` | pending |
| 49 | colored-chart-cases (compare with source-page-viewer first) | `q14_aafp_chart.js`; `images.json` `aafp_*` | `apc-colored-chart-cases` | pending |

