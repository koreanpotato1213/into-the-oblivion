# Into The Oblivion: project brief

A browser game for a game-design portfolio. Keep every project file inside this folder.
**Read `CONVERSATION_LOG.md` first in a new session, then `DESIGN.md` and `DECISIONS.md`.**
**Working with another AI? Give it `HANDOFF.md`.**

> **Pivot (2026-11-30):** the project was an A/B test of saved loadout presets ("Pack & Delve"). It is now a real game,
> "Into The Oblivion". The current build is **overwritten in place (no copy)**. Where older entries in `DECISIONS.md`
> conflict with this file, this file wins.

## Game summary

A turn-based roguelite dungeon crawler plus monster-collecting RPG. The player is a rescuer who takes a team of 3 monsters
into themed dungeons that are re-generated on every entry. The plaza is 2.5D, the dungeons are a 2D top-down grid, and all
art is pixel art.

## The player and their team (added by the user, 2026-11-30)
- The player **names themselves**.
- The player **chooses which monster is their starter**.
- Party members can be **renamed only at base**. There is **no rename prompt when a new monster joins**.
- How the starter choice leads to a team of 3, and which phase each of these lands in, are open questions (`DESIGN.md` section 12.1).

## Repository
- Into The Oblivion gets a **new repository** of its own. The old public `RTDX_AI_Portfolio` repository holds the old prototype.
- Never create, push to, publish or change a repository or website unless the user asks for it.

## Reference game (mechanics only)

Pokémon Mystery Dungeon: Rescue Team DX is a reference for **mechanics only**. If unsure how it handles something that
matters to the design, ask the user. Do not guess.

## Phases and gating

Work **one phase at a time**. At the END of each phase: stop, list files changed, say how to run it, give a 3-item manual
test checklist, update `DECISIONS.md`, and **wait for the user's "go"** before starting the next phase.

| Phase | Scope | Gate |
|---|---|---|
| 0 | New brief and `DESIGN.md` (no code) | user approves the design |
| 1 | Clean-up, new title screen, save system, tests updated | go |
| 2 | Tag team | go |
| 3 | Sanity (replaces hunger) | go |
| 4 | Three themed dungeons with fear events | go |
| 5 | Failure, rescue and recruitment | go |
| 6 | Growth in the plaza | go |
| 7 | 2.5D plaza and pixel art; then run all tests, fix failures, full playthrough checklist | go |

### Phase 1: clean-up and title screen
- Remove completely: the A/B version toggle, the "no preset" flow, telemetry / CSV / data screen, seed display, tester ID,
  playtest mode and the results rating. Keep the seeded RNG internally only.
- Presets are always on: the Prep screen at the dungeon gate is the normal way to prepare. Town counters stay available.
- New game-like title screen: logo "Into The Oblivion", New Game, Continue (greyed out with no save), Settings
  (language 한국어/English, volume), Credits. Animated pixel background.
- Save system: one save slot in localStorage (try/catch), auto-save when returning to the plaza.
- Update `/tests` to match.

### Phase 2: tag team
- A team of 3 monsters. Only 1 is on the field; the other 2 wait on the bench. No partner AI follows the player.
- Swapping is possible at any time and costs 1 turn. No other restriction.
- Benched monsters slowly recover HP and Sanity (rates in `balance.js`).
- If the active monster faints, the next one enters for free. If all 3 faint, the run fails.
- PP is per monster. The HUD shows all 3 (HP, Sanity, PP) with the active one highlighted.

### Phase 3: Sanity (replaces hunger)
- Remove hunger. Each monster has Sanity 100. It drops by 1 every N turns (N in `balance.js`) and drops sharply on fear
  events and when a teammate faints.
- Hallucinations by threshold (thresholds in `balance.js`):
  - **fake items:** items that vanish, or turn into a trap, when picked up
  - **fake enemies:** phantoms that disappear when hit, wasting the turn and PP
  - **minimap warp:** parts of the map distort, or the stairs show in the wrong place
  - **UI fog:** screen edges darken, numbers flicker or show wrong values, move names glitch
- At 0 Sanity the monster loses HP every turn.
- Add Sanity-restoring items to the shop and the preset system.

### Phase 4: three themed dungeons with their own fear events
- Each dungeon has a fixed name, mood, tileset, palette, music cue (WebAudio), enemy pool, item pool, trap set and
  fear-event set. The layout is regenerated on every entry.
