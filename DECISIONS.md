# DECISIONS

Format per entry: date, decision, alternatives, who decided (User or AI), why.
Status values: **Decided**, **Proposed** (AI suggestion awaiting user approval), **Open** (question for the user).

## Decided

### D-001: Project location
- **Date:** 2026-11-23
- **Decision:** Project lives in `Desktop\Games Made\RTDX_AI_Portfolio` (the localised path is `C:\Users\kille\OneDrive\바탕 화면\Games Made\RTDX_AI_Portfolio`). All files stay inside it.
- **Alternatives:** A different folder, or the non-OneDrive `C:\Users\kille\Desktop` (it has no `Games Made`).
- **Decided by:** User (the brief named the folder, and the user confirmed creating it when it was missing).
- **Why:** This is the user's existing games folder.

### D-002: Hypothesis under test
- **Date:** 2026-11-23
- **Decision:** Test whether saved loadout presets plus a one-press Apply on a single prep screen cut prep time and encourage per-dungeon kits, without making the game easier.
- **Alternatives:** None considered. This is the premise of the portfolio piece.
- **Decided by:** User
- **Why:** It comes from the user's reverse design of the DX inventory system.

### D-003: A/B structure in one build
- **Date:** 2026-11-23
- **Decision:** Version A is the baseline (separate Storage, Shop and Job Board menus, no presets). Version B adds a Prep screen at the dungeon gate with up to 3 presets and a one-press Apply. Game rules are identical in both.
- **Alternatives:** Two separate builds.
- **Decided by:** User
- **Why:** Identical rules keep difficulty the same, so differences in prep time and behaviour can be attributed to the prep UI.

### D-004: Tech stack and constraints
- **Date:** 2026-11-23
- **Decision:** Vanilla JS ES modules, Canvas for the dungeon, HTML/CSS overlays for menus. No frameworks, build step or CDN. Relative paths, `index.html` at root. Data in JS modules under `/data`. Seeded RNG shown on screen and logged. Folders: `/core`, `/systems`, `/scenes`, `/data`, `/ui`.
- **Alternatives:** A framework or bundler, or JSON data files.
- **Decided by:** User
- **Why:** The game ships as a zipped HTML5 game on itch.io inside an iframe and must work offline. The folder split leaves room to grow into a full roguelike.

### D-005: Original IP-free content and bilingual UI
- **Date:** 2026-11-23
- **Decision:** Reference game for mechanics only. Original names and geometric shape art drawn in code. UI in Korean and English, with every string in `/data/strings.js`.
- **Alternatives:** None considered.
- **Decided by:** User
- **Why:** The piece is for a portfolio and must not use the original IP.

## Proposed (need user approval)

### D-006: Local dev server for ES modules (approved: user asked for a local static server)
- **Date:** 2026-11-23
- **Update:** No real Python or Node is installed (the `python` on PATH is the Microsoft Store stub). Added `serve.ps1`, a dev-only PowerShell static server. See D-010.
- **Decision:** Suggest running a local static server during development (for example `python -m http.server`). Opening `index.html` by double-click (`file://`) blocks ES module imports in Chrome and some other browsers. The shipped zip is unaffected.
- **Alternatives:** (a) Bundle everything into one classic script, which breaks the ES-module rule. (b) Use only `<script type="module">` and accept `file://` failures. (c) Tell testers to use a browser flag, which is fragile.
- **Decided by:** AI (proposal, pending user)
- **Why:** The brief requires ES modules and offline use. A local server is a dev tool, not a build step. On itch.io the iframe serves files over HTTP, so modules work there.

### D-007: Telemetry scope
- **Date:** 2026-11-23
- **Decision:** The brief lists a `telemetry` system but not what it records. Proposal: log in memory and show or export locally only. Record seed, version (A or B), time from entering town to entering the dungeon (prep time), actions per prep, preset use, and dungeon outcome. No network calls.
- **Alternatives:** (a) Log to the console only. (b) Send to an external service (breaks offline use and privacy). (c) Persist to localStorage.
- **Decided by:** AI (proposal, pending user)
- **Why:** The hypothesis is about prep time and kit tailoring, so these need measuring. Adding telemetry fields or an export is beyond the brief, so it needs approval first.

### D-008: Planned build order
- **Date:** 2026-11-23
- **Decision:** Build in these small steps, each with a files-changed list, run instructions and a 3-item test checklist:
  1. Skeleton: `index.html`, module loader, scene manager, input, seeded RNG with on-screen seed, i18n with KO/EN switch and `strings.js`.
  2. Data modules (items, moves, monsters, dungeons) and inventory system (Toolbox slots, storage), with no UI yet.
  3. Town scene and Version A menus (Storage, Shop, Job Board).
  4. Dungeon generation and grid movement on Canvas.
  5. Turn-based combat with PP moves, enemy AI, hunger, and defeat (lose carried items and money).
  6. Dungeon gate and the A/B switch, then the Version B Prep screen with 3 presets and Apply.
  7. Telemetry (prep time and related metrics), then balance and polish.
- **Alternatives:** Build Version B first, or build all scenes before any system.
- **Decided by:** AI (proposal, pending user)
- **Why:** This order gets a playable loop early and keeps the A/B difference in one late, isolated step. That makes the "rules are identical" guarantee easier to check.

## Step 1 (scaffold) decisions

### D-009: Version select, URL params and persistence
- **Date:** 2026-11-23
- **Decision:** Version A or B is chosen on the Title screen. `?v=a|b`, `?lang=ko|en` and `?seed=` set the initial values. Only language and tester ID are saved to localStorage. Language precedence: URL, then saved, then browser language. A `?lang=` value is not saved until the user toggles. Version defaults to A and is never persisted. Seed defaults to a random value from `crypto.getRandomValues`, shown on Title and in a HUD on other screens, and logged to the console at boot and at Start. Start rebuilds the RNG from the seed, so each run replays identically. Seeds longer than 32 characters are truncated. Tester ID is limited to 24 characters.
- **Alternatives:** Random A/B assignment (answers Q-8 differently). Persisting the version. A re-roll seed button (not in brief).
- **Decided by:** User (params and screen contents in the step-1 brief). AI (precedence, limits, no persistence of version).
- **Why:** Not persisting the version keeps testers from silently staying in one arm. Truncation and limits are safety defaults.

### D-010: Dev server
- **Date:** 2026-11-23
- **Decision:** `serve.ps1` is a dev-only static server on `http://localhost:8080/`. It serves `no-store` so edits show on reload.
- **Alternatives:** Install Python or Node. Open via `file://` (module loading fails).
- **Decided by:** AI
- **Why:** No usable Python or Node here. The script is outside the game and is not needed for itch.io.

### D-011: Working title and placeholders
- **Date:** 2026-11-23
- **Decision:** Working title "Pack & Delve" / "채비와 탐험". Placeholder scenes use circle, diamond and square shapes drawn in code. The Dungeon placeholder lets you move a square with arrows or WASD to prove input and seeded RNG. Scene flow: Title, Town, then Prep (B only) or Dungeon, Results, Town. Version A never reaches Prep (the scene redirects to Dungeon).
- **Alternatives:** Other names. Static placeholder text only.
- **Decided by:** AI (change freely).
- **Why:** Original name with no IP overlap. Movement is only a throwaway input test, with no game rules.

### D-012: Input and scaling details
- **Date:** 2026-11-23
- **Decision:** Keys are read by physical key code, so WASD works under a Korean IME layout. While a text field is focused, only Up/Down/Enter/Esc act. The stage is a fixed 960x640 scaled with a CSS transform to fit the window. The canvas backing store is not resized, so it may look soft at large scales.
- **Alternatives:** Resize the canvas for devicePixelRatio. Use `e.key`.
- **Decided by:** AI
- **Why:** Simplest approach that satisfies the brief. Sharpness can be revisited.

## Step 2 (inventory) decisions

### D-013: Inventory rules, data and placeholders
- **Date:** 2026-11-23
- **Decision (user):** Toolbox has 16 slots, one item per slot, no stacking. Storage is unlimited and town-only. Wallet is carried into the dungeon and the bank is safe. A full Toolbox blocks pick-up and buying. Defeat loses ALL Toolbox items and ALL wallet money. Start: 300 wallet, empty Toolbox, Storage of 3 Apple, 2 Berry, 2 Ether, 1 Revive Seed, 1 Escape Orb, 1 Gold Nugget. 12 items in 6 categories with the effect numbers given. Every number is in `data/balance.js`.
- **Decided by AI (placeholders for you to tune):**
  - All buy and sell prices (the brief gave none). Apple 30/15, Big Apple 70/35, Berry 40/20, Ether 150/75, Elixir 400/200, Revive Seed 300/150, Escape Orb 250/125, Blast Seed 100/50, Sleep Orb 150/75, Throw Stone 20/10. Gold Nugget sells for 300 and Shiny Gem for 800, and neither can be bought (`buy: null`).
  - Bank starts at 0.
  - Selling pays into the wallet, and buying pays from the wallet.
  - Selling is allowed from the Toolbox and from Storage (the caller picks).
  - Storage is a count map, not slots.
  - Added `depositMoney` and `withdrawMoney`, since a bank with no way to fill it is useless. These are beyond your function list, so say if you want them removed.
  - Functions return `{ok, state, ...}` or `{ok:false, reason}` and never mutate their input.
- **Alternatives:** Mutating state. A sell ratio instead of per-item sell prices. Bank transfers left out.
- **Why:** Pure, immutable functions are easy to unit test and fit the A/B telemetry later.

### D-014: Item names location
- **Date:** 2026-11-23
- **Decision:** ko/en names are authored in `data/items.js` as you asked. `data/strings.js` generates `item.<id>` keys from them, so UI text still goes through i18n.
- **Alternatives:** Names only in strings.js, or duplicated in both.
- **Decided by:** AI
- **Why:** Satisfies both "names in items.js" and "every on-screen string from strings.js" without duplication.

### D-015: Item names and the no-IP rule
- **Date:** 2026-11-23
- **Decision:** Used your item names as given. Flag for you: Apple, Big Apple, Escape Orb and Blast Seed closely match item names in the reference series, and "Revive Seed" is one letter away. They are generic words, but a portfolio reviewer might notice. Renaming is a one-line change per item in `items.js`.
- **Alternatives:** Rename now to fully original names.
- **Decided by:** User (names), AI (flagging). Open: do you want them renamed?
- **Why:** CLAUDE.md says original names only.

### D-016: Dev smoke tests
- **Date:** 2026-11-23
- **Decision:** `tests/inventory.html` is a dev-only page of 38 checks, run in the browser (no Node here). Open `http://localhost:8080/tests/inventory.html`. It is not shipped. Delete the folder if you do not want it.
- **Decided by:** AI
- **Why:** Verifies the rules without adding a test framework.

## Step 3 (Town, Version A baseline) decisions

