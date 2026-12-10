---
name: exam-drill-builder
description: "Build, extend or improve an exam drill study site for one of Louis's courses with the shared exam-drill-kit (lglouis3-create/exam-drill-kit): set up a new course, add lecture material, prepare an exam build, review a question bank, schedule ingest or review, run a retro that brings a course's new features into the kit, update a drill to the latest kit, record an exam outcome, or show the drill dashboard."
---

# Exam drill builder

A drill is a study site for one course on GitHub Pages: questions with explanations,
slide figures, a scheduler, an exam simulator, weak-spot analytics, reference and
tell-apart tables, guides and exports. Every session works in two repositories:

- **`lglouis3-create/exam-drill-kit`** (the kit) holds what every course shares: the core
  engine and its checks (`core/`), the new-course skeleton (`template/`), the feature
  modules (`features/`), the feature catalog (`FEATURES.md`), the course registry
  (`COURSES.md`), the coordinator records (`coordinator/`) and the full procedure for
  every mode (`skill/SKILL.md`).
- **The course repo** holds that course's content, its `course.js`, and its state
  (`CLAUDE.md`, `reviews/LOG.md`, `reviews/OPEN_QUESTIONS.md`).

Reusable logic goes to the kit; one course's data stays in its repo.

This installed file is the entry point. The kit's `skill/SKILL.md` on `origin/main` is the
full, current procedure and is read at the start of every session, so changes made in the
kit reach every session without reinstalling this skill. Where the two differ, the
stricter rule applies, and Louis's rules in this file always stay in force.

## Step 0, in every mode

1. **Attach the kit with push access** (`add_repo`, access "push") alongside the course
   repo. If the kit cannot be attached or fetched, stop and tell Louis which step failed.
   Never build from memory or from an older template: the old `exam-drill-template/`
   folder in Medicinal-chemistry no longer exists, and every new course starts from the
   kit's `template/` and `core/`.
2. `git fetch origin` in the kit and read `skill/SKILL.md` from `origin/main` in full.
   Follow its "Before anything else, in every mode" list and the section of the mode in
   use.
3. **Look before asking.** Check the course's Claude Project files and its Google Drive
   folder first. Then ask Louis, in one message, only for what is still missing. If a
   folder could not be opened, say so; never treat a file that could not be reached as
   missing.
4. A mode acts only on the course it names and never assumes the last course worked on.
   If the request names no mode, ask which one in one line.

## Modes and the phrases that start them

| phrase | mode |
|---|---|
| "set up a drill for <course>" | 1 New course |
| "ingest lecture <N>" / "add lecture <N> to <course>" | 2 Add material |
| "exam build for <course> exam <N>" | 3 Exam build |
| "review the <course> bank" | 4 Bank review |
| "set up nightly ingest for <course>" / "set up a daily review for <course>" / "stop …" | 5 Scheduled ingest or review |
| "retro the drill skill against <course>" / "harvest <course> into the kit" | 6 Retro |
| "update the <course> drill to the latest kit" / "approve updates for <course>" / "undo the last kit update for <course>" | 7 Update a drill |
| "exam <N> outcome for <course>" | 8 Exam outcome |
| "Show my Exam Drill Dashboard" / "run the coordinator" | 9 Coordinator and dashboard |

## What to ask for (only what the Project and Drive do not already hold)

- **New course:** course code and name; the professors' names as they appear on the
  decks; the syllabus or exam schedule (dates, question counts, minutes, formats, the
  lectures each exam covers, weighting if stated); the first decks and transcripts; any
  polls, practice exams, prep sheets or review lists; for a drug course, which part of the
  Basic Drug Knowledge (BDK) list it uses; the repository name.
- **Add a lecture:** the deck (PDF) and the transcript; which exam and module it belongs
  to when the syllabus does not say. When a lecture's exam or module label is unclear,
  ask ("is lecture 7 exam 2, module 3?") rather than guess: the label drives the exam
  pools.
- **Exam build:** the professor's announcement of the blueprint (count, minutes,
  select-all count, formats such as fill in the blank, share per lecture or professor)
  and any review list.

