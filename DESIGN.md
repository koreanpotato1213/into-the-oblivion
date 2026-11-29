# Into The Oblivion: design proposal (Phase 0)

Status: **waiting for approval.** Nothing here is built yet.
**[PROPOSAL]** marks anything your brief did not ask for or did not settle. All numbers are starting values; they will live in
`data/balance.js` and be tuned later. Names are new coinages by the AI. I have **not** searched trademarks or other games for them.

---

## 1. The player: the Lantern Keeper (등불지기)

- **Role:** a rescuer who walks the plaza, takes jobs, packs the Satchel and leads a team of 3 monsters.
- **Look:** a small hooded figure in a long, patched travelling coat, face mostly in shadow with two calm eyes. A round brass
  lantern hangs from one hand; a leather satchel sits across the body. No stated gender; the player never speaks.
- **Palette:** outline `#14111f`, coat `#3b4a6b`, coat shade `#27324d`, lantern light `#ffc65c`, satchel `#8a5a3c`.
- **Sprite:** 24x24, idle (2 frames) and walk (4 frames, 4 directions; left mirrors right).
- **[PROPOSAL] In dungeons the Keeper is not a unit.** Only the active monster is on the grid. The lantern is shown as the
  light around it. This keeps "only 1 on the field, no partner AI" clean.

## 1a. Names: you, your companions and your team

**Naming yourself (your request).** New Game first asks for the Keeper's name.
- [PROPOSAL] 1 to 10 characters, Korean or English. Left empty, it uses "Keeper" / "지기".

**Choosing your first companion (your request).** After your name, you see the three first companions (section 3) with their looks,
roles and moves, and choose one.
- **OPEN (question Q1):** how you get from one companion to a team of three.

**Renaming at base (your request).**
- Team and roster members can be renamed **only at base**, from the roster screen. [PROPOSAL] The roster screen is in your home,
  the Lantern House.
- **Joining never opens a naming prompt.** A new member uses its species name until you choose to rename it.
- [PROPOSAL] 1 to 10 characters. Clearing the name brings back the species name. The species name stays visible on the roster card.
- [PROPOSAL] You choose your own name once; it cannot be changed later.
- Typed names are shown exactly as typed in both languages. Korean dialogue will choose the right particle (을/를, 이/가, 은/는)
  from the name's last letter, and use a neutral wording when that cannot be worked out (for example an English name).

## 1b. [PROPOSAL] Places

| Place (en / ko) | What happens there |
|---|---|
| Waylight Square / 길등 광장 | the plaza, your base |
| The Lantern House / 등불의 집 | your home: roster, team choice, renaming |
| The Keeping House / 맡김집 | storage |
| Wick and Twine / 심지와 실 | shop |
| The Plea Post / 부탁의 기둥 | job board |
| The Kindling Yard / 불씨 마당 | trainer: skills and team passives |
| The Threshold / 문턱 | dungeon gate: the Prep screen and presets |
| The Oblivion / 망각 | the world's name for what lies past the Threshold |

## 2. Shared monster rules

| Stat | Meaning |
|---|---|
| **HP** | health |
| **Power** | added to the damage of its moves |
| **Guard** | subtracted from damage taken |
| **Nerve** | percent less Sanity lost from drain and fear (10 = 10% less) |

- Sanity is 100 for every monster (from your brief).
- **[PROPOSAL] Damage:** `max(1, move power + attacker Power - target Guard)`. No random rolls, so seeds stay reproducible.
- **[PROPOSAL] Wild enemies** use the same species with multipliers: HP x0.5, final damage x0.5. A recruited monster has full stats.
- **[PROPOSAL] No element types** or type match-ups.
- Moves cost **Focus (집중)**, one point per use, tracked per monster. There is no free attack.
- **Shapes:** Front (1 tile ahead), Line N (first target up to N tiles ahead), Adjacent (the 4 tiles around), Self.
- Moves marked **Lv 4 / 6 / 8** are learned at that level (Phase 6). Before Phase 6 each monster has only its starting moves.
- Sprites: 16x16 for small monsters, 24x24 for large ones, both drawn at x3 so every pixel is the same size.

## 3. First companions (you choose one at the start of a new game; see section 1a)

### 3.1 Dolmoss / 고임돌 (the wall)
- **Look:** a walking stack of three smooth river stones on two stubby pebble feet. A scarf of moss circles the middle stone;
  two small amber lights glow in a crack of the top one. The top stone wobbles when it walks.
