# Third-party design skills

Copied unchanged from their public repositories on 2026-12-17 for kit and course design work.
Each folder keeps its own license file.

| Skill | Source | Commit | License |
|---|---|---|---|
| `impeccable` (v4.13.16) | https://github.com/pbakaus/impeccable, `plugin/skills/impeccable/` | `e27f603ee6259fd7a7bc1429b9006a1bb3f16bca` | Apache-2.0 |
| `emil-design-eng` | https://github.com/emilkowalski/skills, `skills/emil-design-eng/` | `82d613b20ae1ef6e8c1951232d8f8edabf784f95` | MIT |

Notes:
- `impeccable/scripts/impeccable` downloads a prebuilt engine binary on its first run and checks it
  against `scripts/engine-checksums.txt`. If a session refuses or cannot run it, the skill's own
  "Launcher unavailable" path reads PRODUCT.md and DESIGN.md directly and continues.
- To update either skill, copy the newer folder over this one and change the commit above.
- These skills guide design and motion only. Course content rules, the checks in `core/`, and
  Louis's approval rules still decide what changes on a site.
