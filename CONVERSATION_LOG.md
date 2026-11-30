# CONVERSATION LOG: Pack & Delve (RTDX_AI_Portfolio)

> ## Current state (2026-11-30): read this first
> **Into The Oblivion.** Phases 0-9, the final test pass, and the collection update (one monster per species, 4 companions in the
> square, 15 species; D-115 to D-120) are all committed and pushed to the private repository. The user kept the Mutterstacks at wild
> x0.35 and the join chance at 5% (act 2 simulates easy; collecting is slow). Next: the user plays through `PLAYTHROUGH.md`; fix what
> they report. Package `into-the-oblivion.zip` only when asked.
> Rules: `CLAUDE.md`. Design: `DESIGN.md`. Decisions: `DECISIONS.md`.
> **Everything below down to section 10 describes the old A/B prototype and is history.**

> **PIVOT (2026-11-30):** the project is now **"Into The Oblivion"**, a real game. Sections 1-9 below describe the old
> "Pack & Delve" A/B prototype. For current rules read `CLAUDE.md`, the design in `DESIGN.md`, and section 10 at the bottom.

Read this first in a new session, then `CLAUDE.md` (the brief) and `DECISIONS.md` (every decision, with who decided).
Last updated: 2026-11-23 (after the art pass, item rename and GitHub publish, section 10). This log is for the designer and for future AI sessions. It is NOT part of the shipped game.

## 1. Project in one paragraph
A small vanilla-JS browser game (ES modules, Canvas dungeon, HTML/CSS menus, no framework, no build step, no CDN)
for a game-design portfolio. It tests one hypothesis from a reverse design of an inventory system in a reference
roguelike: pre-dungeon prep is a chore because there is no saved loadout; saved presets plus a one-press Apply
should cut prep time and make players tailor kits, without making the game easier.
Two versions share one build with IDENTICAL rules: **A** (separate town menus) and **B** (adds a Prep screen with
3 presets + "Last run"). Working title: "Pack & Delve" / "채비와 탐험". All names, shapes and sounds are original.

## 2. How to work in this project (important)
- **Exact project path (copy it, never retype it):**
  `C:\Users\kille\OneDrive\바탕 화면\Games Made\RTDX_AI_Portfolio`
  The Desktop is the Korean-named `바탕 화면` (with a space) inside OneDrive. In PowerShell build it with
  `Join-Path ([Environment]::GetFolderPath('Desktop')) 'Games Made\RTDX_AI_Portfolio'`.
  **Pitfall:** the AI repeatedly mistyped `바탕` as `バ탕`, creating stray folders under `C:\Users\kille\OneDrive\`
  (each time deleted). Later edits used a PowerShell helper that builds the path and verifies each replacement.
- Process rules from the brief: work in small steps; after each step list files changed, how to run, and a
  3-item manual checklist; log every decision in DECISIONS.md (date, decision, alternatives, who decided, why);
  ask before adding any feature or rule not in the brief; every on-screen string comes from `data/strings.js`
  (Korean + English); every tunable number lives in `data/balance.js`; seeded RNG for everything random.
- **Dev server:** `serve.ps1` (PowerShell static server, no Python/Node needed) -> `http://localhost:8080/`.
  It was stopped by the system for low memory and not restarted. Start: `powershell -ExecutionPolicy Bypass -File serve.ps1`.
  ES modules do not load from `file://`.
- **Node:** not installed on this PC. A portable Node download was refused by the permission system, so
  `node tests/run.mjs` has NOT been run under Node (it passes in the browser: `tests/run-browser.html`).
