# Into The Oblivion: project brief

A browser game for a game-design portfolio. Keep every project file inside this folder.
**Read `CONVERSATION_LOG.md` first in a new session, then `DESIGN.md` and `DECISIONS.md`.**

> This brief (received 2026-11-30, after Step R) **replaces** the earlier "Into The Oblivion" phase brief (old Phases 0-7).
> The project began as the "Pack & Delve" A/B prototype; the current build is overwritten in place. Where older entries in
> `DECISIONS.md` or `HANDOFF.md` conflict with this file, this file wins.
> **Anything the user has not decided must be marked PROPOSED.**

## Game summary
Turn-based roguelite dungeon crawler + monster-collecting RPG. Reference: Pokémon Mystery Dungeon DX (**mechanics only**). The
player is a rescuer who takes a team of 3 monsters into themed dungeons that are re-generated on every entry. Sanity replaces
hunger. The plaza is 2.5D, dungeons are a 2D top-down grid, all pixel art. **Monster elemental types are NOT part of this build**
(they come later); keep the data model ready for them.

## The user's standing decisions
- Starters: the player chooses 1 of 3. The two not chosen join after the **1st and 2nd successful jobs**.
- The player **names themselves**. Party members are **renamed only at base** (the Lantern House). **No rename prompt when a monster joins.**
- Terms: PP is **Focus** (ko: **집중력**). Bag/Toolbox is **Satchel** (ko: **봇짐**).
- Approved English names: starters Dolmoss/고임돌, Origale/접바람, Patchmere/조각이불; monsters Murkglim, Sobwing, Folioworm,
  Smearling, Clatterkey, Fraycoil, Pipetoad/관두꺼비, Valvesnail/밸브달팽이, Quillbur/깃펜밤송이, Waxwick/봉랍방울, Tatterkite/누더기연,
  Stubbin/표딱지; horror enemies the Forgotten (the Smiling Steward, the Unstrung; **not recruitable**); dungeons
  Blackwater Undercroft, the Mutterstacks, Gloaming Carnival; places Waylight Square, the Lantern House, the Keeping House, Wick and
  Twine, the Plea Post, the Kindling Yard, the Threshold; all new item names in `DESIGN.md`. **Keep these English names unchanged.**