### D-017: Town structure (user's spec) and placeholders
- **Date:** 2026-11-23
- **Decision (user):** 20x14 top-down town, arrow-key walking, four counters (Storage, Shop, Job Board, Dungeon Gate) a few tiles apart, start at Home, Enter opens that counter's own menu, one menu at a time. Storage: two lists, one item per Enter, plus money in and out. Shop: buy one item at a time, sell from the Toolbox. Job Board: pick 1 of 3 jobs, reward money plus 1 valuable. Gate: confirm and enter, nothing else. No shared view of the whole kit in A.
- **Decided by AI (placeholders, tune freely):**
  - Layout in `data/town.js`. The Gate is about 11 tiles from Home, so every trip is a real walk.
  - Jobs: Compass floor 3 (200 + Gold Nugget), Lantern floor 5 (300 + Gold Nugget), Moon Charm floor 7 (450 + Shiny Gem). Numbers in `balance.js`.
  - Shop stock: every item with a buy price, unlimited, fixed (not seeded).
  - Money moves in steps of 100 (`money.transferStep`), or whatever is left if less. The Storage menu has no amount entry.
  - Accepting another job replaces the current one. The reward is not paid yet (it needs the dungeon step).
  - A job is NOT required to enter the dungeon. This answers Q-4 provisionally; please confirm.
  - Counters are used from any of the 4 adjacent tiles. Esc does nothing in Town, so there is no accidental exit; reload the page to return to the Title.
  - Version B reuses the same Gate and goes to the placeholder Prep scene after Enter.
- **Alternatives:** Seeded shop stock. Digit entry for money (closer to the reference but slower to build). Requiring a job. Esc returns to the Title.
- **Why:** Keeps A faithful to the brief and leaves every tunable in data files.

### D-018: Menu architecture
- **Date:** 2026-11-23
- **Decision:** One reusable `ui/zonemenu.js` (side-by-side lists, one cursor; Left/Right switches list, Up/Down moves, Enter confirms, Esc closes; mouse hover and click). Each counter has its own file under `ui/`. Menus call `systems/inventory.js` and show errors as `err.<reason>` strings.
- **Alternatives:** One big town-menu module.
- **Decided by:** AI
- **Why:** Version B's Prep screen can reuse the same list component and the same inventory functions, so the rules stay identical.

### D-019: Test coverage
- **Date:** 2026-11-23
- **Decision:** `tests/town.html` drives the real game with synthetic key presses (27 checks: walking, all four counters, buying, selling, banking, job accept, entering the dungeon). It is English-only: open it with `?lang=en`.
- **Alternatives:** Manual testing only.
- **Decided by:** AI
- **Why:** There is no Node here, and the flow has many steps.

## Step 4 (Version B Prep screen) decisions

### D-020: Prep screen and presets (user's spec)
- **Date:** 2026-11-23
- **Decision (user):** In Version B, Enter at the Dungeon Gate opens the Prep screen, and the town menus still exist. One screen shows Toolbox (16 slots), Storage, Shop prices, wallet and bank side by side. Up to 3 named presets (item ids with quantities) plus an automatic "Last run". Actions: save the current Toolbox as a preset, edit a preset with +/-, apply a preset. Apply runs: (1) deposit valuables and Toolbox items not in the preset, (2) withdraw preset items from Storage, (3) buy what is still missing if the wallet allows, (4) show a summary. A warning lists anything still missing, before the Enter Dungeon button. Manual tweaks stay possible. Apply uses the same inventory functions as Version A.
- **Decided by:** User
- **Why:** This is the variant under test.

### D-021: How Apply interprets the spec (AI decisions, please confirm)
- **Date:** 2026-11-23
- **Decisions:**
  - **Quantities:** step 1 keeps only as many copies of an item as the preset asks for and deposits any surplus, so the Toolbox matches the preset exactly. With a literal reading ("deposit items not in the preset"), a Toolbox holding 3 Apples plus a preset of 3 Apples would withdraw 3 more.
  - **Valuables:** presets never contain valuables, not even when saved from the Toolbox or recorded as Last run. Apply deposits them anyway.
  - **Buying order:** when money is short, items are bought in preset order (catalogue order) one at a time until the wallet runs out. The rest is listed as missing.
  - **"Out of stock":** the Shop has unlimited stock (D-017), so the only reason an item is missing is not enough money. The code also reports `not_for_sale` as a reason.
  - **Warning:** it recomputes live (preset versus current Toolbox), so it disappears if you fix the shortage by hand. It lists each item with a reason. It sits in the left column directly above Enter Dungeon.
- **Alternatives:** Literal item-type matching. Stop buying on the first unaffordable item. Allow valuables in presets.
- **Decided by:** AI
- **Why:** Gives a predictable end state ("Toolbox equals the preset") without changing any rule.

### D-022: Preset UI details (AI decisions)
- **Date:** 2026-11-23
- **Decisions:**
  - **Last run:** recorded automatically when you press Enter Dungeon on the Prep screen, from the Toolbox contents at that moment. It starts empty (so "always available" is true from the first visit). It is not recorded when entering from Version A. It cannot be edited, renamed or overwritten.
  - **Presets:** lasts only for the session. Presets, Last run and the rest of the game state reset on Start and are not saved to localStorage (only language and tester ID are, D-009).
  - **Save:** goes to the selected slot (overwriting, keeping its name). If Last run is selected it goes to the first free slot. If all 3 are used you must select one to overwrite. There is no Delete (clear a slot by overwriting or editing it down to nothing).
  - **Names:** default "Preset N"; rename via a text field (16 characters, `balance.prep`).
  - **Editor:** lists the 10 non-valuable items. Left/Right (or the mouse buttons) change the count, Enter adds 1, and a preset holds at most 16 items (the Toolbox size).
  - **Shop column:** buying only. Selling stays in the town Shop. Toolbox and Storage rows move one item on Enter, as in Version A.
  - **Money:** shown as its own column (wallet and bank) next to the lists. Moving money between wallet and bank stays at the town Storage.
- **Alternatives:** Persist presets in localStorage (survives reloads, but would leak progress between A/B sessions). Allow selling from Prep.
- **Decided by:** AI
- **Why:** Smallest set of rules that satisfies the spec. Persistence is a feature not in the brief.

### D-023: Tests for this step
- **Date:** 2026-11-23
- **Decision:** `tests/prep.html` (25 unit checks of `systems/prep.js`, including "same result as doing it by hand with the Version A functions") and `tests/prep-ui.html` (26 checks driving the real Version B screen with key presses; open with `?lang=en&v=b`). All 4 suites pass.
- **Decided by:** AI

## Step 5 (Dungeon) decisions

### D-024: Dungeon (user's spec)
- **Date:** 2026-11-23
- **Decision (user):** 3 floors from the seed, each with 4-6 rooms joined by corridors on a 40x28 grid and one staircase; the job target is on floor 3. Turn-based: every player action (move, attack, use item, wait) is one turn, then every enemy acts. Player 60 HP, hunger 100 dropping 1 every 2 turns (0 hunger = lose 1 HP per turn). Strike (15 damage, front tile, 15 PP) and Wave (10 damage to all adjacent, 8 PP); no free attack, with 0 PP you can only use items or walk. 3 enemy types with simple chase AI, 4-8 per floor. Walking over an item picks it up unless the Toolbox is full ("Toolbox full"). Esc opens the Toolbox menu (use, drop, throw). Defeat loses the Toolbox and wallet. Clearing = take the target, then the floor-3 stairs, then the job reward, then Results. HUD: HP, hunger, PP per move, floor, Toolbox count, message log. Shapes only.
- **Decided by:** User
- **Why:** The core game loop that the A/B prep test feeds into.

### D-025: How I read the spec (AI decisions, please confirm)
- **Date:** 2026-11-23
- **Decisions:**
  - **PP:** each move has its own PP pool (Strike 15, Wave 8) and every use costs 1 PP. This matches "Ether restores 10 PP to one move" and "PP per move" in the HUD. Even a miss costs 1 PP and the turn.
  - **Adjacent:** the 4 orthogonal tiles, for Wave, enemy attacks and chasing. Movement is also 4-directional.
  - **Controls:** arrows/WASD move; moving into a wall or an enemy only turns you (free, and it never attacks). **1 or J** = Strike, **2 or K** = Wave, **Space or X** = wait, **Esc** = Toolbox. Stairs trigger when you step on them.
  - **Enemies:** Crawler (square, 20 HP, 3 damage), Stalker (triangle, 30 HP, 5), Brute (large square, 45 HP, 8). They chase when the walking distance to you is at most 8, otherwise stand still. They attack when next to you. No randomness in combat (fixed damage).
  - **Spawns:** 4-8 enemies (never in the start room) and 3-6 items per floor. Floor 1 is mostly Crawlers, floor 3 mostly Stalkers and Brutes.
  - **Target:** a ring on the floor-3 floor. Walking over it takes it (it does not use a Toolbox slot). Without the target, the floor-3 stairs say "Find the target". The target exists on floor 3 whether or not a job is accepted; without a job, clearing gives no reward.
  - **Items:** Apple/Big Apple/Berry/Ether/Elixir as in the item list. Revive Seed works automatically on death (it does nothing if used by hand). Escape Orb ends the run and keeps your items. Blast Seed hits the front tile. Sleep Orb puts every enemy in your room to sleep for 5 turns (nothing if you stand in a corridor). Throw Stone does 10 damage up to 5 tiles and breaks on a hit. Anything else thrown lands on the floor where it stops (range 5). Valuables cannot be used. Using, dropping and throwing each cost a turn. A tile holds one item.
  - **Rewards:** on a cleared job, the money goes to the wallet and the valuable to Storage (so a full Toolbox cannot block it). The Toolbox is kept. An accepted job is then cleared. After defeat or Escape Orb the job stays accepted.
  - **Escape:** counts as survival but not success (no reward).
- **Alternatives:** PP as a per-turn cost; 8-directional adjacency; reward into the Toolbox; the target occupying a slot.
- **Decided by:** AI
- **Why:** Smallest readings that satisfy the spec and keep the rules identical in A and B.

### D-026: Features not in the brief (flagged, easy to remove)
- **Date:** 2026-11-23
- **Decisions:**
  - **Fog of war:** unexplored tiles are hidden. You see the whole room you stand in plus a radius of 2, and remember what you have seen. Enemies show only where you can currently see. This makes exploring cost turns (hunger) as in the reference game. If you do not want it, set `run.seen`/`visible` to all-ones in `systems/run.js` `reveal()`.
  - **Job floors:** the dungeon has 3 floors and the target is on floor 3, so all three jobs are now on floor 3 (titles and `balance.jobs` changed from 3/5/7). The three jobs differ only in reward, so the Job Board choice is currently trivial (the richest job always wins). Say if you want the jobs to differ in difficulty.
  - **Enemy HP bars** on damaged enemies, and sleeping enemies drawn faded.
- **Decided by:** AI
- **Why:** Fog is needed for hunger to matter; the others are small UI aids.

### D-027: Balance tuning (all numbers in `data/balance.js` under `dungeon`)
- **Date:** 2026-11-23
- **Decision:** Tuned with `tests/sim.html`, a bot that plays full runs with different starting kits. The bot only knows what it has seen, grabs nearby items, eats at hunger 40 or less, heals at HP 28 or less, restores PP when low, fights with Strike/Wave, and escapes at HP 14 or less only if it has no Revive Seed. It ignores Blast Seed, Sleep Orb and Throw Stone, so real players can do somewhat better. "Dawdle 0.3" means it wastes 30% of its turns while no enemy is near, a rough stand-in for a human exploring less efficiently.
- **Result (150 runs per kit, dawdle 0.3, final numbers):**