- Do not kill all `msedge` processes (denied, and it could close the user's browser). Test pages are run with a
  timeout and only the child process is killed.

## 3. What was asked and built, in order
Each step lists the user's request (condensed), the result, and where the decisions are.

**Step 0: Setup (D-001..D-008).** Create CLAUDE.md (the brief) and DECISIONS.md, no code. Folder was missing, the user approved creating it.
Open questions Q-1..Q-8 were listed.

**Step 1: Scaffold (D-009..D-012).** 960x640 area scaled to fit; scene manager (Title, Town, Prep (B only), Dungeon, Results);
Title with language toggle, version select, tester ID, seed, Start; URL params `?v=a|b`, `?lang=ko|en`, `?seed=`;
i18n from `data/strings.js` with instant switching; input (arrows/WASD, Enter, Esc, mouse); language and tester ID in localStorage.

**Step 2: Inventory (D-013..D-016).** `data/balance.js`, `data/items.js` (12 items), pure `systems/inventory.js`
(add, remove, deposit, withdraw, buy, sell, isFull, loseAllOnDefeat + money transfers). Toolbox 16 slots, no stacking;
Storage unlimited; wallet vs bank; start 300 money. Prices were AI placeholders.

**Step 3: Town (D-017..D-019).** 20x14 walkable town, four counters (Storage, Shop, Job Board, Dungeon Gate), each with its own
menu, one menu at a time; no shared view of the whole kit in A. Reusable `ui/zonemenu.js`.

**Step 4: Version B Prep screen (D-020..D-023).** One screen: presets, Toolbox, Storage, Shop prices, money. Up to 3 named presets +
automatic "Last run"; save/edit(+/-)/rename/apply. Apply = deposit valuables and non-preset items, withdraw, buy missing, summary,
live warning above Enter Dungeon. Uses the same inventory functions as A. `systems/prep.js`.

**Step 5: Dungeon (D-024..D-028).** 3 floors from the seed (4-6 rooms, 40x28, one staircase), turn-based, player 60 HP / hunger 100
(-1 per 2 turns), Strike (15 dmg, 15 PP) and Wave (10 dmg all adjacent, 8 PP), no free attack, 3 enemy types with chase AI,
items on the floor, Toolbox menu (use/drop/throw), defeat loses Toolbox + wallet, job reward on clear. Modules in `systems/`:
`dungeon-gen, combat, ai, itemfx, run, grid, log`. Balance tuned with a bot (`tests/sim.html`): full kit clears ~91%, empty ~19%.
Fog of war was added (not in the brief).

**Step 6: Telemetry and playtest mode (D-029..D-035).** `systems/telemetry.js`: one row per run, 18 columns, localStorage (try/catch);
required 1-5 rating on Results; Title "Playtest mode" (3 runs one version, 3 the other; odd tester number = A first, even = B first; state resets at the switch);
hidden Data screen (Shift+D on the Title): table, Export CSV (UTF-8 BOM), Clear data with confirmation. Each run now has its own dungeon (seed + run number).

**Step 7: First-minute clarity (D-036..D-043).** First-time tips, permanent corner controls hint, WebAudio beeps (no files), screen shake
on damage, flashing "Toolbox full", category colours + shapes in every menu (`data/categories.js`), string parity audit
(223 keys in both languages), original-IP audit (see open question on item names). Code-name `RTDX` renamed `packdelve` in shipped code.

**Step 8: Node tests (D-044).** `tests/run.mjs` (29 tests, no framework): inventory rules, preset Apply, A/B fairness, telemetry CSV.
The per-run seed is now `runRng(baseRng, runIndex)` in `systems/run.js`.

## 4. Current file map
```
index.html  main.js  style.css  serve.ps1  package.json   CLAUDE.md  DECISIONS.md  CONVERSATION_LOG.md
core/       state, scenes, input, i18n, rng, storage, audio
data/       balance, items, enemies, moves, jobs, town, categories, strings
systems/    inventory, prep, dungeon-gen, grid, combat, ai, itemfx, run, log, telemetry, playtest
scenes/     title, town, prep, dungeon, results, data
ui/         dom, menu, zonemenu, storage-menu, shop-menu, jobboard-menu, gate-menu, toolbox-menu, controls, tips, feedback
tests/      inventory, prep, prep-ui, town, dungeon, dungeon-ui, telemetry, telemetry-ui, feedback, strings, run.mjs (+ run-browser.html), sim
```
**Ship to itch.io (zip):** `index.html`, `main.js`, `style.css`, `core/`, `data/`, `systems/`, `scenes/`, `ui/` only.
Leave out `tests/`, `serve.ps1`, `package.json`, `CLAUDE.md`, `DECISIONS.md`, `CONVERSATION_LOG.md`.

## 5. Tests (all passing at the last run)
Browser pages (need the dev server), run in headless Edge with a timeout:
inventory 38, prep 25, prep-ui 26, town 27, dungeon 54, dungeon-ui 27, telemetry 40, telemetry-ui 65, feedback 32,
strings+scan 11, run.mjs in the browser 29 (= 374 checks). `tests/sim.html?n=150&dawdle=0.3` is the balance simulation (re-run after any number change).
Node: `node tests/run.mjs` (Node 18+), not yet run.
The `tests/*-ui.html` pages drive the real game with synthetic key presses (the Title needs 4 Down presses to reach Start).

## 6. Open items and questions for the designer
1. **Item names and terms that match the reference series (D-042):** Ether, Elixir, Escape Orb, Blast Seed, Big Apple, Apple, Revive Seed,
   Sleep Orb, "PP", "Toolbox". Suggested originals are in DECISIONS.md. Not renamed without approval.
2. **Run `node tests/run.mjs` once** on a machine with Node and report any difference.
3. Job Board: all three jobs are now on floor 3 and differ only in reward (the richest always wins). Is a job required to enter? (currently not).
4. Presets are not saved between page reloads (only language, tester ID, tips seen and telemetry rows are).
5. A mute key for the beeps was not added (not in the brief).
6. Data lives in each tester's own browser; testers must export their CSV and send it.
7. Q-2/Q-5/Q-6 of the original question list were answered provisionally by later briefs (single character, one 3-floor dungeon).
8. Balance numbers are placeholders tuned with a bot, not with humans. Verify with real playtests.
9. The 1-minute "controls without explanation" pass bar needs a human check with new testers (checklist in the step-7 message).
10. **A/B bias from tips (not fixed):** only Version B shows the Prep tip, and tips appear during the prep clock on a tester's first
    visit (remembered per browser), so reading them adds to `prep_seconds`/`prep_inputs`. Options: no tips in playtest mode, or an equivalent tip in A.
11. Known rough edges: the dungeon tip covers the top map rows for ~12 s (an early "Toolbox full" flash can hide behind it); 9 Korean
    strings use the awkward particle form like "을(를)"; the canvas is not resized for high-DPI sharpness.
12. Only headless Edge (Chromium) was used for testing. Firefox, Safari, touch and the real itch.io iframe (localStorage, downloads, audio)
    are untested; fallbacks exist for all three.
13. `CLAUDE.md` is partly stale: it still says "Do not write game code until the user approves the plan" and recommends a Python/Node
    server, but neither Python nor Node is installed on this PC.

## 7. Ideas for future expansion (none are started)
More dungeons/floors and per-dungeon recommended kits; more enemy types and tactical items; presets saved to localStorage;
a results dashboard for several testers; sprite/art pass; accessibility options (mute, reduced motion is already respected);
a script that builds the itch.io zip; telemetry timestamps.

## 8. Where to find things
- Tunable numbers: `data/balance.js` (inventory, money, jobs, dungeon, enemies, loot weights, feedback, playtest).
- All text: `data/strings.js`. Item/enemy names are authored in `items.js` / `enemies.js` and exposed as `item.<id>` / `enemy.<id>` keys.
- Town layout: `data/town.js`. Category colours/shapes: `data/categories.js`.
- Engine events for sound/shake: `systems/log.js` `emit()`; the Dungeon scene turns them into feedback.

## 9. Latest status and session events (most recent last)
- **Step 8 done:** `tests/run.mjs` (29 tests) written; passes in headless Edge via `tests/run-browser.html`; NOT run under Node
  (Node is not installed; running a downloaded portable Node was refused by the permission system). `package.json` (`"type": "module"`)
  and `runRng()` in `systems/run.js` were added for it. All 11 browser suites passed after that refactor (374 checks).
- **Dev server stopped:** the system stopped the background server for low memory. It was NOT restarted. Browser test pages and the
  game itself need it; `node tests/run.mjs` does not. Restart on request: `powershell -ExecutionPolicy Bypass -File serve.ps1` in the project folder.
- **Permission denials to remember:** (1) killing all `msedge` processes; (2) running the downloaded portable Node
  (it sits unused in the session scratch folder, not in the project). Do not retry either without the user's say.
- **Health check (project folder):** no stray `バ탕 화면` folder, OneDrive holds only `바탕 화면` plus the user's own folders, no leftover
  temp files (`_shot.html` etc. were deleted), file counts: 44 .js, 13 .html, 3 .md, 1 .mjs, 1 .json, 1 .ps1, 1 .css.
- **Next steps the user may ask for:** restart the server and re-run all suites; fix the tip bias (item 10 above); rename the items that
  match the reference series (D-042); update `CLAUDE.md`; run `node tests/run.mjs` on a machine with Node.
- **Step 9 done (itch.io build, D-045):** `build/RTDX_AI_Portfolio.zip` (46 game files, ~65 KB, `index.html` at the zip root) built by
  `build/make-zip.ps1`; `UPLOAD.md` has the itch.io steps. Fixed the leftover `RTDX_AI_Portfolio` page title in `index.html`. The server was
  restarted at the user's request to test; it is running on port 8080 for now (it may be stopped again if memory is low).
  Not yet done: the actual upload (needs the user's itch.io account) and checking the live page.
- **GitHub Pages option prepared (D-046):** `build/github-pages/` (built by `build/make-pages.ps1`) + `GITHUB_PAGES.md`. Nothing was published; the user
  must create the repository and enable Pages. Tested under a `/pack-and-delve/` subfolder (no errors).

## 10. Session: publish to GitHub Pages, art pass, item rename (2026-11-23)
- **Wrong turn first:** a session started in `C:\Users\kille\RTDX_AI_Portfolio` (NOT the Desktop project) and first built an unrelated
  tower defense, then a Mystery Dungeon-style crawler, because "RTDX" was read as other things. Both were replaced. The real game is the
  Pack & Delve project described above. Lesson: read this log before building anything.
- **Published:** public repo https://github.com/koreanpotato1213/RTDX_AI_Portfolio (account koreanpotato1213), GitHub Pages from `main` /,
  live at https://koreanpotato1213.github.io/RTDX_AI_Portfolio/. Git was installed with winget (`Git.Git`); `gh auth setup-git` was run so
  `git push` uses the gh login. The commit email is the GitHub noreply address.
- **Two folders now exist:** the Desktop project (source of truth, has tests/docs/build) and `C:\Users\kille\RTDX_AI_Portfolio` (the git repo,
  shipped files only + `.nojekyll`). Changes made in the repo copy are NOT in the Desktop copy and vice versa. Sync is manual.
- **Art pass (D-047, in the repo copy only):** new `ui/art.js` (all art drawn in code, cached tiles, hash-based variation, no game RNG).
  Dungeon: brick walls, cracked/mossy floors, hero light, fox-like hero facing the move direction, slime/triangle/horned-block enemies
  (sleeping ones show "z"), glowing gem items (category colour AND shape kept), pulsing stairs and target ring. Town: grass, flowers,
  cobbled paths, rug, four stalls (chest, awning shop, notice board, portal arch), label pills. All screens: gradient backdrop with
  drifting motes (`drawBackdrop` in `main.js`), panel/button/bar styling appended to `style.css`. Rules, balance and strings untouched.
  Reduced-motion is respected. Verified only by headless Edge screenshots of the art; the full game and tests were not re-run.
- **Item rename (D-042 answered by the designer):** display names only, in `data/items.js` and two `log.reviveAuto` strings. Berry -> Oran Berry,
  Revive Seed -> Reviver Seed, Sleep Orb -> Slumber Orb, Throw Stone -> Gravelerock. Apple, Big Apple, Ether, Elixir, Escape Orb, Blast Seed
  already matched. Item ids, balance and telemetry are unchanged. The Korean names (오랭열매, 리바이버 씨앗, 슬럼버 구슬, 그래블록) are transliterations
  and NOT verified against the official Korean game. "Gold Nugget" and "Shiny Gem" were left (exact in-game names unknown). Enemies not renamed.
- **IP note:** the live repo is public and now uses Nintendo item names. No Nintendo art or sprites are used. Keep it that way.
- **Open:** apply the art pass and renames to the Desktop copy (or make the repo the source of truth); update CLAUDE.md/DECISIONS.md with D-047;
  `node tests/run.mjs` still not run under Node; items 1-13 in section 6 still apply (item 1 is now partly resolved).

## 10. Into The Oblivion: progress
- **Phase 0 (2026-11-30):** user gave the new brief (phases 0-7, stop after each and wait for "go"). Rewrote `CLAUDE.md`, wrote `DESIGN.md`,
  logged D-047 to D-049. **No code changed**: the game that runs is still the old A/B build. **Waiting for approval** of `DESIGN.md`
  (questions D1-D12 in its section 12) before Phase 1.
- **Phase 0, revision 1 (2026-11-30):** the user asked for a new repository, all-new names, player naming, starter choice and renaming
  at base only. `DESIGN.md`, `CLAUDE.md`, `DECISIONS.md` (D-050 to D-052) updated; still no code changes. The user also shared their GitHub
  account: the old public repo `koreanpotato1213/RTDX_AI_Portfolio` (with a live Pages site) differs from the local folder (6 files, plus
  `ui/art.js`) and uses reference-series item names. Nothing on GitHub was changed. **Waiting** for answers to `DESIGN.md` 12.1 (Q1-Q7) and "go".
- **New brief (Step R + Phases 0-9) and Step R done (D-053, D-054):** private repo `into-the-oblivion` created and pushed (baseline `69bc5e6`);
  old public repo made private and its Pages site turned off.
- **Phase 0 work (D-055):** `CLAUDE.md` rewritten; `DESIGN.md` now has story, starter flow, categories, rebuilt moves, controls proposal,
  Korean name table and open questions. Documents only; not committed yet. **Now:** walking the user through D1, D3, D4, D5, D9-D12 one
  at a time, then N1-N4, the Korean names and approval of the whole doc. Commit "Phase 0: ..." and push only after "go".
- **Phase 0 review done (D-056):** all former defaults, new questions and Korean names answered and applied to `DESIGN.md` and `CLAUDE.md`.
  **Waiting** for approval of the whole design document; "go" then means: commit "Phase 0: ...", push, start Phase 1.
- **Phase 0 approved (D-057).** Committed and pushed; Phase 1 started.
- **Phase 1 built (2026-11-30, D-058 to D-063):** folder renamed; A/B toggle, telemetry, seed display, tester ID, playtest mode and rating
  removed; new terms and item names; hunger removed; title, name entry, options menu, settings, controls panel, one-slot save with suspend
  save. Tests: `run-browser.html` 23/23 (rules), `ui.html` 61/61 (screens), `feedback.html` 30/30, `strings.html` 12/12; `sim.html` is
  information only. `node tests/run.mjs` was not run (Node is not installed). **Waiting for "go"**: then commit, push, build `/dist`.
- **Current file map (replaces section 4):** `core/` (audio, i18n, input, rng, save-slot, scenes, settings, state, storage), `data/`
  (balance, categories, enemies, items, jobs, logo-font, moves, strings, town), `systems/` (pure rules, incl. names, save, settings,
  suspend), `scenes/` (title, name, town, prep, dungeon, results, lost), `ui/`, `tests/`, `build/` (make-dist, make-zip, game-files).
  Sections 1-9 above describe the old prototype.
- **Phase 1 addition (D-064):** user asked for credits "koreanpotato" plus music and sound effects. Added `data/music.js`, `data/sounds.js`,
  `systems/music.js`, `core/music.js`. Tests now: rules 26/26, screens 66/66, audio 27/27, feedback 30/30, strings 12/12. `audio.html` needs
  real rendering time. The user has not listened yet. **Still waiting for "go".**
- **Phase 1 approved** ("go"): committed `516ff32`, pushed, `/dist` built and checked; user told to drag it to Netlify Drop.
- **Phase 2 built (D-066 to D-071):** starter choice, three starter sprites (`data/species.js`, `data/sprites.js`), roster and rename at
  the Lantern House, join scenes, tag team in the dungeon (`systems/roster.js`, `systems/team.js`), save version 2. Tests: rules 36/36,
  screens 101/101, audio 29/29, feedback and strings pass. A screenshot caught a missing `tip.home` string (fixed; tests now check).
  **Waiting for "go"**: then commit "Phase 2: ...", push, rebuild `/dist`, start Phase 3. `/dist` still holds Phase 1.
- **Phase 2 approved** ("go"): committed `4faac50`, pushed, `/dist` rebuilt and checked.
- **Phase 3 built (D-073 to D-078):** 36 moves (`data/moves.js`), five categories plus status (`systems/targeting.js`), move bar and
  range preview, Shift+arrows, wild monsters use their own moves with limited Focus (the six natives replace the placeholders).
  **Open for the user:** difficulty rose sharply (D-078); AI recommends option D (3-6 enemies, wild HP and damage x0.4).
  `tests/sim.html` takes `?wd= &wh= &emin= &emax=` for what-if runs. **Waiting for "go"** (and the balance choice).
- **Balance option D chosen** (D-079); Phase 3 committed `6c35882`, pushed, `/dist` rebuilt and checked.
- **Phase 4 built (D-081 to D-084):** Sanity and four hallucinations (`systems/mind.js`), following camera, minimap, UI fog, five new
  items. Test note: headless Edge draws very few frames, so `ui.html` asks the game to draw during the fog checks. **Waiting for
  "go"**: then commit "Phase 4: ...", push, rebuild `/dist`, start Phase 5 (three themed dungeons). `/dist` still holds Phase 3.
- **Phase 4 approved** ("go"): committed `e7475f0`, pushed, `/dist` rebuilt and checked.
- **Phase 5 built (D-086 to D-090):** three themed dungeons (`data/dungeons.js`, `data/forgotten.js`, `systems/fear.js`, `ui/tileset.js`),
  destination on Prep, one job per dungeon, five traps, four fear events, three music cues. `sim.html` takes `?d=<dungeon>` and
  `?compare=counters`; long runs need a longer time limit than the other test pages. **Waiting for "go"**: then commit
  "Phase 5: ...", push, rebuild `/dist` (still Phase 4), start Phase 6 (failure, rescue and recruitment).
- **Phase 5 approved** ("go"): committed `58eb992`, pushed, `/dist` rebuilt and checked.
- **Phase 6 built (D-092 to D-096):** generated Plea Post jobs and rank (`systems/jobs.js`), failure scenes (`data/story.js`,
  `ui/dialogue.js`, `scenes/taken.js`), recruiting, releasing, team line-ups (user chose separate team presets). Save version 3,
  suspend version 6. `ui.html` now needs a longer headless time limit. **Waiting for "go"**: then commit "Phase 6: ...", push,
  rebuild `/dist` (still Phase 5), start Phase 7 (lore and story).
- **Phase 6 approved** ("go"): committed `b70c1ca`, pushed, `/dist` rebuilt and checked.
- **Phase 7 built (D-098 to D-101):** story scenes, three story jobs that unlock the dungeons, pleas and thanks, Farlamp visitors
  (`data/story.js`, `systems/story.js`, `scenes/story-scene.js`, `ui/visitors.js`). Rules 87/87, screens 196/196 (full story
  playthrough). **Open:** act 2 is a difficulty spike with two companions (D-101). **Waiting for "go"**: then commit "Phase 7: ...",
  push, rebuild `/dist` (still Phase 6), start Phase 8 (growth in the plaza).
- **Gentler Mutterstacks chosen** (D-102); Phase 7 committed `dfe31d0`, pushed, `/dist` rebuilt and checked.
- **Phase 8 built (D-104 to D-108):** levels and XP, 4th moves, skill trees with nine signatures, native status moves, six team
  passives, the Kindling Yard (`systems/growth.js`, `data/growth.js`, `ui/trainer-menu.js`). Suspend version 7. Rules 99/99,
  screens 216/216. **Waiting for "go"**: then commit "Phase 8: ...", push, rebuild `/dist` (still Phase 7), start Phase 9 (2.5D
  plaza and pixel art).
- **Phase 8 approved** ("go"): committed `b50c985`, pushed, `/dist` rebuilt and checked.
- **Phase 9 built (D-110 to D-112):** 2.5D square (`ui/plaza-view.js`), pixel art for everyone (`data/sprites.js`), walk frames
  (`ui/motion.js`), townsfolk with lines. Rules 104/104, screens 232/232, audio 37/37, feedback 31/31, text 12/12.
  **Waiting for "go"**: then commit "Phase 9: ...", push, rebuild `/dist` (still Phase 8), and do the final step: all tests,
  fixes, full playthrough checklist. Package `into-the-oblivion.zip` only when asked.
- **Phase 9 approved** ("go"): committed `f8d5e6f`, pushed, `/dist` rebuilt and checked. Final pass done (D-113, D-114).
- **Collection change (D-115, D-116):** one of each species, 4 companions in the square, old copies merged, suspend version 8.
  Rules 106/106, screens 237/237, stress test clean. Proposed 6 new species (2 per dungeon). Waiting for the user.
- **Six more monsters built (D-117 to D-119).** Rules 107/107, screens 242/242. Waiting for the user: commit, and the library setting.