- Fear events are a **data-driven library**; each dungeon picks its own from: dark rooms (small vision, extra Sanity loss
  while inside), horror enemies (Sanity loss on sight or hit), fear traps (big Sanity loss + phantom), whisper events
  (random messages/sounds that drain Sanity).
- Each of the 3 dungeons must need a **different preset**. Floors: 3 / 4 / 5.

### Phase 5: failure, rescue and recruitment
- On failure: lose all bag items and carried money, the job fails (removed from the board, rank points reduced), and a short
  dialogue plays in which the requester is taken by the horrors (unsettling, not graphic; ko/en).
- Recruitment, two ways:
  1. A defeated enemy may ask to join (chance in `balance.js`).
  2. Rescue jobs: the rescued requester does NOT always join. A successful rescue rolls a 15% chance
     (`recruitChanceRescue: 0.15` in `balance.js`) that the requester asks to join as the job's reward; otherwise the normal
     job reward is given. Show the result on the job results screen.
- New members appear in the plaza roster and can be put in presets.

### Phase 6: growth in the plaza
- Levels and XP; new moves learned at set levels.
- Per-monster skill tree: skill points from successful runs, 3 small branches (move upgrades, stats, sanity resistance).
- Team passives unlocked with points at a plaza NPC (for example slower Sanity loss, more recovery while benched).

### Phase 7: 2.5D plaza and pixel art
- Fake 2.5D in Canvas: tilted/isometric floor, Y-sorting, layered depth, soft lighting and shadows, small ambient animation.
- Plaza NPCs: Storage, Shop, Job Board, Trainer (skills/passives), Dungeon Gate (Prep screen).
- Pixel sprites generated in code: 16x16 or 24x24 sprites stored as string arrays + palettes in `/data/sprites.js`, drawn
  crisp (no smoothing), with idle and walk frames. Replace all placeholder shapes in plaza and dungeons with the approved designs.

## Rules carried over

### Tech
- Vanilla JavaScript (ES modules), HTML Canvas, HTML/CSS overlays for menus. No frameworks, no build step, no CDN dependencies.
- All paths relative. `index.html` at the project root.
- Target: a zipped HTML5 game on itch.io running inside an iframe (the GitHub Pages folder must keep working too).
- Game data lives in JS modules under `/data` (not JSON files), so it also works offline.
- Seeded RNG for everything random. The seed is **internal only** (no longer shown on screen) from Phase 1.
- Architecture: `/core` (state, scenes, input, rng, i18n, audio), `/systems`, `/scenes`, `/data`, `/ui`. Each system in its
  own module with no DOM, so it can be unit tested.
- **Every number lives in `/data/balance.js`.**

### Content and IP
- The reference game is for mechanics only. Original names, characters and pixel art made in code; original sounds made with WebAudio.
- **No Pokémon names, characters, art, music or text** (this includes item names and game terms). This is a portfolio piece
  and must not use the original IP.
- **No names from the reference series' lore** for items, dungeons, places or monsters, including its naming patterns (such as
  "something Seed" or "something Orb"). All of these are new names for this game.
- UI in Korean and English. Every on-screen string comes from `/data/strings.js`. No hard-coded UI text.

### Process
- Work in small steps. Respect the phase gates above.
- Log each design decision in `DECISIONS.md` with: date, decision, alternatives, who decided (user or AI), why.
- **Ask the user before adding any feature or rule not in this brief.** Anything proposed in `DESIGN.md` that goes beyond the
  brief must be marked as a proposal and approved first.

## Environment notes
- Project path (copy it, never retype it): `C:\Users\kille\OneDrive\바탕 화면\Games Made\RTDX_AI_Portfolio`.
  In PowerShell: `Join-Path ([Environment]::GetFolderPath('Desktop')) 'Games Made\RTDX_AI_Portfolio'`.
- Shell is Windows PowerShell 5.1 (no `&&`).
- ES modules do not load from `file://`. Dev server: `powershell -ExecutionPolicy Bypass -File serve.ps1`, then
  `http://localhost:8080/`. Python and Node were not installed when last checked.
- There is no Git repository, so overwritten or deleted files cannot be recovered from version history.
- Builds: `build\make-zip.ps1` (itch.io zip) and `build\make-pages.ps1` (GitHub Pages folder).