| Kit | Clear | Escaped | Defeated | Notes |
|---|---|---|---|---|
| Starting Storage kit (3 Apple, 2 Berry, 2 Ether, Revive Seed, Escape Orb) | 91% | 9% | 0% | |
| User's "Long run" example (no Berry, with Elixir) | 69% | 31% | 0% | HP runs short without healing |
| 3 Apples only | 32% | 29% | 39% | defeats on floors 2-3; PP out in about 28% of runs |
| Empty Toolbox | 19% | 35% | 46% | 25 starvations; defeats only on floors 2-3; PP out on floor 2-3 in about 25% of runs |

- **Meaning:** a well-prepared player clears most runs; an unprepared one rarely clears and fails on floors 2-3 from food or PP. Nobody dies on floor 1. Changes made while tuning: enemy HP 20/30/45 and damage 3/5/8, and floor food made rarer (Apple weight 9, Big Apple 2).
- **Caveats:** a bot is not a human. Treat the figures as a first calibration, and re-run `tests/sim.html?n=150&dawdle=0.3` after any number change. The "Long run" example from your brief is weaker than the full starting kit because it has no healing, which suits the "tailor kits" hypothesis.
- **Decided by:** AI (targets from the user)

### D-028: Tests for this step
- **Date:** 2026-11-23
- **Decision:** `tests/dungeon.html` (54 unit checks: 600 generated floors, turn rules, combat, hunger, items, stairs, outcomes, determinism), `tests/dungeon-ui.html` (24 checks driving the real scene with key presses; open with `?lang=en&v=a`) and `tests/sim.html` (balance simulation, no pass/fail). All earlier suites still pass (194 checks in total).
- **Decided by:** AI

## Step 6 (Telemetry and playtest mode) decisions

### D-029: Telemetry spec (user)
- **Date:** 2026-11-23
- **Decision (user):** `systems/telemetry.js` logs one row per run in localStorage (try/catch) with 18 columns: tester_id, version, lang, seed, run_index, prep_seconds, prep_inputs, menus_opened, preset_applies, preset_edits, toolbox_at_entry, missing_food_or_pp_at_entry, outcome, floor_reached, turns, ran_out_of, items_lost, rating. After each run the Results screen asks "Preparing felt like a choice, not a chore" (1-5) before continuing. Playtest mode: a Title checkbox that plays 3 runs in one version, then 3 in the other, with the order set by tester ID (odd = A first, even = B first). A hidden Data screen (Shift+D on the Title) shows all rows, exports CSV as UTF-8 with BOM, and clears data after a confirmation.
- **Decided by:** User

### D-030: How each column is measured (AI decisions, please confirm)
- **Date:** 2026-11-23
- **Decisions:**
  - **prep_seconds:** the clock starts the first time the player steps off the Home rug (run 1) or when the previous Results screen is dismissed (later runs), and stops when the dungeon is entered. Time on the Title or on Results is not included. Rounded to 0.1 s.
  - **prep_inputs:** every key press (auto-repeat ignored) and every click while the clock runs, including walking keys, since walking is part of the Version A friction. The press that starts the clock is not counted, and neither is the press that dismisses Results (the clock starts after it).
  - **menus_opened:** each town counter menu (Storage, Shop, Job Board, Gate) plus one for the Prep screen. The preset editor panel is not counted here (its changes count as preset_edits).
  - **preset_applies:** successful "Apply selected preset" presses. **preset_edits:** each Save-as-preset, each Rename, and each +/- that actually changed a quantity.
  - **toolbox_at_entry:** item ids in slot order separated by `|` (for example `apple|apple|ether`), empty when the Toolbox is empty.
  - **missing_food_or_pp_at_entry:** true if the Toolbox has no food item (Apple, Big Apple) OR no PP-restoring item (Ether, Elixir).
  - **outcome:** `cleared`, `defeated` or `escaped`. **floor_reached:** the floor you were on when the run ended. **items_lost:** Toolbox items lost on defeat, 0 otherwise.
  - **ran_out_of:** `food` if hunger reached 0 at any time, `pp` if BOTH moves were at 0 PP at the same time (you could no longer attack), `both` or `none`.
  - **run_index:** counts runs since Start (1-based). It restarts when Start is pressed again.
  - **Row timing:** the row is written when the run ends (so nothing is lost if the tab closes), and `rating` is filled in when answered (empty if never answered). No timestamp column, as it was not in your list.
- **Alternatives:** Count only game keys; start the clock at the Title or at town entry; count "missing" as food AND PP.
- **Decided by:** AI

### D-031: Rating prompt
- **Date:** 2026-11-23
- **Decision:** The 1-5 question is required: "Back to town" and "Back to title" refuse (with a message) until a score is chosen. Keys **1-5** answer directly, ←/→ move a highlight and Enter confirms it, or click a number. There is no default score (Enter does nothing until a number is highlighted), so a tester cannot answer by mashing Enter. The answer can be changed until you continue.
- **Decided by:** AI (the user asked for the question; defaults are mine)
- **Why:** Avoids a built-in bias toward a neutral 3.

### D-032: Playtest mode
- **Date:** 2026-11-23
- **Decisions:**
  - **Tester number:** the LAST run of digits in the tester ID ("T01" is 1, "P12" is 12, "A1B2" is 2). Odd = A first, even = B first. A tester ID with no digits cannot start a playtest (a warning is shown); normal play does not need a number.
  - **Version:** locked to the first version while the checkbox is on, then switched automatically after run 3. The Title shows which order this tester gets.
  - **Reset at the switch:** when moving from the first block to the second, the inventory, job and presets reset to the starting state, so both versions start from the same place. Run numbering continues (runs 4-6).
  - **End:** after run 6 and its rating, Results says "Playtest complete" and only offers "Back to title".
  - **Not persisted:** the checkbox is off on every page load. No URL parameter for it.
- **Decided by:** AI (the user asked for the feature and the odd/even rule)

### D-033: Each run now has its own dungeon (behaviour change)
- **Date:** 2026-11-23
- **Decision:** The dungeon for a run is generated from `seed + run number`. Before this step every run in a session replayed the identical dungeon, which would have taught testers the layout. The same seed still gives every tester the same 6 dungeons, but the two blocks of a playtest see different dungeons. The odd/even order alternation balances this across testers, so you need testers in both orders to compare A and B fairly.
- **Alternatives:** Reuse dungeons 1-3 in both blocks (a tester would recognise them in the second block).
- **Decided by:** AI

### D-034: Data screen and where the data lives
- **Date:** 2026-11-23
- **Decisions:** Shift+D on the Title opens it (ignored while typing in the tester ID field). It shows a scrollable table with the exact column names, Export CSV (UTF-8 BOM, CRLF line endings, file name `rtdx-playtest-YYYY-MM-DD.csv`) and Clear data (an in-page confirmation, since `confirm()` is unreliable in iframes). A download blocked by an iframe fails silently, so Export also shows the CSV text in a box for copying (the BOM is not part of the copied text). If browser storage is unavailable, rows stay in memory and the screen warns that they vanish when the page closes.
- **Important limit:** the data lives in each tester's own browser (itch.io gives each player their own localStorage). You will only see the rows from the browser you open this screen in. To collect results from several testers, each one has to export and send you the CSV.
- **Decided by:** AI

### D-035: Tests for this step
- **Date:** 2026-11-23
- **Decision:** `tests/telemetry.html` (40 unit checks: order rules, helpers, counters, row shape, CSV with Korean/commas/quotes and BOM bytes, storage failure) and `tests/telemetry-ui.html` (65 checks: a complete 6-run playtest for tester T01, ratings, the version switch with reset, then the Data screen with export and confirmed clear). The earlier UI tests were updated for the new Playtest row on the Title (one more Down press) and for the required rating. All 8 suites pass (302 checks).
- **Decided by:** AI

## Step 7 (First-minute clarity, feedback and content audit) decisions

### D-036: Pass bar (user) and what I did
- **Date:** 2026-11-23
- **Decision (user):** A first-time player understands the controls within 1 minute without explanation. Short contextual tips (Korean and English) the first time each counter, the Prep screen and the dungeon appear, without explaining the hypothesis. Controls always visible in a small corner hint. Clear feedback: WebAudio beeps (no audio files), screen shake on damage, flashing "Toolbox full". Consistent category colours in every menu. A check that every string exists in both languages. A check for Pokémon names, terms or assets.
- **Decided by:** User
- **Note:** a human 1-minute test cannot be automated. The automated checks below only prove the aids exist and work. Please watch 2-3 new testers with the checklist in my message.

### D-037: First-time tips (AI decisions)
- **Date:** 2026-11-23
- **Decisions:** A non-blocking card (it never steals keys) the first time each area appears: town, Storage, Shop, Job Board, Dungeon Gate, Prep and the dungeon. It fades after 12 s, on the next key press after 3 s, or on a click. Each is shown once per browser (remembered in localStorage, try/catch). Menu tips sit at the top, the Prep tip at the bottom. Tips explain controls and rules only (for example "you lose your Toolbox items and wallet money if you are defeated"). A test checks that no tip mentions A/B, baseline, playtest, version or hypothesis.
- **Beyond your list:** I also added a tip for the town itself, since the first thing a new player sees is the map.
- **Decided by:** AI

### D-038: Corner hint (AI decisions)
- **Date:** 2026-11-23
- **Decision:** One small hint box in the bottom-right corner (`#controls`) that always shows the keys for the current screen or menu, and follows the language switch. In the dungeon it moves into the status panel as stacked lines. It replaces the separate hint lines that each screen used to draw. The PP rows in the dungeon now show their keys: `[1/J] Strike PP 15/15`, `[2/K] Wave PP 8/8`.
- **Decided by:** AI

### D-039: Sound, shake and flashes (AI decisions)
- **Date:** 2026-11-23
- **Decision:** `core/audio.js` makes 26 short beeps with WebAudio oscillators (no files), created lazily on the first key press or click. Menu ticks, confirm, cancel and an error buzz for refused actions (for example a full Toolbox or too little money); dungeon sounds for moves, hits, damage, pickups, items, stairs, revive, defeat and clear. The engine emits feedback events (no text, no effect on rules) and the scene turns them into sound, a screen shake on damage (a sine wave, so no randomness), a flashing HP bar, and a blinking "Toolbox full" label over the player plus a flashing Toolbox counter. Refused actions flash their message line. The shake is skipped when the system asks for reduced motion. Volume, shake size and durations are in `balance.js` (`feedback`).
- **Not added:** a mute key. Say if you want one, since beeps can annoy testers.
- **Decided by:** AI

### D-040: Category colours (AI decisions)
- **Date:** 2026-11-23
- **Decision:** `data/categories.js` is the single source: Food green circle, Healing pink plus, PP-restoring blue diamond, Revive yellow square, Tactical orange triangle, Valuables gold hexagon. Every item row in Storage, Shop, Prep, the Prep preset editor and the dungeon Toolbox menu shows the coloured shape, and the dungeon floor icons use the same ones. Each category has a different shape, so colour is never the only cue.
- **Decided by:** AI

### D-041: String audit result
- **Date:** 2026-11-23
- **Result:** 223 keys exist in both Korean and English, with identical {placeholders}. The audit found and I fixed: two strings missing in both languages (`prep.err.unknown_item`, `prep.err.not_allowed`, unreachable from the current UI but now defined), and two unused strings (`dungeon.pp` removed; `tbmenu.pickMove` is now used as the column title when an Ether asks which move to restore). No hard-coded UI text was found in the code. The two Korean values that equal the English one are intended: the "English" language label and `Enter: {name}`.
- **Automated:** `tests/strings.html` re-checks this (both languages, placeholders, every key used in the code, every dynamic key family such as items, enemies, moves, jobs, errors and tips, and a scan for hard-coded text).
- **Decided by:** AI