- **Palette:** outline `#1c1b22`, stone `#8d8a94`, moss `#6f9a4a`, glow `#ffb347`. **Sprite:** 24x24.
- **Stats:** HP 70, Power 4, Guard 3, Nerve 10.

| Move (en / ko) | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Pebble Jab / 조약돌 치기 | Front | 11 | 18 | | start |
| Tumbledown / 와르르 | Adjacent | 7 | 8 | | start |
| Brace / 버티기 | Self | - | 6 | Guard +3 for 5 turns | Lv 4 |
| Topple / 무너뜨리기 | Front | 20 | 5 | | Lv 8 |

### 3.2 Origale / 접바람 (the ranged striker)
- **Look:** a long-legged bird made of creased cream paper. Flat triangular wings, a sharp folded beak dipped in blue ink,
  one round ink-dot eye and a tail of three paper strips.
- **Palette:** outline `#24202e`, paper `#efe6d0`, crease shade `#c4b697`, ink `#3d6fb6`. **Sprite:** 24x24.
- **Stats:** HP 52, Power 5, Guard 1, Nerve 5.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Paper Dart / 종이 화살 | Line 4 | 9 | 15 | | start |
| Crease Cut / 접선 베기 | Front | 13 | 12 | | start |
| Scrap Flurry / 종이 눈보라 | Adjacent | 7 | 8 | | Lv 4 |
| Long Fold / 긴 활공 | Line 6 | 16 | 4 | | Lv 8 |

### 3.3 Patchmere / 조각이불 (the calm one)
- **Look:** a round, low, sleepy animal whose back is a domed patchwork quilt in mismatched squares with visible stitches.
  A soft snout, half-closed eyes, four tiny feet and one loose thread for a tail.
- **Palette:** outline `#2a1f2d`, quilt rose `#d97b8f`, quilt teal `#5fa8a0`, belly cream `#f3dcc0`. **Sprite:** 24x24.
- **Stats:** HP 62, Power 3, Guard 2, Nerve 25.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Patch Bump / 천 박치기 | Front | 10 | 16 | | start |
| Lullaby Hum / 자장가 | Self | - | 4 | Sanity +15 to itself, +8 to benched | start |
| Warm Stitch / 따뜻한 바느질 | Self | - | 4 | heals 20 HP | Lv 4 |
| Blanket Roll / 이불 구르기 | Adjacent | 8 | 4 | enemies hit sleep 2 turns | Lv 8 |

## 4. Dungeon natives (2 per dungeon; these are the enemies you can recruit)

### 4.1 Murkglim / 물밑반디 (Blackwater Undercroft)
- **Look:** a pale, eyeless cave newt with a broad flat head, frilled gills and a row of softly glowing spots down its back.
- **Palette:** outline `#101a24`, skin `#b9c9c4`, gills `#c97f8e`, spots `#7df2d0`. **Sprite:** 16x16.
- **Stats:** HP 50, Power 3, Guard 2, Nerve 20.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Frill Swat / 아가미 후려치기 | Front | 10 | 15 | | start |
| Spot Shine / 빛점 | Self | - | 4 | larger sight in dark rooms for 15 turns | start |
| Cold Slide / 차가운 미끄럼 | Line 3 | 9 | 8 | | Lv 6 |

### 4.2 Sobwing / 눈물나방 (Blackwater Undercroft)
- **Look:** a moth whose wings are two clear, heavy water drops. Fuzzy blue-grey body, feathery antennae, large dark eyes.
- **Palette:** outline `#12202e`, body `#6d7f99`, wing water `#8fd3ff`, highlight `#e8fbff`. **Sprite:** 16x16.
- **Stats:** HP 42, Power 4, Guard 0, Nerve 10.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Wet Flutter / 젖은 날갯짓 | Adjacent | 6 | 10 | | start |
| Droplet Shot / 물방울 쏘기 | Line 4 | 8 | 12 | | start |
| Rinse / 헹구기 | Self | - | 3 | Sanity +20 to itself | Lv 6 |

### 4.3 Folioworm / 갈피벌레 (Mutterstacks)
- **Look:** a thick bookworm whose segments are stacks of curled yellow pages bound with red thread. Two round dark rings on its
  face look like spectacles; a ribbon bookmark trails behind.
