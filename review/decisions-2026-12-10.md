# Louis's decisions on the waiting kit approvals (2026-12-10)

The channel put every waiting approval on one decision sheet (A1 to C4) on 2026-12-10, with a
suggested answer for each. Louis approved the suggested list, with the note on A1 recorded
in his own words ("For A1: My only thing is the every feature stays off, the purpose of the
exam drill is to evaluate the course material [...]"; the rule it sets is proposed in
`review/standing-autonomy-2026-12-10.md`, pull request #113, merged on his yes of 2026-12-10). Each approved pull request merges only after
an independent review and green checks, and only while it is what the sheet described.
Merged on 2026-12-10 this way: #23, #30, #49, #56, #103 and #107.

| Code | Decision | Louis's answer | Pull requests |
|---|---|---|---|
| A1 | New browser storage for 15 features | yes, all 15 (below) | drafts #11, #14, #15, #16, #20, #21, #22, #26; queue items 32, 34, 37 to 41 |
| A2 | The list of core fixes found by the port work | yes, the document; each fix stays its own pull request for his yes | #30 |
| A3 | The weekly coordinator run queues every reusable feature it notices | yes, after bringing it up to date | #103 |
| B1 | How concept-statuses shows mastery | A to D yes; E and F held | #23 (document); A to D go into #19 |
| B2 | APC as a reference course with five starters | yes, after renumbering (items 45 to 49) | #107 |
| C1 | Held answer history survives settling a departed tab's record | yes | #56 |
| C2 | A refused exam-paper save is warned about, exported and kept | yes, after bringing it up to date | #53 |
| C3 | The per-tab record's storage cost | the report only; the per-save time limit is held | #66 (added as a record: see below) |
| C4 | Worksheet ink in IndexedDB | the investigation record yes; ink storage held | #49 yes; #81 held |

## A1: storage approved

Each feature below may keep what it names in the browser, once it is finished, reviewed and
its checks pass. Turning one on in a course still saves new data there, so the first
switch-on in each course asks him; that ask tells and shows him, in plain words, what it
will do for the site and how it helps him study, with a `/preview/` example (his answer of 2026-12-10, `review/standing-autonomy-2026-12-10.md` §4).

| Feature | What it keeps | Where it waits |
|---|---|---|
| plan-the-problem | set-up repair marks (`DB.setup`) | draft #11 |
| pair-up-drills | its drill data (`DB.pairup`) | draft #14 |
| short-answer-graphs | typed short answers (`DB.sa`) | draft #15 |
| study-controls | flags and layout (`DB.flags`, `DB.layout`) | draft #16 |
| theme | the chosen theme (`<namespace>:theme`) | draft #20 |
| paper-picker | the chosen exam (`DB.paperPicker`) | draft #21 |
| quiz-prep-cards | hidden cards (`<namespace>:quizhide:`) | draft #22 |
| notes | notes (`DB.notes`) | draft #26 |
| source-page-viewer v2-deent | the viewer's window | queue item 32 |
| practice-modes | the mode | queue item 34 |
| exam-groups v2-deent | the exam and folders open | queue item 37 |
| narration | the player's place | queue item 38 |
| glossary v4-deent | My words | queue item 39 |
| one-page-layouts | the layout | queue item 40 |
| structure-atlas v2-deent | the Atlas study controls | queue item 41 |

Worksheet ink (draft #17) is not in this approval; it waits on C4.

## Held, and the storage report

- **C3, the report (#66):** held at first, because the sheet described it as recommending
  a compressed record, while its document at head `0ff37ee` recommends keeping today's full
  copy and adopting no compression until phone timings exist. Louis was told, and on
  2026-12-10 answered "Do whatever you feel is best": it was merged as a record only on
  2026-12-10, with its title corrected. No storage change comes from it.
- **C2, the exam-paper fix (#53):** approved, but not merged. Bringing it up to date with
  `main` conflicts in `core/shell.html` and `core/views.js` (and in `CHANGELOG.md` and
  `core/run_checks.sh`) with the later change that parks
  a running paper per profile (`parkSession`, `resumeSession`, `EX.owner`, from `eaebd56`).
  Both change what happens to a paper on a profile switch, so the update is a redesign of
  that interplay, not a mechanical merge. It needs a rework, its checks and an independent
  review before it can merge.
- **C3, the per-save time limit:** the report proposes 200 ms; Louis has not set it.
- **C4, ink storage (#81):** waits for real iPhone or iPad and Android tests.
- **B1, E and F:** the two optional core changes.