### D-042: Original-IP audit result (needs your decision)
- **Date:** 2026-11-23
- **Clean:** no Pokémon name, character, art, sound or text anywhere in the shipped files. There are no image, audio or font files and no external URLs. Everything is drawn in code.
- **Fixed:** the code-name `RTDX` (from the reference game's title) was in the storage key, console tags and the CSV file name. It is now `packdelve`. Saved language and tester ID from earlier sessions are not carried over (the key changed).
- **Docs:** `CLAUDE.md` and `DECISIONS.md` name the reference game, as you wrote them. They are not shipped: the itch.io zip should contain only `index.html`, `main.js`, `style.css` and the folders `core`, `data`, `systems`, `scenes`, `ui`. Leave out `tests`, `serve.ps1`, `CLAUDE.md` and `DECISIONS.md`.
- **Still open (your call):** these gameplay names and terms are exactly or very close to ones used by the reference series. I used them because the brief did, and I have not renamed them without your approval:
  - **Item names:** Ether, Elixir (also standard Pokémon item names), Escape Orb, Blast Seed, Big Apple, Apple (the reference series' items), Revive Seed (one letter from its Reviver Seed; Pokémon also has "Revive"), Sleep Orb (close to its sleep items).
  - **Terms:** "PP" (Pokémon's move-point term), "Toolbox" (a reference-game menu term).
  - **Suggested originals:** Ether to Focus Tonic, Elixir to Grand Tonic, Escape Orb to Return Charm, Blast Seed to Burst Pod, Big Apple to Feast Apple, Revive Seed to Phoenix Seed, Sleep Orb to Drowse Bell, PP to "Focus" (FP), Toolbox to Satchel.
  - **Cost:** renaming is only a change to `items.js` and `strings.js` (ids stay the same). The tests that check English names would need updating.
- **Automated:** `tests/strings.html` fails if a banned name or term appears in a shipped file, and prints the list above as a WARN.
- **Decided by:** AI (audit); the rename decision is yours.

### D-043: Tests for this step
- **Date:** 2026-11-23
- **Decision:** `tests/feedback.html` (32 checks: category colours and shapes, every engine event has a sound, the events fire, tips show once and in both languages, the corner hint follows the language) and `tests/strings.html` (11 checks plus info/warn lines, using the dev-only `/__files.json` endpoint that `serve.ps1` now offers). Two older UI tests were updated for the new PP row text and the Ether column title. All 10 suites pass (345 checks).
- **Decided by:** AI
## Step 8 (Node test file) decisions

### D-044: `tests/run.mjs` (user asked for it)
- **Date:** 2026-11-23
- **Decision (user):** Tests runnable with Node and no test framework, covering inventory rules, preset Apply, A/B fairness and a telemetry CSV row.
- **What it covers (29 tests):**
  - **Inventory (10):** a full Toolbox blocks pickup (including the in-dungeon "Toolbox full" path), buying and withdrawing; defeat loses all Toolbox items and wallet money (checked through the real run engine as well); Storage and bank survive; a 3000-step random test of deposit/withdraw/money transfers/buy/sell/add/sell checks that item totals and money are conserved, nothing is ever mutated, and no state is invalid; exact buy and sell prices for every item.
  - **Preset Apply (10):** deposits valuables, non-preset items and surplus; withdraws before buying; buys at shop prices; warns (missing item and reason) when money is short; buys in preset order; a 400-case random test that the Toolbox never exceeds 16 slots (including presets bigger than 16), money is accounted for, and items are only created by buying; an oversize preset is capped and reported as `toolbox_full`; idempotent; equals the manual Version A steps; presets never hold valuables or exceed 16.
  - **Fairness (7):** for 6 seeds x 6 runs, versions A and B give identical maps, rooms, stairs, enemies (type, position, HP), item drops and target on all 3 floors; different seeds and run numbers do differ (so the check is not vacuous); shop prices and stock are identical in A and B and equal the item list; the Prep screen buys at the shop prices; both versions start from the same state; the same inputs play out identically; a source check that nothing in `systems/` or `data/` (apart from telemetry, playtest and the strings) mentions the game version, and that the Dungeon scene seeds a run only from the seed and run number.
  - **Telemetry (2):** a fake run (prep counters, a kit, starvation on floor 1) becomes a CSV with a BOM, the exact 18 columns in order, a non-empty value in every column except the unanswered rating, quotes and commas escaped, the rating filled in afterwards, and a correct row for the missing food/PP flag.
- **Run it:** `node tests/run.mjs` (Node 18 or newer; exit code 1 on failure). `package.json` marks the project as ES modules so Node accepts the `.js` files. Neither `package.json` nor `tests/` belong in the itch.io zip.
- **Small code change:** the per-run dungeon seed is now `runRng(baseRng, runIndex)` in `systems/run.js` and the Dungeon scene calls it, so the fairness test exercises the real seeding path.
- **How I verified it:** Node is not installed on this PC, and running a downloaded portable Node was refused by the permission system, so I could not run it under Node myself. The file is written to run unchanged in a browser too (`tests/run-browser.html`), and all 29 tests pass there in headless Edge. Parts that only matter under Node (the stand-ins for `window` and `navigator`, reading files with `node:fs`) are therefore untested. Please run `node tests/run.mjs` once and tell me if anything differs.
- **One test fix:** my first run found a failure that was a too-strict assertion in the test (an oversize preset with too little money is correctly reported as `not_enough_money`, not `toolbox_full`). I corrected the assertion and added a separate deterministic test for the `toolbox_full` case. No game code needed fixing.
- **Decided by:** AI (implementation); User (scope)
## Step 9 (itch.io build) decisions

### D-045: Build and upload preparation (user asked for it)
- **Date:** 2026-11-23
- **Decision (user):** `build/RTDX_AI_Portfolio.zip` with only the game files, plus `UPLOAD.md` with the itch.io settings (Kind = HTML, "played in the browser", viewport 960x640, fullscreen button, Restricted with a password).
- **What I did / found:**
  - Confirmed `index.html` is at the root and every path is relative (checked by script across the 46 shipped files: no absolute paths, no URLs, every import resolves).
  - Found and fixed a leftover: `index.html`'s `<title>` still said `RTDX_AI_Portfolio` (my earlier scan only matched `rtdx` as a whole word). It is now "Pack & Delve", and the banned-term scan in `tests/strings.html` now catches `rtdx` anywhere.
  - `build/make-zip.ps1` builds the zip with forward-slash entry names (Windows PowerShell's `Compress-Archive` writes backslashes) and refuses to include anything that is not .js/.css/.html. The zip holds 46 files (about 65 KB): no tests, no .md, no node_modules, no server script.
  - Tested again through the local server (all 11 suites, 374 checks), then extracted the zip into a clean folder, confirmed every file is byte-identical to the source, served it on a second port and ran the town, dungeon, Prep (B) and playtest tests against it (143 checks, 0 console errors).
  - Added `build/make-zip.ps1` (not requested, but needed to rebuild the zip after changes).
- **Caveats:** I cannot log in to itch.io, so the upload steps in `UPLOAD.md` are written from knowledge of the dashboard and may differ slightly; verify on the live page (section 6 of UPLOAD.md). The zip's file name contains `RTDX` (your chosen name); it is only visible in your dashboard. Rename it if you prefer.
- **Decided by:** User (scope); AI (script, fixes)
### D-046: GitHub Pages option (user asked for a one-click web link)
- **Date:** 2026-11-23
- **Decision:** Prepared `build/github-pages/` (the same 46 game files as the itch.io zip, plus an empty `.nojekyll`), built by `build/make-pages.ps1`, and wrote `GITHUB_PAGES.md` with web-only drag-and-drop steps. I did NOT create a repository or publish anything: that needs your GitHub account and is your call. The link will be `https://YOUR-USERNAME.github.io/REPO-NAME/`.
- **Tested:** the folder is identical in content to the zip, loads under a repo-style subfolder (`/pack-and-delve/`) with no console errors, and the 27-check town play-through passes there.
- **Trade-offs:** GitHub Pages is public (no password, public source repo); itch.io Restricted gives a password for playtesters. Both keep playtest data in each tester's own browser.
- **Decided by:** AI (preparation); User (whether and where to publish)
# PIVOT: "Into The Oblivion" (from 2026-11-30)

Entries above belong to the "Pack & Delve" A/B prototype and are kept as history. Where they conflict with the new `CLAUDE.md`, the new brief wins.

## Phase 0 (brief and design, no code)

### D-047: The project becomes a real game
- **Date:** 2026-11-30
- **Decision:** The A/B test becomes "Into The Oblivion": a turn-based roguelite dungeon crawler and monster-collecting RPG with a team of 3, Sanity instead of hunger, 3 themed dungeons with fear events, rescue and recruitment, plaza growth, and a 2.5D pixel-art plaza. Presets are always on. The A/B switch, telemetry and playtest features are removed. The current build is overwritten in place, with no copy. Work is in phases 0-7, each waiting for "go".
- **Supersedes:** D-002, D-003 (hypothesis and A/B), D-029 to D-035 (telemetry and playtest, from Phase 1) and the A/B parts of other entries. D-042 (names matching the reference series) is addressed by the proposals in D-049.
- **Alternatives:** A new project folder, or keeping the A/B build beside the new game.
- **Decided by:** User
- **Why:** The user is changing the project's goal.

### D-048: CLAUDE.md rewritten
- **Date:** 2026-11-30
- **Decision:** Rewrote `CLAUDE.md` with the game summary, the phase table and gates, the scope of phases 1-7 as the user wrote it, and the carried-over tech, IP and process rules. Changed rules: the seed is internal only from Phase 1; geometric shapes give way to pixel art in Phase 7; the A/B "identical rules" requirement is gone. The IP rule now says explicitly that it covers item names and game terms. The environment notes were corrected (they still suggested a Python or Node server and still said not to write code).
- **Alternatives:** Append the new brief to the old one (conflicting rules would remain).
- **Decided by:** User (content); AI (wording; extending the IP rule to names and terms, please confirm)

### D-049: DESIGN.md proposal (NOT approved yet)
- **Date:** 2026-11-30
- **Decision (proposal):** The Lantern Keeper; starters Cairnling, Foldwing and Quiltback; natives Gloamnewt and Dripmoth (Sunken Cistern, 3 floors, darkness), Pagewyrm and Blotkin (Murmuring Stacks, 4 floors, whispers), Tinmarch and Ribbonjaw (Hollow Fairground, 5 floors, horrors); four data-driven fear events; one counter item per main fear so each dungeon needs a different preset; an original item list; 3x3 skill trees; six team passives. Items marked [PROPOSAL] and questions D1-D12 in section 12 of `DESIGN.md` go beyond or fill gaps in the brief.
- **Alternatives:** Listed per question in `DESIGN.md` section 12.
- **Decided by:** AI (proposal). **Waiting for the user's approval.**
- **Why:** Phase 0 asks for a design to approve. Name originality has not been checked against trademarks or other games.
### D-050: New repository for Into The Oblivion
- **Date:** 2026-11-30
- **Decision:** The new game gets its own repository. Nothing has been created or published yet. Name, visibility, who creates it and which local code is the base are open (DESIGN.md Q2, Q5, Q6).
- **Observed (read-only check of the old public repository, 2026-11-30):** `koreanpotato1213/RTDX_AI_Portfolio` is public and its GitHub Pages address responded. Compared with `build/github-pages`, 41 files were identical, 6 differed and it had an extra `ui/art.js`; its item names included Oran Berry, Reviver Seed, Slumber Orb and Gravelerock. Those changes are not in the local folder and this session has no record of making them. Nothing on GitHub was changed. Whether to unpublish it is the user's call.
- **Alternatives:** Reuse the old repository (its history keeps the old names and the code name).
- **Decided by:** User

### D-051: All new names
- **Date:** 2026-11-30
- **Decision (user):** No names from the reference series' lore. New names for items, dungeons, places and monsters. "PP" and "Toolbox" are replaced too.
- **Names (AI proposal, awaiting approval):** monsters Dolmoss, Origale, Patchmere, Murkglim, Sobwing, Folioworm, Smearling, Clatterkey, Fraycoil; extra enemies the Forgotten (the Smiling Steward, the Unstrung); dungeons Blackwater Undercroft, the Mutterstacks, Gloaming Carnival; places Waylight Square, the Lantern House, the Keeping House, Wick and Twine, the Plea Post, the Kindling Yard, the Threshold; all items in DESIGN.md section 7; move resource "Focus"; bag "Satchel". Two move names were also replaced (Tail Slap, which is a move name in the Pokémon games, and Rockfall Stomp).
- **Not verified:** none of the new names has been searched against Pokémon's full name lists, trademarks or other games. Basic words ("Healing", "Revive", "HP", "Sanity") stay as ordinary genre words.
- **Decided by:** User (the rule); AI (the names)

### D-052: Player name, starter choice and renaming
- **Date:** 2026-11-30
- **Decision (user):** The player names themselves and chooses their starter monster. Party members can be renamed at base. No rename prompt when a monster joins.
- **AI proposals (DESIGN.md 1a):** 1-10 characters; default Keeper / 지기; clearing a monster's name restores the species name; renaming on a roster screen in the Lantern House; the player's own name is chosen once; Korean particles chosen from the name's last letter.
- **Open:** how one chosen starter becomes a team of 3 (Q1), and which phase each feature belongs to (Q7).
- **Decided by:** User (features); AI (details, awaiting approval)
### D-053: Step R, repositories (run 2026-11-30, approved by the user)
- **Date:** 2026-11-30
- **Done:** Git initialised in the local folder (`main`; line endings left as they are). Baseline commit `69bc5e6` "Baseline: A/B prototype + Phase 0 docs" (118 files, notes and old build outputs included); a search before committing found no private data. Old repository `RTDX_AI_Portfolio`: GitHub Pages turned off (its address returned 404) and visibility changed to private (it had no stars, forks or watchers). New **private** repository `into-the-oblivion` created and pushed; local and remote `main` matched; no Pages.
- **User's choices:** run all batches at once; commit author `koreanpotato1213` with the user's personal email (chosen over the noreply address); **no** Claude co-author line; keep the folder in OneDrive; if ever published, keep this repository private and publish from a new repository with clean history (cleaning files alone would not clean Git history).
- **Standing rules:** one commit per approved phase ("Phase N: summary"), pushed after "go". Never make the repository public, never enable GitHub Pages, never publish unless asked. Playable link for now: Netlify Drop, uploaded by the user from `/dist`.
- **Decided by:** User
### D-054: New phase brief and the user's answers
- **Date:** 2026-11-30
- **Decision (user):** A new brief (Step R, Phases 0-9) replaces the earlier Phases 0-7. Answers: the two unchosen starters join after the 1st and 2nd successful jobs; base on the local folder; the English names are approved; rename folder, zip and scripts in Phase 1; private repository with Git, never GitHub Pages, Netlify Drop uploaded by the user from `/dist`, itch.io later; name entry in Phase 1, starter choice and rename screen in Phase 2; renaming only at the Lantern House; PP becomes Focus (집중력), the bag becomes Satchel (봇짐); the extended IP rule is confirmed; commit everything, with name clean-up only before going public; **the former section 12 defaults are not applied by "go"**; no monster types in this build (keep the data model ready). New scope: options menu on Esc (Satchel moves to I/Tab), controls HUD, five move range categories with a move HUD and range preview, a story phase, and a separate 2.5D/pixel-art phase.
- **Supersedes:** D-047 to D-052 where they differ.
- **Decided by:** User

### D-055: Phase 0 design document (PROPOSED unless listed as approved at the top of DESIGN.md)
- **Date:** 2026-11-30
- **Added:** world and story (forgotten places explain changing layouts; the Oblivion takes memories, hence Sanity; one lantern flame, hence tag team; requesters, wild monsters and the Forgotten), cast with antagonist Vesper, opening before name entry, three acts, an ending with no boss battle, story jobs; starter choice screen and join scenes; places; proposed controls; a Korean name table; all moves rebuilt for the five categories plus Status.
- **AI choices to confirm:**
  - 4 moves per monster, 3 from the start, 1 at Lv 6. `focusBudget` 144 (power x max Focus 140-147; Multi-hit uses power per hit x 3.5).
  - The starters' opening moves cover all five categories, so every category can be tried from Phase 3 on (the old starter set had no Room move until much later). Patchmere's healing move was dropped to keep four moves.
  - A separate Multi-hit damage rule, because adding attacker Power on each of 2-5 hits would make it dominate.
  - Multi-hit count uniform from the seeded RNG; Surround includes diagonals; corridor Room radius 2; types fields present but empty.
  - Dungeons are unlocked by story jobs, not by rank points (replaces the earlier rank thresholds, since the brief now says story jobs unlock them).
  - Key proposals: Q move panel, C swap, Space wait (X is now cancel), Backspace closes menus.
- **Open:** former defaults D1, D3, D4, D5, D9-D12; new N1 (one Focus budget), N2 (Multi-hit rule), N3 (wild attacks), N4 (failed story job); Korean names; approval of the whole document.
- **Alternatives:** Listed per question in DESIGN.md section 12.
- **Decided by:** AI (proposal). Waiting for the user.
### D-056: Phase 0 review: every open question answered
- **Date:** 2026-11-30
- **Decided by:** User, one question at a time. Alternatives were the other options offered for each (see DESIGN.md section 12 for the record).
- **D1** the Keeper is not a dungeon unit. **D3** duplicates allowed: **roster 36** (the user changed the offered 24), release at the Lantern House with confirmation, chosen starter protected; copies may share a team; automatic numbering. **User addition:** released members move to another town (named Farlamp / 먼등 마을, proposed by the AI and approved) and sometimes visit, where the player can talk to them.
- **Visitors:** no rejoining; 20% chance with **up to 3 at once** (user change), three separate rolls per return, roaming **anywhere in Waylight Square** (the AI had recommended the yard of the Lantern House); species-specific lines; release built in Phase 6, visits in Phase 7.
- **D4** suspend save, other exits fail the run (the AI had recommended saving every turn; the user chose suspend save). **D5** following camera and minimap from Phase 4. **D9** passives by rank milestone, no new currency. **D10** brief lies plus a "Reduce distortion" setting. **D11** Ember Knot before a faint. **D12** nothing carries over.
- **N1** one Focus budget, report in Phase 3. **N2** Multi-hit adds a third of Power minus Guard per hit. **N3** wild monsters use their own moves (the AI had recommended a basic attack). **N3-1** limited Focus (AI had recommended unlimited). **N3-2** no advance warning (AI had recommended a warning). **User addition:** wild monsters attack only when the player is in the move's range on the actual map (the AI's reading of that rule is in DESIGN.md 2.3b). **N4** failed story jobs stay available.
- **Names:** all Korean names approved, using 새살 고약, 귀환의 실 and 올풀림뱀 instead of the first proposals; 또렷물 한 방울 / 한 병 kept.
- **Still PROPOSED:** everything in DESIGN.md that is not in its approved list, until the user approves the whole document.
- **Risk to watch (AI note):** wild monsters with Room moves and no warning may hit hard; check in the Phase 3 simulation.
### D-057: Phase 0 approved
- **Date:** 2026-11-30
- **Decision:** The whole of `DESIGN.md` is approved, including everything that was still labelled PROPOSED (the user was shown the list of what that covered). No `/dist` build for Phase 0, because the code is still the old prototype. Next: Phase 1.
- **Decided by:** User
- **Alternatives:** Request changes first; build `/dist` now.
### D-058: Phase 1: food and hunger removed now
- **Date:** 2026-11-30
- **Decision:** Apple and Big Apple are deleted and hunger is switched off in Phase 1. Sanity arrives in Phase 4.
- **Alternatives:** Keep hunger with renamed food until Phase 4.
- **Decided by:** User.
- **Why:** The approved design has no food items.

### D-059: Phase 1: items and places
- **Date:** 2026-11-30
- **Decision:** The 10 items that already exist now carry their approved names. The 5 Sanity and counter items are added in Phase 4.
  The town counters use the approved place names; the screen title is Waylight Square.
- **Alternatives:** Add the 5 new items now with no effect.
- **Decided by:** AI.
- **Why:** An item that does nothing would confuse a tester.

### D-060: Phase 1: gate, keys and removed URL options
- **Date:** 2026-11-30
- **Decision:** The Threshold opens the Prep screen directly (the old gate menu is gone). J and K no longer use moves; 1 and 2 do.
  Backspace or X closes menus; Esc is the options menu everywhere in the plaza (including counter menus and Prep) and the dungeon.
  On the title and name screens Esc means "back". The `?v`, `?seed` and `?lang` URL options are removed.
- **Alternatives:** Keep J/K as extra move keys; keep a confirm menu at the gate.
- **Decided by:** AI (Esc and I/Tab come from the brief).
- **Why:** One key per job keeps the controls panel short.

### D-061: Phase 1: when the game saves
- **Date:** 2026-11-30
- **Decision:** Saved on: arriving in the plaza, entering the dungeon (marked "run in progress"), the end of a run (before Results),
  and "Save and quit". A suspend save is used up when loaded. A failed run found on Continue empties the Satchel and wallet and
  shows what was lost. The accepted job stays accepted (job failure rules come in Phase 6). A save that cannot be written shows a
  warning, and "Save and quit" then stays in the game.
- **Alternatives:** Save only on arriving in the plaza (would let a reload undo a defeat).
- **Decided by:** AI, following the user's D4 answer.
- **Why:** Closing the page must not be a free way to undo a bad run.

### D-062: Phase 1: name, title and settings details
- **Date:** 2026-11-30
- **Decision:** Names take Korean letters, English letters, digits and spaces, up to 10 (in `balance.js`); empty means Keeper / 지기.
  New Game over a save asks first. The pixel logo is in English in both languages. "Reduce distortion" stops screen shake and
  flashing now. Music volume and text speed are stored but do nothing until music and dialogue exist (the screen says so).
  Credits name no person yet.
- **Alternatives:** Allow any characters; hide the two settings that have no effect yet.
- **Decided by:** AI (name length and default approved in D-057).
- **Why:** The brief lists these settings for Phase 1.

### D-063: Phase 1: old tests and GitHub Pages files removed
- **Date:** 2026-11-30
- **Decision:** The old UI test pages are replaced by `tests/ui.html`, which plays the real game with key presses; rules tests are in
  `tests/run.mjs`. `build/github-pages/`, `build/make-pages.ps1`, `GITHUB_PAGES.md` and the old zip are deleted (they remain in Git
  history). New: `build/make-dist.ps1` for Netlify. Browser storage keys now start with `oblivion.`.
- **Alternatives:** Patch the old test pages one by one; keep the Pages files.
- **Decided by:** AI (never using GitHub Pages is the user's rule).
- **Why:** The old pages tested screens that no longer exist.
### D-064: Phase 1 addition: credits name, music and sound effects
- **Date:** 2026-11-30
- **Decision (user):** Credits show "koreanpotato". The game gets music and sound effects now. This replaces the parts of D-062
  that said Credits name no one and that music volume has no effect.
- **Decision (AI):** All sound is original, written as data (`data/music.js`, `data/sounds.js`) and generated with WebAudio.
  Three looping tracks: title (also name entry), Waylight Square (also Prep) and dungeon. Results and the lost-run screen are
  silent so the end-of-run sound is heard. Music starts after the first key press or click (browser rule), keeps playing under
  the options menu so the volume can be judged, and pauses while the tab is hidden. Mix levels are in `balance.js`.
  The single dungeon track is a stand-in: Phase 5 gives each themed dungeon its own cue.
- **Alternatives:** Wait for Phase 5 for music; use audio files (would break the original, code-only rule unless self-made).
- **Checked:** `tests/audio.html` renders each track and effect and checks it is audible and does not clip. Nobody has listened
  to it yet: the user judges how it sounds.
### D-065: Phase 1 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `516ff32` pushed to the private repository. `/dist` (61 files) was built and checked by serving that
  folder alone. `serve.ps1` now leaves `dist/` out of the file list the text test scans.
- **Decided by:** User (approval).

### D-066: Phase 2: what companions fight with for now
- **Date:** 2026-11-30
- **Decision:** Following the phase order, every companion uses Strike and Wave (each with its own Focus) until Phase 3. HP comes
  from the species. Power, Guard and Nerve are stored but unused until their moves and Sanity arrive. The starter cards show the
  design's three starting moves with a note that they come later. Sanity is shown and bench recovery works; nothing drains it
  until Phase 4, so the sharp drop on a teammate's faint also waits for Phase 4.
- **Alternatives:** Bring the Phase 3 moves forward; hide the moves on the cards.
- **Decided by:** AI.

### D-067: Phase 2: swapping and fainting
- **Date:** 2026-11-30
- **Decision:** C swaps. With one possible companion it swaps at once; with two a small list asks who (Backspace cancels, no turn).
  A swap costs one turn. When the active one faints, the next one in team order steps in for free. Fainted companions cannot
  return during that run. The whole team is full again at every entry.
- **Alternatives:** C cycles through the team; let the player pick the replacement after a faint.
- **Decided by:** AI (faint order follows DESIGN.md 0.2, "the light passes on by itself").

### D-068: Phase 2: which runs bring the other starters
- **Date:** 2026-11-30
- **Decision:** A "successful job" means clearing the dungeon with an accepted job. Clearing without a job counts for nothing, and
  Results says so. The two others join in list order (Dolmoss, Origale, Patchmere, skipping your starter), go into the team,
  and appear in a short scene on return to the square. No name prompt.
- **Alternatives:** Count any cleared run.
- **Decided by:** AI (reading "1st and 2nd successful jobs"; order was PROPOSED in DESIGN.md and approved).

### D-069: Phase 2: the Lantern House roster
- **Date:** 2026-11-30
- **Decision:** Press Enter on the Lantern House rug. Actions: put in or take out of the team (at least 1, at most 3), "send out
  first", rename (10 characters; empty restores the species name). The 36 limit and copy numbering are in the data; nothing can
  exceed 3 members until recruiting arrives. Releasing is Phase 6.
- **Decided by:** AI for the controls; the rules are from DESIGN.md.

### D-070: Phase 2: saves from Phase 1
- **Date:** 2026-11-30
- **Decision:** A Phase 1 save keeps name, items, money, job and presets and asks for a starter on Continue. An unfinished run in
  such a save is dropped without penalty because it has no team. Save version is now 2. A new game is saved once the starter is
  chosen, so an older save survives until then.
- **Decided by:** AI.

### D-071: Phase 2: balance as measured (no numbers changed)
- **Date:** 2026-11-30
- **Finding:** `tests/sim.html?n=200`, a simple bot. Alone with no items: clears 38-54%, defeated 26-30% (by starter). Alone with
  the starting-storage items: 93-97%. **Full team with no items: 92% cleared, no defeats.** Three companions triple HP and Focus
  while the placeholder enemies are unchanged. The themed enemies and their moves (Phases 3 and 5) will change this.
- **Status:** Open; the user decides whether to adjust anything now.
### D-072: Phase 2 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `4faac50` pushed to the private repository; `/dist` (72 files) rebuilt and checked on its own server.
- **Decided by:** User (approval).

### D-073: Phase 3: the six natives replace the placeholder enemies
- **Date:** 2026-11-30
- **Decision:** Wild monsters must use their species' moves (N3), so the one dungeon now spawns the six natives: floor 1 Murkglim and
  Sobwing; floor 2 adds Folioworm and Smearling; floor 3 Folioworm, Smearling, Clatterkey and Fraycoil. Weights are in
  `balance.js`. They are drawn as distinct shapes and colours until the art pass. Phase 5 moves them to their own dungeons.
  All 36 moves are in data; only each monster's 3 starting moves are known (the 4th needs levels, Phase 8). Native status moves
  have no effect yet because no one can use them until recruiting (Phase 6).
- **Alternatives:** Keep the placeholders with made-up moves.
- **Decided by:** AI.

### D-074: Phase 3: how the move rules were read
- **Date:** 2026-11-30
- **Decision:** Room in a corridor = floor within 2 walking steps (never through walls). In a room it covers the whole room.
  Surround includes diagonals even past a wall corner. A wild monster attacks whenever a move really reaches you; the notice
  distance only controls chasing. It picks the highest average damage, first move on a tie. Wild damage and HP round down (at
  least 1). Multi-hit rolls its count for each target from the run seed. When your companion falls, the remaining monsters do not
  attack that turn. Brace and Sharpen Folds last the 5 turns after use and refresh instead of stacking. Lullaby Hum skips fainted
  companions.
- **Decided by:** AI (the rules themselves are in DESIGN.md).

### D-075: Phase 3: move controls and display
- **Date:** 2026-11-30
- **Decision:** 1-4 use at once with a short range flash. Q enters choosing: arrows change the highlight (and do not move you),
  Enter uses it, Backspace, X or Q cancels, digits still use at once, Space, C and the Satchel wait. Shift+arrows turn for free in
  both states. A move bar under the map shows the 4 slots; the log below it is smaller (3 short lines). Tiles with a monster get a
  white outline as well as a different tint. Only explored tiles are tinted. Team cards show a short Focus summary.
- **Decided by:** AI (keys Q/C/Space were approved in D-057).

### D-076: Phase 3: suspended runs from Phase 2
- **Date:** 2026-11-30
- **Decision:** A run suspended before this update cannot be rebuilt; it is dropped without penalty.
- **Decided by:** AI.

### D-077: Phase 3 report for N1: area moves
- **Date:** 2026-11-30
- **Finding** (`tests/sim.html?n=200`, all setups together): Surround hit 2 or more enemies in **14%** of uses (1.15 per use, 15.1
  damage per use); Room in **18%** (1.21 per use, 10.2). Compare Single 8.2, Line 9.3, Multi-hit 14.5 damage per use. The bot only
  fights when something is in reach and does not herd enemies, so a player can get more from area moves.
- **Decision:** none; the one Focus budget stays (N1: no change without the user's approval).

### D-078: Phase 3 balance: much harder (no numbers changed; the user decides)
- **Date:** 2026-11-30
- **Finding:** With the approved numbers, a lone starter with no items now clears 1-3% (was 38-54%), and with the starting-storage
  items 4-17% (was 93-97%); most other runs end by escaping. The full team clears 34% with no items and 63% with those items.
  Running out of Focus is rare; damage taken ends the runs. Causes: wild monsters now attack from range and hit for more, and
  your starters' moves hit for less than the old Strike (15). DESIGN.md requires the first job to be fair for one monster.
- **Options measured** (no items / healing only / starting items, lone starter, clear rate):
  A current: 1-3% / 3-14% / 4-17%. B 3-5 enemies per floor: 8-17% / 29-54% / 33-62%.
  C wild HP x0.4 and damage x0.4: 9-16% / 30-51% / 37-57%.
  D 3-6 enemies and wild x0.4: 27-43% / 61-83% / 67-85% (full team 90-100%).
- **AI recommendation:** D, closest to Phase 2 for a lone starter. **Status:** Open. The bot is simple; a player should do better.
### D-079: Phase 3 balance: option D
- **Date:** 2026-11-30
- **Decision:** 3-6 enemies per floor; wild HP and damage x0.4 (answers D-078).
- **Alternatives:** A keep the design's starting numbers; B fewer enemies only; C weaker wild monsters only.
- **Decided by:** User ("go with D"), on the AI's recommendation. Phase 3 is approved with this change.

### D-080: Phase 3 committed and pushed
- **Date:** 2026-11-30
- **Decision:** Commit `6c35882` pushed to the private repository; `/dist` (73 files) rebuilt and checked on its own server.

### D-081: Phase 4: how Sanity works in detail
- **Date:** 2026-11-30
- **Decision:** Only the companion on the field drains (1 every 4 turns). Nerve shrinks every loss, fractions carried over. A faint
  costs every other companion 25 (before Nerve); an Ember Knot prevents the faint and the loss. At 0 the one on the field loses 2 HP
  a turn. The team is full again at each entry. Cards and the log name the stage in words (Uneasy, Shaken, Lost, Fading, Forgotten).
- **Decided by:** AI (rules and numbers from DESIGN.md section 8).

### D-082: Phase 4: what the hallucinations do
- **Date:** 2026-11-30
- **Decision:** All follow the companion on the field, come from the run seed, and are cleared when a calmer one takes over or on a
  new floor. **Fake items** are extra ones (real loot is never taken): half vanish, half are a trap for 5 HP. **Fake monsters** look
  like real ones, drift closer, never hurt you, block movement, stop Line moves and pop when hit by a move or item. Real things
  walking onto an illusion end it. **Minimap:** blocks of rows slide sideways and the stairs mark can sit in the wrong room.
  **UI fog:** dark edges; about every 3 seconds the team panel and move bar read wrong for under half a second. The Satchel and all
  menus are never altered. "Reduce distortion" (or the system's reduced-motion setting) gives still edges and a steady warning.
- **Alternatives:** Turn real floor items into fakes; fake monsters that appear to attack.
- **Decided by:** AI. Limits and timings are in `balance.js`.

### D-083: Phase 4: new items, camera and minimap
- **Date:** 2026-11-30
- **Decision:** Hearth Brew, Keepsake Locket, Firefly Jar, Wax Stopples and Steadfast Pin are sold, can go in presets, and the two
  drinks can be found on floors. The three wards start their protection but **have nothing to protect against until Phase 5**
  (dark rooms, whispers, the Forgotten); their messages say so. Starting storage is unchanged. 48px tiles with a following camera;
  the minimap (explored floor, stairs once seen, you; no monsters) sits top right. A Phase 3 suspended run is dropped without penalty.
- **Decided by:** AI (D5 and the items were approved).

### D-084: Phase 4 balance as measured (no numbers changed)
- **Date:** 2026-11-30
- **Finding** (`tests/sim.html?n=100`; n=200 now exceeds the test runner's time limit): lone starter with no items clears 20-39%,
  with the starting items 56-80%; full team 93-100%. Solo with healing: fake items reached in 99-100% of runs, fake monsters
  57-84%, minimap 1-9%, UI fog 0-1%. With drain alone, the two worst effects are rarely seen in this 3-floor dungeon; the sharp
  fear events and longer dungeons of Phase 5 will push Sanity lower.
- **Status:** Open for Phase 5.
### D-085: Phase 4 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `e7475f0` pushed to the private repository; `/dist` (77 files) rebuilt and checked on its own server.
- **Decided by:** User (approval).

### D-086: Phase 5: choosing a dungeon, and jobs
- **Date:** 2026-11-30
- **Decision:** All three dungeons are open until the story unlocks them (Phase 7). The destination is chosen on the Prep screen,
  which shows floors, mood, dangers and a suggested kit, and is saved. The three jobs are one per dungeon (Compass: Undercroft,
  Lantern: Mutterstacks, Moon Charm: Carnival); accepting one sets the destination; it counts only in its dungeon. Every run has a
  target on the last floor, as before.
- **Alternatives:** Several jobs per dungeon (rescue and retrieval jobs come with Phase 6).
- **Decided by:** AI.

### D-087: Phase 5: how the fear events were read
- **Date:** 2026-11-30
- **Decision:** Events and numbers are data per dungeon (`balance.js`), handled by `systems/fear.js`. **Dark rooms:** half the rooms,
  never the starting one; inside you see 1 tile around and lose 1 Sanity every 2 turns; a Firefly Jar removes both. **Whispers:**
  every 15-30 turns, -6; Wax Stopples silence them. **The Forgotten:** 1-3 per Carnival floor with their listed HP and damage (not
  scaled like wild monsters); they attack only when next to you; the first-sight loss counts once for each one; a Steadfast Pin
  halves their losses (rounded up) on the floor where it is used. All Sanity losses are reduced by Nerve. A counter item affects
  only its own event.
- **Decided by:** AI (events and numbers from DESIGN.md sections 5 and 6).

### D-088: Phase 5: traps
- **Date:** 2026-11-30
- **Decision:** Traps are hidden, work once, then show as spent; wild monsters do not set them off. Slick tile: slide 2 more tiles,
  stopping at a monster, wall or stairs. Paper snare: you cannot move for 2 turns but can still act. Ink puddle: -5 Focus on one
  random move that has Focus. Snap rope: 8 damage. Fear trap: -20 Sanity and one phantom that stays at any Sanity until popped or
  you change floors. Per floor: slick 2-4; snare, ink and rope 1-3; fear traps 1-2 (Undercroft) and 1-3 (Carnival); none in the
  Mutterstacks.
- **Decided by:** AI (counts); the trap list and effects are from DESIGN.md.

### D-089: Phase 5: looks, sound and saves
- **Date:** 2026-11-30
- **Decision:** Three tilesets drawn in code with the approved palettes (`ui/tileset.js`) and three original cues (drone with drips,
  two-note pulse with breaths, slow detuned waltz). The earlier single dungeon track is removed. A run suspended before this update
  is dropped without penalty.
- **Decided by:** AI. The user judges how the music sounds.

### D-090: Phase 5 balance as measured (no numbers changed; the user decides)
- **Date:** 2026-11-30
- **Protection items work** (`sim.html?n=100&compare=counters&d=...`, same healing kit, +3 of one item). Lone starter reaching 0
  Sanity, without -> with the right item: Undercroft 55% -> 18% (Firefly Jar), Mutterstacks 20% -> 7% (Wax Stopples), Carnival
  63% -> 57% (Steadfast Pin; weak, since each pin covers one of 5 floors). The wrong items change nothing. So each dungeon asks for
  a different preset to protect Sanity.
- **But healing matters most for clearing.** With the DESIGN 6.3 kits (n=40), the Carnival kit (most healing and revival) does at
  least as well everywhere; the bot cannot judge how much hallucinations hurt a person, so it undervalues protection.
- **Difficulty curve** (clear rate with the same healing kit): full team 99-100% / 91-92% / 61-67%; lone starter 71-91% / 16-18% /
  0%. Most failures end by escaping. A new player can currently walk into the Carnival with one companion (the story will gate it).
- **AI recommendation:** keep the numbers for now and judge by playing; if the Pin feels useless, let it last the whole run.
- **Status:** Open.
### D-091: Phase 5 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `58eb992` pushed to the private repository; `/dist` (81 files) rebuilt and checked on its own server.
- **Decided by:** User (approval).

### D-092: Phase 6: team line-ups are separate from item presets
- **Date:** 2026-11-30
- **Decision:** "Can be put in presets" means **separate team presets**: item presets stay as they were, and the Lantern House has
  saved team line-ups. (AI details: 3 numbered slots, `maxLineups` in `balance.js`; each keeps the team in order; a released
  companion is removed from them.)
- **Alternatives:** Item presets also remember a team; items only (members just join the team of 3).
- **Decided by:** User.

### D-093: Phase 6: the Plea Post and rank
- **Date:** 2026-11-30
- **Decision:** Jobs are generated from the game seed: always one per dungeon, rescue or retrieval (50/50), a native as the asker,
  six keepsakes. A finished or failed job is replaced in its slot; escaping keeps it. Money 200 / 300 / 450 by dungeon, valuables
  as before. Rank +10 success, -5 failure, never below 0, shown on the Plea Post (passives use it in Phase 8). Saves from earlier
  phases get a new board; their old accepted job is dropped without penalty.
- **Decided by:** AI (rules from DESIGN.md section 10).

### D-094: Phase 6: what counts as a failed job
- **Date:** 2026-11-30
- **Decision:** Defeat with the job active, or abandoning a run (reload or close) in the job's dungeon. Losing in another dungeon
  does not touch the job. The save is written first, then a dialogue scene shows the asker being taken, then Results (or the
  lost-run notice). Three scenes per job type in `data/story.js`, Korean and English, unsettling and not graphic; the user should
  read and judge them. Text appears at the text-speed setting.
- **Decided by:** AI (the rule of losing items and money was already in place).

### D-095: Phase 6: recruiting
- **Date:** 2026-11-30
- **Decision:** A beaten wild monster asks with 5% chance; the run waits for yes or no (no turn, no name prompt), one question at a
  time. Never the Forgotten or illusions, and never when there is no room (36, keeping spots for starters still to come). Accepted
  ones join if the run ends by clearing or escaping, and are lost on defeat. A cleared rescue has a 15% chance that the requester
  joins **instead of** the reward (rolled from the seed and the job, so retrying cannot change it). New members go to the roster,
  not automatically into the team. Results lists them.
- **Decided by:** AI for the details (chances and rules from the brief and DESIGN.md).

### D-096: Phase 6: releasing
- **Date:** 2026-11-30
- **Decision:** From the roster, always confirmed with the safe choice focused. Your first companion is protected; the team cannot
  be left empty. The 36 most recent departed are remembered for Phase 7's visits. A starter who was released does not join again.
- **Decided by:** AI (rules approved in D-056).
### D-097: Phase 6 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `b70c1ca` pushed to the private repository; `/dist` (90 files) rebuilt and checked on its own server.
  No changes to the failure scenes were requested.
- **Decided by:** User (approval).

### D-098: Phase 7: how the story plays
- **Date:** 2026-11-30
- **Decision:** New Game plays the opening, asks your name, then the lantern scene and the starter choice. A welcome scene plays on
  first reaching the square. One story job per act sits first on the Plea Post; clearing it opens the next dungeon (only the
  Undercroft is open at the start, and ordinary jobs are offered for open dungeons only). After acts 1 and 2 a scene plays in the
  square (the V shard is part of the first). The ending plays right after the third story job, then Results, then the epilogue in the
  square. No boss battle. A story job pays its dungeon's normal reward, counts for the starter joins and rank, and its requester
  never joins. **Failing it** costs the usual items, money and rank, plays its own scene and leaves it accepted. Escaping changes
  nothing. Every scene can be skipped with Backspace. All text is in `data/story.js`.
- **Decided by:** AI (outline, cast and rules from DESIGN.md section 0). The wording is new and for the user to judge.

### D-099: Phase 7: requesters and visitors
- **Date:** 2026-11-30
- **Decision:** Ordinary jobs quote a plea (by species and job type) and Results quote a thank-you. After each finished run: three
  separate 20% rolls, each bringing a different released companion (at most 3). They stroll, never beside a place or on your rug,
  stop when you are next to them, and say two lines of their own species about Farlamp, using your name and theirs. They leave when
  you next enter a dungeon. An abandoned run brings none.
- **Decided by:** AI (rules approved in D-056).

### D-100: Phase 7: older saves, placeholder portraits
- **Date:** 2026-11-30
- **Decision:** A save from before the story starts at act 1: companions, items, money and rank are kept, but the later dungeons are
  closed again and a job in a closed dungeon is dropped without penalty. The cast have simple code-drawn portraits until Phase 9.
  Maud's gender is not stated anywhere (the design never gives one).
- **Decided by:** AI.

### D-101: Phase 7 balance with the dungeons in story order (no numbers changed)
- **Date:** 2026-11-30
- **Finding** (`sim.html?n=60&compare=counters`, same healing kit): act 1 alone 73% (90% with Firefly Jars); the Mutterstacks with
  one / two / three companions 22% / 45% / 92%; the Carnival 0% / 13% / 67%. By act 3 the team is always full (two successes bring
  both starters). In act 2 the team usually has two unless the player also finishes an ordinary job first, so **act 2 is a spike**.
- **Status:** Open; the user decides. Option: let the third companion join after act 1, or soften the Mutterstacks.
### D-102: Phase 7 balance: gentler Mutterstacks; Phase 7 approved
- **Date:** 2026-11-30
- **Decision:** Wild HP and damage x0.35 in the Mutterstacks only (the other dungeons stay x0.4). This answers D-101.
- **Alternatives:** Keep as is; fewer enemies there; both; third companion joining after act 1 (the AI first suggested this, then
  withdrew it because it would change the user's own rule on when starters join).
- **Decided by:** User ("go with wild x0.35"), on the AI's revised recommendation.

### D-103: Phase 7 committed and pushed
- **Date:** 2026-11-30
- **Decision:** Commit `dfe31d0` pushed to the private repository; `/dist` (93 files) rebuilt and checked on its own server.

### D-104: Phase 8: XP, levels and skill points
- **Date:** 2026-11-30
- **Decision:** Level totals 30, 70, 120, 180, 250, 330, 420, 520, 630 XP (level 10). A wild monster gives 10 XP, one of the
  Forgotten 20: all to the one on the field, half to each resting companion, none to fainted ones. XP and level-ups are applied
  when the run ends (kept even on defeat; a run abandoned by reloading is lost with its XP, because it was never saved). A
  successful run (cleared with a job) gives each team member 1 skill point, 2 in the 5-floor Carnival. Older saves start at level 1.
- **Alternatives:** Level up in the middle of a run.
- **Decided by:** AI (XP numbers); the rest is DESIGN.md section 9.

### D-105: Phase 8: the 4th moves, signatures and native status moves
- **Date:** 2026-11-30
- **Decision:** A stun is one skipped turn (the same effect as sleep). Blot Out's weakening lasts 5 turns. A line signature passes
  exactly one monster. Dolmoss's stun lasts the turn it hits. Streamer Whip pulls only into a free tile. Wind Up waits until the
  next damaging move, hit or miss. Spot Shine lets you see 3 tiles in dark rooms (the Sanity cost of darkness stays; only a Firefly
  Jar removes it). Hush blocks whispers. Wild monsters still use only their three starting attacks.
- **Decided by:** AI (effects from DESIGN.md sections 3, 4 and 9.1).

### D-106: Phase 8: the Kindling Yard and team passives
- **Date:** 2026-11-30
- **Decision:** A new place in the square, with Corwen: skill trees for any companion and the six passives. A passive is claimed
  only after a confirmation (safe choice focused). Your best rank ever counts, so losing rank takes nothing away and an old save's
  current rank counts. Light Sleeper halves the Sanity of the first fear trap on a floor (the phantom still appears).
  Cartographer: once the stairs have been seen while the minimap was clear, they stay truthfully marked on that floor. Warm Bench
  makes both recoveries 1.5 times as frequent. No new currency (D9).
- **Decided by:** AI (passives and milestones from DESIGN.md section 9.2).

### D-107: Phase 8: Results screen layout
- **Date:** 2026-11-30
- **Decision:** A screenshot showed the new growth lines pushing the Results title and buttons off the screen. Each companion's news
  is now one line and long results use two columns; the screen test checks that the fullest version fits in both languages.
- **Decided by:** AI.

### D-108: Phase 8 balance as measured (no numbers changed)
- **Date:** 2026-11-30
- **Finding** (`sim.html?n=60&compare=counters&lv=..&tree=..`, same healing kit): act 1 alone 73% at level 1 and 3; act 2 with two
  companions 72% (lv 1), 85% (lv 3), 90% (lv 4, first tree nodes); act 3 with three 67% (lv 1), about 88-92% (lv 4-5), 100% (lv 6,
  first nodes); fully grown team in the Carnival 97%. The starter earns about 110 XP per Undercroft run and 250 per Carnival run, so
  the 4th move (250 XP) arrives after about 2-3 runs. Growth makes the later acts clearly easier; samples are small and noisy.
- **Status:** Open; judge by playing.
### D-109: Phase 8 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `b50c985` pushed to the private repository; `/dist` (97 files) rebuilt and checked on its own server.
- **Decided by:** User (approval).

### D-110: Phase 9: the 2.5D square and its camera
- **Date:** 2026-11-30
- **Decision:** A tilted, front-facing view (floor tiles 48 wide by 36 deep), not a diamond isometric one, so the arrow keys still
  match the screen. Everything standing is painted back to front. The camera follows the Keeper (the follow camera of D5 applied to
  the square) and stops at the edge of the scenery. Six places are small buildings drawn in code; lamp posts, rooftops, soft light,
  shadows, drifting motes and flames are code too. A ring of lantern light marks the Keeper (added after a screenshot showed the
  dark coat was hard to see). "Reduce distortion" or the system's reduced-motion setting stills the ambient animation.
- **Alternatives:** Diamond isometric floor.
- **Decided by:** AI (the brief allowed tilted or isometric).

### D-111: Phase 9: how the pixel art is made
- **Date:** 2026-11-30
- **Decision:** All characters are string arrays with palettes in `data/sprites.js` at DESIGN.md's sizes and colours: 9 monsters, the
  2 Forgotten, Maud, Odile, Bram, Isolde, Corwen, Vesper, and the Keeper from the front, back and side (left mirrors right). **Each
  has one hand-drawn picture; its 2 idle and 4 walk frames are built from it in code** (breathing, one foot lifted). Walk frames
  show for the Keeper, and briefly for the companion on the field, wild monsters and visitors when they change tile. Dialogue and
  menu portraits use the same sprites; the shape placeholders are removed. Floor items keep their category shape and colour (they
  are the colour-blind-safe cue and the design gives items no pictures); stairs, traps and tiles stay code-drawn.
- **Decided by:** AI. The user judges the look.

### D-112: Phase 9: townsfolk in the square
- **Date:** 2026-11-30
- **Decision:** Maud, Odile, Bram, Isolde and Corwen stand beside their places, are solid, and say one line each when talked to,
  changing with the act and again after the ending (new text in `data/story.js`). A place takes priority when both are in reach.
  Tests check every place can still be reached and visitors never stand on them. Vesper appears only in story scenes.
- **Alternatives:** Townsfolk as scenery without talk.
- **Decided by:** AI.
### D-113: Phase 9 approved, committed and pushed
- **Date:** 2026-11-30
- **Decision:** "go": commit `f8d5e6f` pushed to the private repository. `/dist` (98 files) runs on its own server and from a
  sub-folder, holds no absolute paths or outside addresses, and matches the tested sources.
- **Decided by:** User (approval).

### D-114: Final pass: stress test and playthrough checklist
- **Date:** 2026-11-30
- **Decision:** Added `tests/fuzz.html` (random key presses over the whole game with forced wins, defeats, recruiting, low Sanity,
  story steps and reloads; checks for script errors, a deaf keyboard, saves that stop loading, raw text keys, broken text and
  impossible values) and `PLAYTHROUGH.md` (the manual checklist). Eight seeds of 5,000 steps found no problems; five planted
  faults were each reported. With browser storage blocked the game plays, warns, and does not pretend to have saved.
- **Limits:** the automated tests run in headless Edge only and use shortcuts (for example moving the stairs next to you). Nobody
  has played the finished game by hand, listened to the sound, or watched the animation yet. Firefox, Safari and a live Netlify or
  itch.io page are untested.
- **Decided by:** AI.
### D-115: One of each species, and companions in the square
- **Date:** 2026-11-30
- **Decision:** Recruit only one monster per species ("dungeon crawler + creature collecting"). Up to 4 of your companions show at
  once, anywhere in the square, a random pick on each return; all can still be viewed where they are kept. After releasing one, its
  species can join again. The user also asked for **more monster types**.
- **Alternatives offered:** own at most 4; show them only near the Lantern House; player picks which 4, or team first; released
  species gone for good, or remove releasing.
- **Decided by:** User. Replaces D3 and the 36 limit (D-056).

### D-116: How D-115 was built
- **Date:** 2026-11-30
- **Decision:** A species may ask only if you lack it and have not accepted one this trip. Older saves with copies keep one of each
  (your first companion; else the most XP, then the one in the team); the others move to Farlamp, and their skill points go with
  them. The 4 are worked out from the seed and the number of trips, so reloading does not reshuffle them; a companion whose join
  scene has not played is hidden. Starters can be among them. **Farlamp visitors are not counted in the 4** (they are not yours
  any more), so up to 7 monsters can be in the square; their name tags say Farlamp. Companions say two new lines per species.
  The Lantern House shows "Kinds n/9" and who is out. A released starter species cannot be replaced, and the confirmation says so.
  A run suspended before this change is dropped without penalty. New monster types are **not built yet**: names go to the user first.
- **Decided by:** AI.
### D-117: Six more monsters
- **Date:** 2026-11-30
- **Decision:** Add Pipetoad (관두꺼비), Valvesnail (밸브달팽이), Quillbur (깃펜밤송이), Waxwick (봉랍방울), Tatterkite (누더기연) and
  Stubbin (표딱지), two per dungeon, 15 species in all.
- **Decided by:** User ("approve all"). Names were not searched against other games or trademarks.

### D-118: How the six were built
- **Date:** 2026-11-30
- **Decision:** Numbers, moves and signatures are in DESIGN.md 4.7 (AI), within the one Focus budget. Signatures reuse the existing
  kinds of upgrade. Each dungeon spawns its four natives with equal weight; any of them can be a job's requester. Each has a
  hand-drawn base sprite (frames built from it, as before), two plea lines, a thank-you, two plaza lines and two Farlamp lines.
  One move was renamed before release from "Belly Flop" to **Heavy Flop** because the term check flagged "belly", the reference
  series' word for hunger.
- **Decided by:** AI.

### D-119: Balance with four monsters per dungeon (no numbers changed; the user decides)
- **Date:** 2026-11-30
- **Finding** (`sim.html?n=100&compare=counters`, same healing kit), at the usual team size of each act, before -> now: act 1 (one
  companion) 73% -> **62%**; act 2 (two) 68% -> **89%**; act 3 (three) 67% -> **77%**. The two new library natives are weaker than
  the old pair on average, so the gentler x0.35 chosen in D-102 now overshoots.
- **Option measured:** Mutterstacks back to wild x0.4: one 29%, **two 78%**, three 97%. At x0.45: 16% / 44% / 88%.
- **AI recommendation:** x0.4 (the same as the other dungeons), giving 62% / 78% / 77%. **Status:** Open.
### D-120: Collection update approved; both settings kept
- **Date:** 2026-11-30
- **Decision:** "commit": keep the Mutterstacks at wild x0.35 (answers D-119: no change) and the 5% join chance. Commit and push the
  collection update (D-115 to D-118) with the final-pass files (D-113, D-114), and rebuild `/dist`.
- **Alternatives:** library x0.4 (AI recommendation for difficulty); 10% join chance.
- **Decided by:** User.

## Open questions for the user (OLD A/B questions, superseded by the pivot; current questions are DESIGN.md section 12) (blocking, so I won't guess)

These are DX mechanics or rules the brief does not specify. I will not decide them without an answer.

- **Q-1 Toolbox size:** ANSWERED in step 2 (16 slots, no stacking, unlimited Storage). See D-013.
- **Q-2 Presets:** does a preset store item types only, or exact counts or stacks? What happens on Apply if Storage lacks an item, or if the Toolbox cannot hold the preset? Does Apply first return the current Toolbox contents to Storage?
- **Q-3 Money and Shop:** is there a currency, buy and sell prices, and a fixed or seeded stock? The brief mentions losing money, so I assume yes, but need your rules.
- **Q-4 Job Board:** PARTLY ANSWERED (pick 1 of 3, reward money + 1 valuable). Still open: is a job required to enter a dungeon, and what completes it? See D-017.
- **Q-5 / Q-6 (answered by the Step 5 brief, provisionally):** one player character, one dungeon with 3 floors. Tell me if that is wrong.
- **Q-5 Party (answered, see above):** one player character, or a team? DX has partners. A team adds a lot of scope.
- **Q-6 Dungeon scope:** how many dungeons and floors, and does each have a distinct recommended kit (needed for the "tailor kits per dungeon" claim)?
- **Q-7 (partly answered in D-013: defeat loses Toolbox and wallet, bank and Storage are safe) DX details I'm unsure of:** whether items can be carried in the Toolbox between runs once the player is defeated (the brief says all carried items are lost), and what happens to Storage on defeat (I assume unaffected). Please confirm.
- **Q-8 Version selection:** does the player pick A or B on a start screen, or is it chosen randomly by seed or URL parameter (for example `?v=b`)?