- **Palette:** outline `#2b1d14`, page `#e5cf9a`, binding `#a4432f`, ring `#4a3b2a`. **Sprite:** 24x24.
- **Stats:** HP 60, Power 3, Guard 3, Nerve 15.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Page Lash / 책장 채찍 | Line 2 | 10 | 14 | | start |
| Hush / 정숙 | Self | - | 3 | ignores whispers for 10 turns | start |
| Binding Coil / 제본 감기 | Front | 8 | 6 | target stunned 2 turns | Lv 6 |

### 4.4 Smearling / 먹얼룩 (Mutterstacks)
- **Look:** a living ink blot with a wobbly round body, stubby drip arms, two white eyes and a tiny folded-paper crown.
- **Palette:** outline `#0c0a14`, ink `#2e2750`, sheen `#6a5acd`, paper crown `#f2ead8`. **Sprite:** 16x16.
- **Stats:** HP 48, Power 5, Guard 1, Nerve 5.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Ink Spit / 먹물 뱉기 | Line 3 | 9 | 12 | | start |
| Smudge / 번지기 | Front | 12 | 12 | | start |
| Blot Out / 덮어칠하기 | Adjacent | 7 | 6 | enemies hit: Power -2 for 5 turns | Lv 6 |

### 4.5 Clatterkey / 태엽북 (Gloaming Carnival)
- **Look:** a wind-up tin beetle with a toy drum for a shell, a key turning on its back, two drumstick forelegs and painted
  cheeks. Chipped red and gold paint.
- **Palette:** outline `#1d1418`, tin `#a8b0b8`, drum red `#c7463c`, gold trim `#e6b84f`. **Sprite:** 24x24.
- **Stats:** HP 66, Power 4, Guard 4, Nerve 20.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Drum Rap / 북채 치기 | Front | 11 | 15 | | start |
| Marching Beat / 행진 박자 | Adjacent | 7 | 8 | | start |
| Wind Up / 태엽 감기 | Self | - | 4 | next damaging move does double | Lv 6 |

### 4.6 Fraycoil / 올풀림 (Gloaming Carnival)
- **Look:** a snake made of faded carousel ribbon in candy stripes. Two mismatched button eyes and a zigzag fabric mouth; its tail
  ends in a small brass bead.
- **Palette:** outline `#211522`, stripe plum `#8e4a7e`, stripe cream `#f0d9b5`, brass `#d4a24c`. **Sprite:** 16x16.
- **Stats:** HP 54, Power 6, Guard 1, Nerve 10.

| Move | Shape | Power | Focus | Effect | Learned |
|---|---|---|---|---|---|
| Fabric Snap / 천 물기 | Front | 14 | 12 | | start |
| Streamer Whip / 장식끈 휘두르기 | Line 3 | 10 | 10 | | start |
| Tangle / 휘감기 | Front | 6 | 6 | target stunned 2 turns | Lv 6 |

## 5. [PROPOSAL] The Forgotten / 잊힌 것들 (2 extra enemies, never recruitable)

"Horror enemies" need something that is clearly not a recruit, so I propose two of **the Forgotten**, outside your 9 monsters.
Unsettling, never graphic.

| Forgotten (en / ko) | Look | Wild HP / damage | Sanity |
|---|---|---|---|
| The Smiling Steward / 웃는 안내원 | a too-tall thin figure in a faded uniform, a painted smiling mask that never faces quite the right way. Palette `#0b0a10`, `#3a3346`, `#e9e2d0`, `#b3374a`. 24x24 | 40 / 6 | -10 first time seen, -6 per hit |
| The Unstrung / 끊어진 인형 | a marionette with cut strings that drags itself in jerks, head tilted, button mouth. Palette `#150f12`, `#c9b59a`, `#6b4a56`, `#d8d2c4`. 16x16 | 28 / 4 | -8 first time seen, -4 per hit |

## 6. The three dungeons

### 6.1 Fear event library (data-driven)
| Event | What it does | Starting numbers | Counter item |
|---|---|---|---|
| `dark_rooms` | some rooms are dark: sight shrinks, extra Sanity loss while inside | half of rooms; sight radius 1; -1 Sanity per 2 turns | Firefly Jar |
| `whispers` | a random message and a soft sound drain Sanity | every 15-30 turns; -6 Sanity | Wax Stopples |
| `horror_enemies` | the Forgotten appear; Sanity lost on first sight and on hit | 1-3 per floor | Steadfast Pin |
| `fear_traps` | hidden trap: big Sanity loss plus one phantom | 1-4 per floor; -20 Sanity | none (Hearth Brew afterwards) |

