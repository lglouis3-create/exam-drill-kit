# Third-party design skills

Copied unchanged from their public repositories for kit and course design work: first on
2026-12-17, refreshed to the newest versions on 2027-01-01 at Louis's request ("Yes refresh",
"Then add the new skills please"; he chose the 13 of Emil Kowalski's skills that fit the
drill sites). Each folder keeps its project's license file, copied from the repository root.

| Skill | Source | Commit | License |
|---|---|---|---|
| `impeccable` (v4.13.22) | https://github.com/pbakaus/impeccable, `plugin/skills/impeccable/` | `9675a0585dc029209807bc9cf8ae61a3a0999ca2` | Apache-2.0 |
| `emil-design-eng`, `choreograph`, `gestures`, `improve-animations`, `mobile-native`, `break-ui`, `fix-layout-shift`, `apple-design`, `prototype`, `ui-research`, `animation-vocabulary`, `learn-taste`, `ask-emil` | https://github.com/emilkowalski/skills, `skills/<name>/` | `68bb9f8d35d914dc699e2e2e0540ab88d80f3717` | MIT |

Left out on purpose (Louis, 2027-01-01): `animate-expo` (React Native), `write-swift` (native
iOS code), `ask-sonner` (a React toast library; the drill sites are plain HTML and
JavaScript), `pick-ui-library` (add-on libraries, which the self-contained sites avoid) and
`find-me-a-prompt` (fetches prompts from aiforui.dev, which sessions usually cannot reach).
`ask-emil` still names those five; they are not installed here.

Notes:
- `impeccable/scripts/impeccable` downloads a prebuilt engine binary on its first run and checks it
  against `scripts/engine-checksums.txt`. If a session refuses or cannot run it, the skill's own
  "Launcher unavailable" path reads PRODUCT.md and DESIGN.md directly and continues.
  That engine binary has not been audited here, and it may ask whether to share usage data;
  a kit session declines usage sharing, and an unattended run does not start the engine.
- Emil Kowalski's skills contain no scripts; their links are documentation pages.
  `fix-layout-shift` suggests adding Playwright to a project, and `ask-emil` suggests add-on UI
  libraries: a kit or course session does not commit new dependencies to a drill site.
- To update a skill, copy the newer folder over this one and change the commit above.
- These skills guide design and motion only. Course content rules, the checks in `core/`, and
  Louis's approval rules still decide what changes on a site.
