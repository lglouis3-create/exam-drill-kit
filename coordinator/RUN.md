# A coordinator run

What one run does, whether a scheduled task starts it or a person does ("run the
coordinator"). `KIT_DESIGN.md` §12 decision 10, `review/standing-autonomy-2026-11-03.md` and
`review/porter-policy.md` govern every step; where this file and they differ, the stricter
rule applies. A run never publishes a course site, never merges a course repository's main
(merging it publishes, because Pages serves main), and never weakens or skips a check.

## 0. Preflight

- `git fetch origin` in the kit and work from `origin/main`.
- Every repository in `coordinator/courses.json` must be reachable (`git ls-remote`), and
  pull requests readable with `gh api` or the GitHub tools. Git reads of a public repository
  work without attaching it; the GitHub API (pull requests, check runs) needs it attached to
  the run's session with credentials (`add_repo`, access "push"). A read that cannot be made
  is reported as "Access unavailable—status not checked", never as the repository or site
  being down, and the run does not attach a repository on its own.
- Node, Python and Chromium start. If the kit cannot be fetched, stop and report.

## 1. Plan

`node coordinator/coord.js plan --json`. Work in its order (priority, then course). A run does
at most **three** full items (`review`, `retrospective`, `deep-audit`); the rest carry over to
the next run, so deep work rotates across courses and no run reviews every repository.
`light`, `essential-check` and `published` checks are cheap and run for every course they
name. `skip` and `wait` do nothing.

## 2. Review, by kind

- **Every kind:** `node coordinator/coord.js published --course <id>`. A problem there is a
  high-severity registry item for that course.
- **review**: the course's commits from its checkpoint to its head (`git log`, `git diff
  --stat`), and only those: unchanged code is not read again.
  - For a kit course, run `src/run_checks.sh` on a clone.
  - Run a student workflow in Chromium on the live site and on `/preview/` when one exists:
    390 px and 1280 px, light and dark; a quiz, an exam paper, a missed-question
    explanation, weak spots, progress after a reload, offline after a first visit.
  - Look at the screenshots. Report what could not be opened as NOT RUN.
  - Compare each discovery with `FEATURES.md`, `review/port-queue.md` and `improvements.json`
    before adding anything.
- **exam-approaching**: the same, limited to the exam's coverage, stability, missing
  material and regressions. No redesign proposal goes out in the 7 days before an exam;
  findings wait in the registry with status `deferred` and the reason "exam week".
- **light**: open registry items for the course, the release check, and whether
  `inDevelopment` matches the schedule (an exam within 14 days with no material in
  development is a high-severity item). No full review.
- **retrospective**: the plan lists it as due; the run records that in its report and does
  not write one on its own. A retrospective is written only when Louis asks for one (Mode 6).
  Starting retrospectives without being asked is not allowed (step 3).
- **deep-audit**: the retrospective's questions across all courses using the same features,
  plus the browser workflow above. Done once per quarter per completed course.
- **essential-check**: the course's checks only.

## 3. Improvements: recorded, and every reusable feature queued

A run records what it finds in `improvements.json` (in step 4's bookkeeping pull request).
Louis's decisions of 2026-12-02 ("Lets do your recommendation"; then: "can it be as many as it
notices", and trial a feature switched on, compared with before) set these rules:

- **Every** recorded improvement that is a reusable optional feature and passes the duplicate
  check is queued in the same run, in priority order. There is no per-run cap; the Kit feature
  port task builds them in queue order under `review/porter-policy.md`.
- **New or upgrade.** The duplicate check (`FEATURES.md`, `review/port-queue.md`, open pull
  requests, the feature's `module.json` version) also asks whether the kit already has the same
  feature. If a course's version does more or does it better, the entry is queued as an
  **upgrade** of that module (a new module version, as drug-list-tab v2 was), naming what the
  better version adds and what must stay the same. The old version stays in use until a course is
  updated. A feature the kit already has in an equal or better form is recorded and not queued.
- **Each queue entry carries an evaluation plan**: the student benefit, the acceptance criteria,
  and how "better than before" will be judged. Allowed measures: the kit's checks with no
  regression; measured effects the feature is built to change (for example taps to reach a
  view, or the time a view takes); and Louis's own exported answer history, compared for the
  same material before and after, which cannot show cause by itself. Where no measure is
  possible, the entry says so.
- **Trial, not live.** A built module is off in every course until a course is updated. The
  Kit update run (its own rules, `skill/SKILL.md` Mode 7) may build a course's `/preview/` with
  the module on, run the course's checks, compare the preview with the live page by the
  evaluation plan, and log the result. The coordinator does none of this.
- **Decision.** A clear pass with no risk may be published as a routine update where
  `review/standing-autonomy-2026-11-08.md` and Louis's working rules of 2026-12-10
  (`review/standing-autonomy-2026-12-10.md`) allow it: a kit feature that fits the course's
  material and exam style is turned on and reported in the weekly summary. A feature that saves
  new data in the browser, changes course content or removes a feature stays at `/preview/`
  and Louis is asked, with the comparison and its pros and cons.
  When the evaluation cannot decide (no measure, a tie, or a mixed result), Louis is asked.
- **Kit only for the run itself.** The coordinator opens nothing in a course repository.
- **Not prepared by a run:** a core change, a change to progress storage, import, recovery or
  scheduling, and any retrospective. These are recorded and sent to Louis for his yes or no;
  a retrospective is written only when he asks for one (Mode 6).
- No item is queued in the 7 days before an exam of the course it comes from; it stays
  `deferred` with the reason "exam week".

## 4. Record

- **One bookkeeping pull request per run**, `coordinator/run-<YYYY-MM-DD>`, containing:
  - `state.json`: for each course reviewed, the head it covered, the time, the kind, and the
    record file;
  - `improvements.json`;
  - `automations.json`: this run's own entry and the last runs read from the scheduled tasks;
  - `state.json` `lastSeen`: the output of `node coordinator/coord.js lastseen`, so the dashboard
    in a new container can still show each repository's last successful read and its time;
  - any new retrospective.
- It is bookkeeping under decision 10: it merges after an independent review and green
  checks, with a comment naming both. Its description carries "Approval: not needed
  (bookkeeping under decision 10)". The Kit checks job "Coordinator records and logic" is one
  of the jobs every kit pull request runs, so it counts among the required checks under
  decision 10 like every other job of that run.
- A run that changed no record opens no pull request.
- The run never reviews its own bookkeeping commits: they change only the kit, and the kit is
  not a course.

## 5. Report

One message to Louis when something waits for him (a pull request for his yes or no, a
preview, a design decision), when there is a confirmed progress-loss risk or a live site
problem, or when any course changed on its own since the last run. That last part is the
weekly summary of Louis's working rules (2026-12-10, `skill/SKILL.md`): each change made
without asking him, read from the course's `reviews/LOG.md` and its commits, with the
course, what changed, why, and how to undo it. A push notification goes out only for a
confirmed progress-loss risk or a live site problem. A run with nothing new ends with one
line per course.