- **All Korean names in `DESIGN.md` section 14 are approved** (2026-11-30), including 새살 고약, 귀환의 실, 올풀림뱀 and the new town Farlamp / 먼등 마을.
- Starting code: the local folder (not the old repository's 2D-art version).

## Phase 0 review decisions (approved 2026-11-30; details in `DESIGN.md`)
- The Keeper is not a unit in dungeons. The Lantern House is the player's **base**; Waylight Square is the plaza.
- **One monster of each species** (changed after Phase 9, D-115; replaces duplicates and the 36 limit). Dungeon crawler **and**
  creature collector. **Up to 4 of your companions walk around Waylight Square**, a random pick after each trip; all are listed
  in the Lantern House. Release needs confirmation (chosen starter protected); a released dungeon species can join again.
  There are **15 species** (3 starters, 4 natives per dungeon). New monster names always need the user's approval first.
- **Released members** move to Farlamp (not back into dungeons). **Visitors:** three separate 20% rolls on each return (max 3),
  roaming anywhere in Waylight Square, leaving at the next dungeon; cannot rejoin; species-specific lines; the 36 most recent
  departed are remembered. **Releasing is built in Phase 6, visits and talk in Phase 7.**
- **Save and quit in a dungeon** is a suspend save used up on load; any other exit mid-run is a failed run.
- **Following camera and minimap from Phase 4.**
- **Team passives:** one free choice per rank milestone (every 20, to 120). **No new currency.**
- **UI fog:** wrong values only flicker, then show the truth; spend/confirm screens always true; "Reduce distortion" setting.
- **Ember Knot** triggers before a faint. **Nothing carries over** from the old version's browser data.
- **Moves:** one Focus budget (report area-move numbers in Phase 3 before changing it). Multi-hit per hit adds (Power - Guard)/3.
- **Wild monsters (Phase 3):** use their own attack moves with **limited Focus**, **no warning**, and attack **only when the
  player is in that move's range on the actual map**.
- **A failed story job stays available.**

## Phases and gating
At the END of EACH phase: **stop**, list files changed, say how to run it, give a 3-item manual test checklist, update
`DECISIONS.md`, and **wait for "go"**. After "go": commit that phase (message `Phase N: <summary>`), push to the private
repository, then start the next phase.

| Phase | Scope |
|---|---|
| Step R | Repositories (done 2026-11-30, `DECISIONS.md` D-053) |
| 0 | Finish the design doc (no game code) |
| 1 | Clean-up, title, new game, options menu, controls HUD |
| 2 | Starter choice and tag team |
| 3 | Move categories and move HUD |
| 4 | Sanity (replaces hunger) |
| 5 | Three themed dungeons with their own fear events |
| 6 | Failure, rescue and recruitment |
| 7 | Lore and story in the game |
| 8 | Growth in the plaza |
| 9 | 2.5D plaza and pixel art |
| end | Run all tests, fix failures, full playthrough checklist. Package for itch.io (`into-the-oblivion.zip`) **only when asked** |

### Phase 0: finish the design doc
- Update `CLAUDE.md` and `DESIGN.md` with the user's answers.
- Add to `DESIGN.md` if missing: lore and story that fit the mechanics (why dungeons change on every entry, why minds erode inside,
  why the team fights one at a time, who the requesters are and what the Forgotten/horrors are; world summary, main conflict, cast
  (player, plaza NPCs, rival or antagonist), a 3-act outline tied to the 3 dungeons, an ending); moves for every monster covering the
  Phase 3 move categories; how the 3 starters are introduced (choice screen) and join.
- Propose Korean names for every other monster, dungeon, place and item in one table (PROPOSED); get approval in the Phase 0 review.
- Then walk the user through the section 12 defaults one by one and wait for approval of the whole doc.

### Phase 1: clean-up, title, new game, options menu, controls HUD
- Rename the folder, zip and scripts to `Into_The_Oblivion` / `into-the-oblivion.zip`.
- Remove completely: A/B version toggle, "no preset" flow, telemetry/CSV/data screen, seed display, tester ID, playtest mode,
  results rating. Keep seeded RNG internally only.
- Rename terms everywhere (PP to Focus, Toolbox/bag to Satchel). Replace every item name with the approved names.
- Presets always on: the Prep screen at the dungeon gate is the normal way to prepare. Town counters stay.
- Title: logo "Into The Oblivion", New Game, Continue (greyed out without a save), Settings, Credits. Animated pixel background.
- New Game: the player enters their own name (ko/en characters; length limit in `balance.js`).
- **Options menu with Esc** anywhere in plaza or dungeon (pauses): Resume; Settings (language 한국어/English, master/music/SFX
  volume, text speed, show/hide controls HUD, plus any approved accessibility setting); Controls (full key list); Save and quit
  to title. **The dungeon Satchel moves from Esc to the I key (also Tab).**
- **Controls HUD:** a small always-visible panel of the keys that work in the current context (plaza, menu, dungeon, prep),
  updating as the context changes. Can be hidden in Settings.
- Save system: one slot in localStorage (try/catch), auto-save when returning to the plaza.
- Update `/tests`.

### Phase 2: starter choice and tag team
- After name entry: choose 1 of 3 starters (sprite, name, short description, moves). The other two join after the 1st and 2nd
  successful jobs (short scene, no rename prompt).
- Roster screen at the Lantern House: all members, put them in the team of 3, rename (renaming only here).
- Team of 3; 1 on the field, the rest on the bench; no partner AI. The team is smaller until members 2 and 3 join.
- Swap any time, costs 1 turn, no other restriction. Bench slowly recovers HP and Sanity (rates in `balance.js`).
- A fainted active monster is replaced for free. If all members faint, the run fails.
- Focus is per monster. HUD shows every member (HP, Sanity, Focus) with the active one highlighted.

### Phase 3: move categories and move HUD
- Five attack range categories. **Power and max Focus are inversely proportional** (keep power x maxFocus roughly constant; the
  constant and every value in `balance.js`):
  1. **Single:** the enemy on the facing tile, once.
  2. **Multi-hit:** the facing enemy 2-5 times (random count), low power per hit.
  3. **Surround:** every enemy on the 8 tiles around, once.
  4. **Line:** up to 4 tiles in the facing direction, hits the first enemy.
  5. **Room:** every enemy in the current room (or a small radius in corridors).
- **Move HUD:** always visible in the dungeon: the active monster's moves (up to 4) with number key 1-4, name, category icon,
  power, current/max Focus. 0 Focus greyed out. Updates on swap.
- Two ways to use a move: (1) 1-4 uses it immediately; (2) the move-select key (shown in the controls HUD) or arrows inside the
  panel highlight a move, **Enter** uses it, **Backspace/X** cancels (Esc always opens options). While the panel is focused,
  arrows move the selection, not the monster.
- **Range highlight** whenever a move is highlighted, and a short flash on quick use: tint the tiles it will hit (a different tint
  for tiles with an enemy), in each category's real shape. **Shift + arrows** turns in place without using a turn; preview follows.
- Replace the old moves with `DESIGN.md` moves. Add a Status category for non-damaging moves if needed.
- Tests for each category's targeting.

### Phase 4: Sanity (replaces hunger)
- Remove hunger. Sanity 100 per monster; -1 every N turns (`balance.js`); sharp drops on fear events and teammate faints.
- Hallucinations by threshold (`balance.js`): fake items (vanish or become a trap); fake enemies (vanish when hit, wasting turn and
  Focus); minimap warp (distortion or wrong stairs); UI fog (dark edges, flickering or wrong numbers, glitching move names).
- At 0 Sanity, HP drains every turn. Add the approved Sanity and counter items to shop and presets.

### Phase 5: three themed dungeons
- The 3 approved dungeons, each with fixed name, mood, tileset, palette, WebAudio music cue, enemy pool, item pool, trap set and
  fear-event set. Layout regenerated every entry. Each must need a different preset.
- Fear events are a data-driven library: dark rooms, horror enemies, fear traps, whisper events.

### Phase 6: failure, rescue and recruitment
- On failure: lose everything in the Satchel and all carried money, the job fails (removed from the board, rank points reduced), and
  a short unsettling, non-graphic ko/en dialogue shows the requester being taken by the horrors.
- Recruitment, **no naming prompt**: (1) a defeated enemy may ask to join (chance in `balance.js`); the Forgotten cannot be
  recruited. (2) A successful rescue: the requester joins only with a 15% chance (`recruitChanceRescue: 0.15`) as the reward,
  otherwise the normal reward. Show the result on the job results screen.
- New members appear in the Lantern House roster and can be put in presets.

### Phase 7: lore and story in the game
- The approved story: opening sequence after New Game (before or after name entry as `DESIGN.md` says), story jobs that unlock
  each dungeon in order, short plaza scenes between acts, the ending after the last dungeon. Use the player's name.
- Regular rescue jobs keep running; requester lines and failure dialogues fit the lore.
- Dialogue system: portrait + name + text box, text speed from Settings; all lines in `/data/story.js` with ko/en.

### Phase 8: growth in the plaza
- Levels and XP; moves learned at set levels. Per-monster skill tree: skill points from successful runs, 3 small branches (move
  upgrades, stats, sanity resistance). Team passives unlocked with points at a plaza NPC.
- **Only add extra currencies if approved in the Phase 0 review.**

### Phase 9: 2.5D plaza and pixel art
- Fake 2.5D Canvas: tilted/isometric floor, Y-sorting, layered depth, soft light and shadows, small ambient animation. Camera as
  approved in the Phase 0 review.
- Plaza locations as approved in `DESIGN.md`: storage, shop, job board, trainer, dungeon gate (Prep), the Lantern House, story NPCs.
- Sprites in code: 16x16 or 24x24 string arrays + palettes in `/data/sprites.js`, crisp (no smoothing), idle and walk frames.
  Replace all placeholder shapes with the approved designs, including dialogue portraits.

## Rules carried over
- Vanilla JavaScript (ES modules), HTML Canvas, HTML/CSS overlays. No frameworks, no build step, no CDN.
- All paths relative; `index.html` at the root; must run inside an iframe as a zipped HTML5 game.
- Game data in JS modules under `/data`. **Every number in `/data/balance.js`. Every UI string in `/data/strings.js`, Korean and
  English** (story lines in `/data/story.js`).
- Seeded RNG for everything random, internal only.
- `/core`, `/systems` (pure logic, no DOM, testable), `/scenes`, `/data`, `/ui`.
- **IP (confirmed by the user, covers item names and game terms):** original names, characters, pixel art and sound. No Pokémon
  names, characters, art, music or text. No Pokémon lore names anywhere (items, dungeons, places, monsters, terms), including
  naming patterns such as "something Seed" or "something Orb".
- Log each design decision in `DECISIONS.md`: date, decision, alternatives, who decided (user or AI), why.
- Ask before adding any feature or rule not in this brief.

## Repository and publishing rules
- Private repository **`into-the-oblivion`** (`origin`, branch `main`). One commit per approved phase, pushed after "go".
- Commit **everything**, including notes files. Author as configured in the repository. **No co-author line.**
- **Never** make the repository public, never enable GitHub Pages, never publish anywhere unless the user asks. Never use GitHub Pages.
- **Netlify:** after each approved phase, rebuild `/dist` with only the game files (no tests, notes, `DESIGN.md`, `DECISIONS.md`,
  `HANDOFF.md` or scripts), check it runs from a local server, and tell the user to drag `/dist` onto app.netlify.com/drop (or their
  existing site's Deploys page). Do not install or log in to the Netlify CLI unless asked. itch.io comes later.
- **Before anything is ever made public:** a separate clean-up step that removes or rewrites files quoting reference-series names
  (`DECISIONS.md`, `CONVERSATION_LOG.md`, `HANDOFF.md`, `CLAUDE.md`, the word list in `tests/strings.html`). Git history keeps old
  text, so the user decided: keep this repository private and publish from a new one with clean history.

## Environment notes
- Project path (copy it, never retype it): `C:\Users\kille\OneDrive\바탕 화면\Games Made\Into_The_Oblivion`.
  In PowerShell: `Join-Path ([Environment]::GetFolderPath('Desktop')) 'Games Made\Into_The_Oblivion'`. It stays in OneDrive.
- Shell is Windows PowerShell 5.1 (no `&&`). Git and the GitHub CLI are installed and signed in.
- ES modules do not load from `file://`. Dev server: `powershell -ExecutionPolicy Bypass -File serve.ps1`, then
  `http://localhost:8080/`. Python and Node were not installed when last checked.