Each dungeon lists its events and numbers in data, so new dungeons can mix them freely.

### 6.2 Overview
| | **Blackwater Undercroft / 검은물 지하묘** | **The Mutterstacks / 웅얼 서고** | **Gloaming Carnival / 땅거미 유원지** |
|---|---|---|---|
| Floors | 3 | 4 | 5 |
| Mood | drowned, black water, one drip at a time | an endless library where someone is always reading aloud | a closed fair whose lights still turn on |
| Tileset | wet brick, grates, shallow-water tiles, pipes | plank floors, tall shelf walls, loose pages, reading lamps | cracked paving, striped tent walls, bunting, broken stalls |
| Palette | `#0a1418` `#163038` `#2f6b6a` `#7df2d0` | `#1a120c` `#3d2a1c` `#8a6a3f` `#e5cf9a` | `#120b14` `#3b1f35` `#a33b52` `#e6b84f` |
| Music cue (WebAudio) | slow low drone with sparse high drip notes | a quiet two-note pulse with breathy noise swells | a detuned, too-slow music-box waltz |
| Natives | Murkglim, Sobwing | Folioworm, Smearling | Clatterkey, Fraycoil, plus the Forgotten |
| Fear events | **dark_rooms** (signature), a few fear_traps | **whispers** (signature) | **horror_enemies** (signature), fear_traps |
| Traps | slick tile (slide 2), fear trap | paper snare (hold 2 turns), ink puddle (-5 Focus on one move) | jack-in-the-box (fear trap), snap rope (8 damage) |
| Item pool leans to | Firefly Jar, Mending Paste, Sling Pebble | Keen Drop, Keen Flask, Wax Stopples | Mending Paste, Ember Knot, Steadfast Pin, Flashpowder Twist |

### 6.3 Why each needs a different preset
| Dungeon | The pressure | A good preset | Taking the wrong one |
|---|---|---|---|
| Undercroft | you cannot see, and the dark eats Sanity | 3 Firefly Jar, 2 Mending Paste, 2 Hearth Brew, Home Thread | Stopples and Pins do nothing here |
| Mutterstacks | the longest quiet pressure: whispers, 4 floors, Focus runs low | 3 Wax Stopples, 2 Keen Drop, 1 Keen Flask, 2 Hearth Brew, 1 Mending Paste | whispers grind Sanity into hallucinations |
| Carnival | the Forgotten hit nerves and HP for 5 floors | 3 Steadfast Pin, 3 Mending Paste, 2 Ember Knot, 2 Flashpowder Twist, 1 Keepsake Locket, Home Thread | Sanity and HP both collapse |

Counter items block **only** their own event, so one "bring everything" preset cannot fit in 16 slots. This will be checked
with the balance simulation.

## 7. [PROPOSAL] Items (replaces the old list; every name is new)
Hunger is gone, so food is removed. All prices are placeholders.

| Item (en / ko) | Category | Effect | Buy / sell |
|---|---|---|---|
| Mending Paste / 아묾 고약 | Healing | +30 HP | 40 / 20 |
| Keen Drop / 또렷물 한 방울 | Focus | +10 Focus to one move | 150 / 75 |
| Keen Flask / 또렷물 한 병 | Focus | all Focus of the active monster | 400 / 200 |
| Ember Knot / 불씨 매듭 | Revive | saves one team member once, at 50% HP | 300 / 150 |
| **Hearth Brew / 화롯가 차** | Sanity | +25 Sanity | 60 / 30 |
| **Keepsake Locket / 추억 목걸이** | Sanity | +60 Sanity | 220 / 110 |
| **Firefly Jar / 반딧불 병** | Ward | 30 turns: dark rooms give full sight and no extra loss | 70 / 35 |
| **Wax Stopples / 밀랍 귀막이** | Ward | 40 turns: whispers have no effect | 70 / 35 |
| **Steadfast Pin / 담력 핀** | Ward | this floor: Sanity loss from the Forgotten halved | 90 / 45 |
| Home Thread / 귀갓실 | Tactical | leave the dungeon, keep the Satchel | 250 / 125 |
| Flashpowder Twist / 번쩍 화약 봉지 | Tactical | 30 damage to the front tile | 100 / 50 |
| Nodding Powder / 꾸벅 가루 | Tactical | enemies in the room sleep 5 turns | 150 / 75 |
| Sling Pebble / 팔매돌 | Tactical | throw: 10 damage, range 5 | 20 / 10 |
| Faded Crownpiece / 빛바랜 옛 금화 | Valuables | sell only | - / 300 |
| Starglass Shard / 별유리 조각 | Valuables | sell only | - / 800 |