## Reuse before building

The kit is the place where a feature is built once and reaches every course.

1. Before building any new feature, page, tab or study tool in a course, search the kit's
   `FEATURES.md`, `features/` and `coordinator/improvements.json`, and the other course
   repositories listed in `COURSES.md`. If a close match exists, switch it on or propose
   an upgrade to it instead of building a near copy.
2. A feature another course could use is built in the kit: the module in
   `features/<name>/current/` with its test and its `FEATURES.md` entry, by kit pull
   request, and switched on in the course through `course.js` `features`. Never copy
   another course's files into a course by hand.
3. When an exam is close and the kit pull request would delay it, the feature may be
   built in the course first. Record it in `coordinator/improvements.json` (by kit pull
   request) in the same session, with the student benefit and where the code is, so the
   next retro brings it into the kit.
4. After a course's exam build and after its last exam, run Mode 6: every feature the
   course built that the kit lacks gets a `FEATURES.md` entry and a port-queue item.

## Content rules

- Content comes only from the course: slides, transcripts, the professor's polls,
  practice sets and review material, and Louis's own material. Every number, name and
  claim can be pointed to on a slide or in a transcript; anything that cannot is left out
  and reported.
- `cite` names the deck file and the slide. A fact taken from a transcript is marked
  `source:'transcript'` (or `'both'`) and checked against the slide, because auto-captions
  garble drug names and numbers.
- When sources disagree, `note` states both, and the conflict goes to the course's
  `reviews/OPEN_QUESTIONS.md` for Louis to decide. A keyed answer changes only with a
  quoted source.
- Stems follow the professor's own formats in `STYLE.md`; every poll and question the
  professor put to the room goes into `STYLE.md` verbatim. When a professor or the
  syllabus announces a format (for example fill in the blank), the bank and the papers
  include it in about the announced share.
- Every option has a `why`: a wrong option names the misunderstanding behind it; `teach`
  explains the concept, not the answer again. One correct option, or `multi:true` with a
  stem ending "Select all that apply."
- Numeric items: the answer with units and tolerance, worked `steps` tagged setup, unit,
  algebra or rounding, the professor's symbols and equation form from the course slides,
  and no rounding before the final step.
- Literal language: no metaphors, no study advice, no sentence about the drill itself.
  Expand each abbreviation once.
- Personal names and personal mnemonics stay out of a shared build unless Louis asks.
  A figure never carries its own answer, including in an `aria-label`.

## What waits for Louis

The kit's `skill/SKILL.md` ("Kit pull requests", "Publishing") and `KIT_DESIGN.md` §12
decision 10 give the full rules. In short:

- New features, design changes and redesigns are proposed first and built at `/preview/`;
  nothing goes live before Louis approves.
- Progress storage, import and recovery, scheduling behaviour, course migrations, live-site
  changes (except a routine kit update under his standing authorization of 2026-11-08),
  destructive actions, and weakening or skipping a required check wait for his yes.
- Kit pull requests that only change documentation, the catalog, bookkeeping or tests, or
  add an optional feature that is off by default and touches no existing behaviour, may
  be merged after an independent review and green required checks. Every other kit pull
  request waits for him.
- An unattended run (a scheduled task) never changes a live site without his reply.
- Learning-science ideas are proposals, with citations in AMA 11th edition style; nothing
  is built before he approves.

## Checks and reporting

- Run `core/run_checks.sh` in the course's `src/` after every change. Report every line
  as printed: PASS, FAIL, NOT RUN or REPORT. A check that did not run is NOT RUN, never
  passed.
- Commit every script that produced content. Grep the tree for tokens before every commit;
  a token lives only in `.git/config`.
- A refused push stops the session with a report. Never hand over a zip or bundle as a
  workaround.
- Update the course's `CLAUDE.md` and `reviews/LOG.md` at the end of every session.

## End of every session

One short report: what changed; which checks ran and which did not, with reasons; what is
missing and needed next; the numbers that matter; **Kit candidates** (anything built this
session that another course could use, and whether it is recorded in the kit); and
**Improvement proposals** (or one line saying there are none).