The shared 16-slot **Satchel** (배낭) is what you carry in. The category colours and shapes stay; Sanity and Ward get their own.

## 8. Sanity [starting numbers]
- Active monster: -1 every **4** turns, reduced by Nerve. **[PROPOSAL]** Benched monsters do not drain.
- Teammate faints: -25 to the others. Fear events: see 6.1.
- **[PROPOSAL] Bench recovery:** +1 HP every 4 turns and +1 Sanity every 5 turns.
- **[PROPOSAL]** The whole team is fully restored on returning to the plaza.

| Sanity at or below | Hallucination added (they stack) |
|---|---|
| 70 | **Fake items:** some floor items vanish or become a trap when picked up |
| 55 | **Fake enemies:** phantoms that pop when hit; the turn and Focus are lost |
| 40 | **Minimap warp:** parts of the minimap distort; the stairs can appear in the wrong place |
| 25 | **UI fog:** edges darken, numbers flicker or show wrong values, move names glitch |
| 0 | the monster loses 2 HP every turn |

Thresholds follow the **active** monster, so swapping to a calmer one is a real tool. Hallucinations come from the seeded RNG.

## 9. Growth (Phase 6)
- **[PROPOSAL] Levels** 1-10. Defeating an enemy gives XP: full to the active monster, half to the benched. XP is kept even on
  failure. Each level: +4 HP; +1 Power at levels 3, 6, 9; +1 Guard at levels 5, 10.
- **[PROPOSAL] Skill points (SP):** after a successful run, each of the 3 team members gets 1 SP (2 for the 5-floor dungeon).

### 9.1 Skill trees (per monster; 3 branches of 3 nodes; costs 1, 1, 2 SP; unlock in order)
| Tier (cost) | Move branch | Stats branch | Sanity branch |
|---|---|---|---|
| 1 (1) | first move: +2 power | +8 HP | Nerve +10 |
| 2 (1) | second move: +3 max Focus | +1 Power | all hallucination thresholds 5 lower for this monster |
| 3 (2) | **signature** (below) | +1 Guard | HP loss at 0 Sanity halved |

| Monster | Move-branch signature |
|---|---|
| Dolmoss | Tumbledown also stuns for 1 turn |
| Origale | Paper Dart passes through the first target |
| Patchmere | Lullaby Hum gives benched monsters the full +15 |
| Murkglim | Spot Shine lasts 30 turns |
| Sobwing | Droplet Shot reaches Line 6 |
| Folioworm | Hush also covers the next monster swapped in |
| Smearling | Smudge: +4 power against sleeping or stunned enemies |
| Clatterkey | Wind Up costs no turn |
| Fraycoil | Streamer Whip pulls the target 1 tile closer |

### 9.2 Team passives (bought at the Trainer; once bought, always active)
**[PROPOSAL] Currency: Team Points (TP)**, earned per successful job: Undercroft 1, Mutterstacks 2, Carnival 3.

| Passive (en / ko) | Effect | TP |
|---|---|---|
| Steady Lantern / 흔들림 없는 등불 | passive Sanity drain every 5 turns instead of 4 | 3 |
| Warm Bench / 따뜻한 대기석 | benched recovery 50% faster | 3 |
| Shared Courage / 함께하는 용기 | Sanity loss when a teammate faints is halved | 2 |
| Cartographer / 지도 제작자 | the true stairs are marked once the minimap has shown their room clearly | 4 |
| Kind Words / 다정한 말 | the join chance of a defeated enemy +5 points | 3 |
| Light Sleeper / 얕은 잠 | the first fear trap of each floor has half effect | 3 |

Kind Words never changes the 15% rescue chance.

## 10. [PROPOSAL] Jobs, rank, recruitment and failure
- **Job types:** *Rescue* (find the stranded requester, then take the stairs on the last floor) and *Retrieval* (find an item).
  The board offers 3 jobs and refills after each run.
- **Rank points:** +10 for a success, -5 for a failure (never below 0). The Mutterstacks unlock at 20, the Carnival at 50.
- **Defeated enemy asks to join:** 5% (`recruitChanceDefeat`). You accept or decline. A new member keeps its species name; there is no naming prompt. It joins when the run ends without a failure.
- **Rescue:** `recruitChanceRescue: 0.15`, exactly as in your brief. The rescue requester is one of that dungeon's two natives.
- **Failure scene (tone sample for approval):**
  - EN: "The lantern gutters. You call their name. Something answers in their voice, from much too far down."
  - KO: "등불이 흔들린다. 그 이름을 불러 본다. 아주 깊은 곳에서, 그 아이의 목소리를 한 무언가가 대답한다."

## 11. [PROPOSAL] Pixel art and camera
- The 960x640 stage stays. A tile is 16 art pixels drawn at x3 (48 px), so about 20x13 tiles are visible.
- The dungeon camera follows the active monster, and a **minimap** appears (needed for "minimap warp"; today the whole floor
  fits on one screen and there is no minimap).

---

## 12. Decisions

**Settled by you:** new repository for the game; no names from the reference series' lore (items, dungeons, places, monsters);
you name yourself and choose your first companion; renaming only at base, with no prompt when a monster joins.

### 12.1 Needed before Phase 1
| # | Question | Recommended |
|---|---|---|
| Q1 | You choose ONE first companion. Where do team members 2 and 3 come from? (a) start alone and fill the team only by recruiting; (b) the other two join through short story moments after your 1st and 2nd successful jobs; (c) all three join at once and your choice only decides who leads. | (b): the choice matters and tag-team starts early. The story joins never use the 15% rescue roll. |
| Q2 | Which version do we build on: your local folder, or the repository version with the 2D art pass (`ui/art.js`)? | Local folder. It is the tested one, and Phase 7 replaces the art. |
| Q3 | Do you approve the names in this file? | List any to change. |
| Q4 | The project folder, zip and scripts are still called `RTDX_AI_Portfolio`. Rename them for the new game? | Yes: `Into_The_Oblivion` and `into-the-oblivion.zip`, done in Phase 1. |
| Q5 | New repository: name, visibility and who creates it. | `into-the-oblivion`, private until you are ready to publish. You create it; I never publish without being asked. |
| Q6 | Version history: use Git on your PC from Phase 1, with a commit after each approved phase? | Yes. Git is installed (2.56.1). It lets us undo a phase. |
| Q7 | Where do your new features go in your phase list? Starter choice needs monsters, which arrive in Phase 2. | Phase 1: enter your name in New Game. Phase 2: choose your first companion, plus a simple Lantern House roster screen for renaming. Phase 7 gives the Lantern House its place in the 2.5D plaza (one location more than your NPC list). |

### 12.2 Defaults (a "go" accepts them; change any by its number)
| # | Question | Recommended |
|---|---|---|
| D1 | Is the Keeper a unit in dungeons? | No |
| D3 | Two of one species? A rescued requester whose species you own? An unchosen first companion? | One per species. If owned, no join roll and the normal reward. Unchosen first companions follow Q1. |
| D4 | Reloading mid-run would undo a bad run, because the save is written only in the plaza. | Also mark "run in progress" on entry; loading it counts as a failed run. |
| D5 | Following camera plus minimap? | Yes |
| D8 | The two Forgotten, beyond the 9 monsters? | Yes |
| D9 | Currencies besides money: skill points, Team Points, rank points? | Yes |
| D10 | How far may the interface lie? | Wrong values flicker, then show the truth; spend and confirm screens are always true; a Settings toggle reduces distortion. |
| D11 | When does the Ember Knot trigger? | Before a faint: the monster stays in; no free swap, no team Sanity loss. |
| D12 | Carry anything over from the old save? | No |

(D2, D6 and D7 are replaced by your answers: you choose a companion, "PP" is now Focus, the old bag is the Satchel, and all items are new.)

## 13. What is reused and what goes
- **Reused:** seeded RNG, scene manager, input, i18n, audio, inventory rules, preset logic, dungeon generator, turn engine, tests (adapted).
- **Removed in Phase 1:** the A/B switch, the no-preset flow, telemetry, CSV and data screen, seed display, tester ID, playtest mode,
  the results rating.
- **Replaced later:** hunger (Phase 3), the single dungeon (Phase 4), shape art (Phase 7).