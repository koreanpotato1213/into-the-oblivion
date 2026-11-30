# Into The Oblivion: design document (Phase 0)

Status: **APPROVED as a whole by the user on 2026-11-30** ("go"). Nothing here is built yet.

> The approval covers everything below, including items that carry a "PROPOSED" label: those labels now only record that the idea
> started as an AI proposal. All numbers remain tunable. Anything NOT in this document still needs the user's approval.

**Decided directly by the user** (beyond the general approval above):

**Approved by the user:** the concept and phases (`CLAUDE.md`); all English names of starters, monsters, the Forgotten, dungeons,
places and items; the starters' Korean names (고임돌, 접바람, 조각이불); the terms Focus (집중력) and Satchel (봇짐); choosing 1 of 3
starters, with the other two joining after the 1st and 2nd successful jobs; naming yourself; renaming only at base with no prompt on
joining; the Forgotten cannot be recruited; floors 3 / 4 / 5; the 15% rescue join chance; five move range categories with power and
max Focus inversely proportional; no monster types in this build.

**Also approved in the Phase 0 review (2026-11-30):** every choice in section 12, and every Korean name in section 14 (including
Farlamp / 먼등 마을).

All numbers are starting values that will live in `data/balance.js`. Names have **not** been searched against other games or trademarks.

---

## 0. World and story (PROPOSED)

### 0.1 World
**Waylight Square** is a small town of lamps built at the edge of **the Oblivion**, the place where forgotten things sink. When
nobody remembers a place any more, it slides under the town and keeps existing there, half real. Townsfolk and the small creatures
who live alongside them sometimes go down after what they lost. **Lantern Keepers** are the people who bring them back.

### 0.2 Why it works the way it does
| Mechanic | Reason in the world |
|---|---|
| Dungeons change on every entry | A forgotten place has no true shape. It is rebuilt from broken recollection each time someone looks. |
| Sanity erodes inside | The Oblivion takes memories from whoever walks in. Sanity is how firmly you still remember yourself; at 0 you begin to be forgotten (HP drains). |
| The team fights one at a time (tag team) | A lantern has one flame. Only the companion standing in its light is solid enough to act. The others rest inside the lantern's glow, where they slowly recover. Passing the light takes a moment (1 turn). If one faints, the light passes on by itself; if all faint, it goes out. |
| Failure loses the Satchel and money | What is dropped down there is forgotten, and so it is gone. |
| Fear items | Fireflies hold light, stopples shut out voices, a pin is a promise to be brave. |
| Names matter | A name is an anchor. Naming yourself and your companions is how you keep them. |

### 0.3 Who the requesters are
Requesters are creatures of the town who ask at the Plea Post. In a **rescue** job, one of their own has wandered into a dungeon
(always one of that dungeon's two native species). In a **retrieval** job, they ask for a keepsake before it is forgotten for good.
**Wild monsters** inside are those who stayed long enough to lose their way; beating one can jolt its memory, which is why it may
ask to join you.

### 0.4 What the Forgotten are
Those who stayed until nobody, not even they, remembered who they had been. They have no name left to call, so **they cannot be
recruited**. They imitate what they half remember: an usher who still smiles, a doll still waiting to be played with. Unsettling,
never graphic.

### 0.4b Leaving the lantern (approved)
A member you release is **not sent back into a dungeon**. It leaves to make a life in another town, **Farlamp / 먼등 마을**, whose
lamp can be seen far off across the dark. Now and then it comes back to **visit Waylight Square**, wanders around, and you can talk
with it. It remembers your name and the name you gave it.

### 0.5 Main conflict
The Oblivion is rising. Townsfolk forget street names, then faces, and the lamps of Waylight Square go dark one by one. Someone is
helping it: a former Lantern Keeper who believes that being forgotten is a mercy.

### 0.6 Cast
| Character (en / ko) | Where | Role |
|---|---|---|
| **You**, the Lantern Keeper / 등불지기 | everywhere | the new keeper; named by the player; silent in dialogue |
| Maud / 모드 | the Threshold | the gate warden and your mentor; once Vesper's friend |
| Odile / 오딜 | the Keeping House | storage; writes down everything so it is not lost |
| Bram / 브램 | Wick and Twine | shopkeeper; cheerful, forgets his own prices |
| Isolde / 이졸데 | the Plea Post | reads the requests aloud so the askers are remembered |
| Corwen / 코웬 | the Kindling Yard | trainer; gruff, patient |
| **Vesper / 베스퍼** (antagonist) | the dungeons | the former keeper who lost every companion in the Carnival, put out their own lantern and now wants the whole town to forget its grief by forgetting everything |

All townsfolk NPCs are human (PROPOSED). The Lantern House is your home and has no resident NPC.

### 0.7 Opening (plays after New Game, **before** name entry)
Night in the square. A lamp dies. Maud presses an unlit lantern into your hands: someone has to go down, and the last keeper will
not. The lantern needs to know who holds it: **"What should I call you?"** → name entry → the lantern lights, and three
companions wake in its glow → **starter choice**. (Name entry arrives in Phase 1 and the choice in Phase 2; the story scenes in Phase 7.)

### 0.8 Three acts
| Act | Dungeon | What happens | Ends with |
|---|---|---|---|
| 1. The Lamps Go Out | Blackwater Undercroft | The town's old lamp-oil waterworks has been forgotten, so the lamps are starving. You learn to carry light into the dark. The two companions you did not choose find their way back to your lantern. | Story job on the last floor: reopen the oil sluice. Beside it lies a shard of a broken lantern marked with a V. |
| 2. What Was Read Aloud | The Mutterstacks | The town's records stay real only while they are read aloud. The whispers are pages losing their readers. Someone has been tearing out names. | Story job: recover the torn pages. They hold the names of the companions Vesper lost, and Vesper's own entry, struck through. |
| 3. The Last Festival | Gloaming Carnival | The last festival the town forgot still turns its lights on. The Smiling Steward keeps it open for Vesper, who is waiting at its heart. | Story job on the last floor: reach Vesper with the pages. |

### 0.9 Ending
There is **no boss battle** (PROPOSED; a boss would be a new feature). At the heart of the Carnival you read aloud the names of
Vesper's lost companions. Vesper hears them, remembers why it hurt and why it mattered, and relights their lantern with yours. The
Forgotten fall still. The lamps of Waylight Square come back one at a time. The Oblivion draws back but does not vanish: people will
always forget things, so the Plea Post keeps filling, and regular jobs continue after the story.

### 0.10 Story jobs
One story job per act unlocks the next dungeon. Before Phase 7 all three dungeons are open (PROPOSED). Regular rescue and retrieval
jobs run alongside. A failed story job **stays available** (approved). You still lose the Satchel items, carried money and rank points, and instead of the
requester being taken for good, a story failure plays its own short, unsettling scene that lets the story continue. Escaping with a
Home Thread is not a failure: the story job stays, with no reward.

---

## 1. The player: the Lantern Keeper (등불지기)

- **Role:** a rescuer who walks the plaza, takes jobs, packs the Satchel and leads a team of 3 monsters.
- **Look:** a small hooded figure in a long, patched travelling coat, face mostly in shadow with two calm eyes. A round brass
  lantern hangs from one hand; a leather satchel sits across the body. No stated gender; the player never speaks.
- **Palette:** outline `#14111f`, coat `#3b4a6b`, coat shade `#27324d`, lantern light `#ffc65c`, satchel `#8a5a3c`.
- **Sprite:** 24x24, idle (2 frames) and walk (4 frames, 4 directions; left mirrors right).
- **In dungeons the Keeper is not a unit (approved, D1).** Only the active monster is on the grid. The lantern is shown as the
  light around it. This keeps "only 1 on the field, no partner AI" clean.

## 1a. Names: you, your companions and your team

**Naming yourself (your request).** New Game first asks for the Keeper's name.
- [PROPOSAL] 1 to 10 characters, Korean or English. Left empty, it uses "Keeper" / "지기".

**Choosing your starter (approved).** After the name, the lantern lights and the three companions of section 3 wake. The choice screen
shows one card for each: sprite, name, a short description and its moves. Left/right to look, Enter to choose, then a confirmation.

| Starter | Card line (en) | Card line (ko) |
|---|---|---|
| Dolmoss | "Steady as a wall. It will stand in front of anything." | "벽처럼 듬직해요. 무엇 앞이든 버티고 서요." |
| Origale | "Quick and light. It strikes before the dark gets close." | "가볍고 재빨라요. 어둠이 닿기 전에 먼저 쳐요." |
| Patchmere | "Warm and drowsy. It keeps your mind calm." | "따뜻하고 나른해요. 마음을 차분하게 지켜 줘요." |

**How the others join (approved: after the 1st and 2nd successful jobs, story or regular).** When you come back to the square, a short
scene plays: a companion you did not choose pads out of the lamplight and settles into your lantern. No rename prompt. The order
among the two follows the list above (PROPOSED). Failed or escaped runs do not count. Until then your team is one or two strong, so
the first job must be fair for a single monster; the balance simulation will check each starter alone.
**Renaming at base (your request).**
- Team and roster members can be renamed **only at base**, from the roster screen. [PROPOSAL] The roster screen is in your home,
  the Lantern House.
- **Joining never opens a naming prompt.** A new member uses its species name until you choose to rename it.
- [PROPOSAL] 1 to 10 characters. Clearing the name brings back the species name. The species name stays visible on the roster card.
- [PROPOSAL] You choose your own name once; it cannot be changed later.
- Typed names are shown exactly as typed in both languages. Korean dialogue will choose the right particle (을/를, 이/가, 은/는)
  from the name's last letter, and use a neutral wording when that cannot be worked out (for example an English name).

**Collection, one of each species (changed by the user after Phase 9; replaces duplicates and the roster limit, D-115).**
- The game is a **dungeon crawler and creature collector**. You keep **at most one monster of each species**.
- A wild monster asks to join, or a rescued requester may stay, only if you do not have its species (and have not already said
  yes to one on this trip). Otherwise a rescue pays the normal reward.
- **In the square:** up to **4 of your companions** walk around Waylight Square, a random pick that changes after each trip. All of
  them can be seen in the Lantern House, which counts the species you have collected.
- **Releasing** is done at the Lantern House, always with a confirmation. Your chosen starter cannot be released. After releasing a
  dungeon species, another of that kind can join later. Starter species do not live in dungeons, so a released one is not replaced.
**Visitors (approved; built in Phase 7).**
- Each time you return from a dungeon there are **three separate 20% rolls**; each success brings a different released member
  (at most 3 at once). All visitors leave when you next enter a dungeon. Chance and limit are in `balance.js`.
- They **roam anywhere in Waylight Square**. PROPOSED: they never stand where they would block a service spot or the way to it.
- A visitor **cannot rejoin** the roster.
- Each species has **its own lines** about life in Farlamp, in Korean and English, using your name and the name you gave it.
- The game remembers the **36 most recently released** members; older ones stop visiting.

## 1b. Places (English names approved; roles PROPOSED)

| Place (en / ko) | What happens there |
|---|---|
| Waylight Square / 길등 광장 | the plaza; released members visit here |
| The Lantern House / 등불의 집 | **your base**: roster, team choice, renaming, releasing |
| The Keeping House / 맡김집 | storage |
| Wick and Twine / 심지와 실 | shop |
| The Plea Post / 부탁의 기둥 | job board |
| The Kindling Yard / 불씨 마당 | trainer: skills and team passives |
| The Threshold / 문턱 | dungeon gate: the Prep screen and presets |
| The Oblivion / 망각 | the world's name for what lies past the Threshold |
| Farlamp / 먼등 마을 | the other town, where released members live (never visited by the player) |

## 2. Shared monster and move rules

| Stat | Meaning |
|---|---|
| **HP** | health |
| **Power** | added to the damage of its moves |
| **Guard** | subtracted from damage taken |
| **Nerve** | percent less Sanity lost from drain and fear (10 = 10% less) |

- Sanity is 100 for every monster.
- Every attacking move belongs to one of **five range categories** (approved). **Status** covers moves that do no damage.
- Each use costs 1 **Focus** (집중력), tracked per move and per monster. There is no free attack.
- Each monster has up to 4 moves: **3 from the start and a 4th learned at Lv 6** (levels arrive in Phase 8).

### 2.1 The categories
| Icon | Category (en / ko) | Hits | Notes |
|---|---|---|---|
| ● | Single / 단일 | the enemy on the facing tile, once | |
| ⠿ | Multi-hit / 연타 | the facing enemy 2-5 times, random | count from the seeded RNG, each equally likely; stops if the enemy falls |
| ✳ | Surround / 주변 | every enemy on the 8 tiles around | includes diagonals |
| ➤ | Line / 직선 | up to 4 tiles ahead, the first enemy only | walls stop it |
| ▣ | Room / 방 전체 | every enemy in the current room | in a corridor: radius 2 |
| ◇ | Status / 보조 | no damage | self or team effects |

### 2.2 Balance rule: power x max Focus is about constant
- **`focusBudget` = 144** (one constant in `balance.js`; moves may differ by about 3% because of whole numbers).
- Strong moves get little Focus: Power 24 has 6, 18 has 8, 16 has 9, 12 has 12, 9 has 16, 8 has 18.
- For Multi-hit, the Power used in the rule is **power per hit x 3.5** (the average number of hits).
- Status moves have hand-set Focus. Skill-tree upgrades (Phase 8) go above the budget on purpose.
- **Approved (N1):** keep one budget. Known risk: Surround and Room deal more total damage when several enemies are close. In
  Phase 3, simulate how often that happens and report numbers; **do not change the rule without the user's approval.**

### 2.3 Damage
- **Single, Surround, Line, Room:** `max(1, move power + attacker Power - target Guard)`, no random roll.
- **Multi-hit, per hit:** `max(1, power per hit + floor((attacker Power - target Guard) / 3))`. Without this, Power would be added
  2 to 5 times and Multi-hit would beat everything (**approved, N2**). Division rounds down.
- **Wild monsters** use the same species with HP x0.4 and final damage x0.4 (tuned from x0.5 in the Phase 3 review, with 3-6 enemies per floor; DECISIONS D-079). The Mutterstacks uses x0.35 (D-102). A recruited monster has full stats.

### 2.3b How wild monsters fight (approved: N3, N3-1, N3-2; built in Phase 3)
- They use **their species' own attack moves**, with the same category shapes as yours.
- **Focus is limited** for each move. When every attack move is empty, a wild monster can only follow you.
- **No advance warning:** attacks happen immediately.
- **A wild monster attacks only when you are within that move's range on the actual map:** Single and Multi-hit need you next to
  it (up, down, left or right); Surround, any of the 8 tiles around it; Line, straight ahead in one of the four directions within
  4 tiles with no wall or other monster in the way; Room, the same room, or within 2 tiles when it is in a corridor.
- If no move can reach you, it moves closer. How far away it notices you is a separate number in `balance.js`.
- PROPOSED: only starting attack moves (no Status or Lv 6 moves); it turns to face you as part of the attack; among moves that
  can hit and have Focus, it picks the highest average damage; wild attacks never hit other wild monsters; a recruit joins with full Focus.
- **The Forgotten** have no move list and keep their own next-to-you attack and fear effects (section 5).

### 2.4 Data model, ready for types later (types are NOT in this build)
Each species and each move has a `types` field that stays **empty** for now. No type chart, no type text and no type damage.

## 3. Starters (you choose one; see section 1a)

### 3.1 Dolmoss / 고임돌 (the wall)
- **Look:** a walking stack of three smooth river stones on two stubby pebble feet. A scarf of moss circles the middle stone;
  two small amber lights glow in a crack of the top one. The top stone wobbles when it walks.
- **Palette:** outline `#1c1b22`, stone `#8d8a94`, moss `#6f9a4a`, glow `#ffb347`. **Sprite:** 24x24.
- **Stats:** HP 70, Power 4, Guard 3, Nerve 10.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Pebble Jab / 조약돌 치기 | Single | 9 | 16 | | start |
| 2 | Tumbledown / 와르르 | Surround | 12 | 12 | | start |
| 3 | Brace / 버티기 | Status | - | 6 | Guard +3 for 5 turns | start |
| 4 | Topple / 무너뜨리기 | Single | 24 | 6 | | Lv 6 |

### 3.2 Origale / 접바람 (the ranged striker)
- **Look:** a long-legged bird made of creased cream paper. Flat triangular wings, a sharp folded beak dipped in blue ink,
  one round ink-dot eye and a tail of three paper strips.
- **Palette:** outline `#24202e`, paper `#efe6d0`, crease shade `#c4b697`, ink `#3d6fb6`. **Sprite:** 24x24.
- **Stats:** HP 52, Power 5, Guard 1, Nerve 5.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Paper Dart / 종이 화살 | Line | 9 | 16 | | start |
| 2 | Crease Peck / 접선 쪼기 | Multi-hit | 4 per hit | 10 | 2-5 hits | start |
| 3 | Sharpen Folds / 주름 세우기 | Status | - | 6 | Power +3 for 5 turns | start |
| 4 | Scrap Flurry / 종이 눈보라 | Surround | 8 | 18 | | Lv 6 |

### 3.3 Patchmere / 조각이불 (the calm one)
- **Look:** a round, low, sleepy animal whose back is a domed patchwork quilt in mismatched squares with visible stitches.
  A soft snout, half-closed eyes, four tiny feet and one loose thread for a tail.
- **Palette:** outline `#2a1f2d`, quilt rose `#d97b8f`, quilt teal `#5fa8a0`, belly cream `#f3dcc0`. **Sprite:** 24x24.
- **Stats:** HP 62, Power 3, Guard 2, Nerve 25.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Patch Bump / 천 박치기 | Single | 9 | 16 | | start |
| 2 | Heavy Quiet / 묵직한 고요 | Room | 9 | 16 | | start |
| 3 | Lullaby Hum / 자장가 | Status | - | 4 | Sanity +15 to itself, +8 to benched | start |
| 4 | Blanket Roll / 이불 구르기 | Surround | 12 | 12 | enemies hit sleep 1 turn | Lv 6 |

## 4. Dungeon natives (4 per dungeon; these are the enemies you can recruit)

### 4.1 Murkglim / 물밑반디 (Blackwater Undercroft)
- **Look:** a pale, eyeless cave newt with a broad flat head, frilled gills and a row of softly glowing spots down its back.
- **Palette:** outline `#101a24`, skin `#b9c9c4`, gills `#c97f8e`, spots `#7df2d0`. **Sprite:** 16x16.
- **Stats:** HP 50, Power 3, Guard 2, Nerve 20.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Frill Swat / 아가미 후려치기 | Single | 12 | 12 | | start |
| 2 | Cold Slide / 차가운 미끄럼 | Line | 9 | 16 | | start |
| 3 | Spot Shine / 빛점 | Status | - | 4 | larger sight in dark rooms for 15 turns | start |
| 4 | Cave Glimmer / 동굴 반짝임 | Room | 9 | 16 | | Lv 6 |

### 4.2 Sobwing / 눈물나방 (Blackwater Undercroft)
- **Look:** a moth whose wings are two clear, heavy water drops. Fuzzy blue-grey body, feathery antennae, large dark eyes.
- **Palette:** outline `#12202e`, body `#6d7f99`, wing water `#8fd3ff`, highlight `#e8fbff`. **Sprite:** 16x16.
- **Stats:** HP 42, Power 4, Guard 0, Nerve 10.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Wet Flutter / 젖은 날갯짓 | Surround | 8 | 18 | | start |
| 2 | Droplet Spatter / 물방울 흩뿌리기 | Multi-hit | 3 per hit | 14 | 2-5 hits | start |
| 3 | Rinse / 헹구기 | Status | - | 3 | Sanity +20 to itself | start |
| 4 | Droplet Shot / 물방울 쏘기 | Line | 12 | 12 | | Lv 6 |

### 4.3 Folioworm / 갈피벌레 (Mutterstacks)
- **Look:** a thick bookworm whose segments are stacks of curled yellow pages bound with red thread. Two round dark rings on its
  face look like spectacles; a ribbon bookmark trails behind.
- **Palette:** outline `#2b1d14`, page `#e5cf9a`, binding `#a4432f`, ring `#4a3b2a`. **Sprite:** 24x24.
- **Stats:** HP 60, Power 3, Guard 3, Nerve 15.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Page Lash / 책장 채찍 | Line | 12 | 12 | | start |
| 2 | Loose Pages / 흩날리는 낱장 | Room | 9 | 16 | | start |
| 3 | Hush / 정숙 | Status | - | 3 | ignores whispers for 10 turns | start |
| 4 | Binding Coil / 제본 감기 | Single | 18 | 8 | target stunned 1 turn | Lv 6 |

### 4.4 Smearling / 먹얼룩 (Mutterstacks)
- **Look:** a living ink blot with a wobbly round body, stubby drip arms, two white eyes and a tiny folded-paper crown.
- **Palette:** outline `#0c0a14`, ink `#2e2750`, sheen `#6a5acd`, paper crown `#f2ead8`. **Sprite:** 16x16.
- **Stats:** HP 48, Power 5, Guard 1, Nerve 5.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Ink Spit / 먹물 뱉기 | Line | 9 | 16 | | start |
| 2 | Smudge / 번지기 | Single | 16 | 9 | | start |
| 3 | Spatter Fit / 먹물 발작 | Multi-hit | 4 per hit | 10 | 2-5 hits | start |
| 4 | Blot Out / 덮어칠하기 | Room | 8 | 18 | enemies hit: Power -2 for 5 turns | Lv 6 |

### 4.5 Clatterkey / 태엽북 (Gloaming Carnival)
- **Look:** a wind-up tin beetle with a toy drum for a shell, a key turning on its back, two drumstick forelegs and painted
  cheeks. Chipped red and gold paint.
- **Palette:** outline `#1d1418`, tin `#a8b0b8`, drum red `#c7463c`, gold trim `#e6b84f`. **Sprite:** 24x24.
- **Stats:** HP 66, Power 4, Guard 4, Nerve 20.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Drum Rap / 북채 치기 | Single | 12 | 12 | | start |
| 2 | Marching Beat / 행진 박자 | Surround | 9 | 16 | | start |
| 3 | Wind Up / 태엽 감기 | Status | - | 4 | next damaging move does double | start |
| 4 | Drumroll / 북 두드리기 | Multi-hit | 3 per hit | 14 | 2-5 hits | Lv 6 |

### 4.6 Fraycoil / 올풀림뱀 (Gloaming Carnival)
- **Look:** a snake made of faded carousel ribbon in candy stripes. Two mismatched button eyes and a zigzag fabric mouth; its tail
  ends in a small brass bead.
- **Palette:** outline `#211522`, stripe plum `#8e4a7e`, stripe cream `#f0d9b5`, brass `#d4a24c`. **Sprite:** 16x16.
- **Stats:** HP 54, Power 6, Guard 1, Nerve 10.

| # | Move (en / ko) | Category | Power | Max Focus | Effect | Learned |
|---|---|---|---|---|---|---|
| 1 | Fabric Snap / 천 물기 | Single | 16 | 9 | | start |
| 2 | Streamer Whip / 장식끈 휘두르기 | Line | 9 | 16 | | start |
| 3 | Carousel Spin / 회전목마 돌기 | Surround | 12 | 12 | | start |
| 4 | Tangle / 휘감기 | Single | 18 | 8 | target stunned 1 turn | Lv 6 |

### 4.7 Six more natives (approved after Phase 9, D-117)
Four natives now live in each dungeon. The names and ideas were approved by the user; looks, numbers and moves below follow the
rules of this document. All numbers live in `data/balance.js`.

| Species (en / ko) | Dungeon | Look | HP / Power / Guard / Nerve | Moves (3 from the start, 4th at Lv 6) | Signature |
|---|---|---|---|---|---|
| Pipetoad / 관두꺼비 | Undercroft | squat toad wearing a rusty drainpipe (24x24) | 64 / 3 / 3 / 15 | Pipe Spout (Line 9), Heavy Flop (Surround 12), Echo Croak (calms the team), Flood Burst (Room 9) | Pipe Spout passes through |
| Valvesnail / 밸브달팽이 | Undercroft | snail with a brass valve wheel for a shell (16x16) | 58 / 3 / 4 / 20 | Shell Knock (Single 12), Rust Spray (Surround 8), Seal Tight (Guard +4, 4 turns), Pressure Release (Line 18) | Seal Tight lasts twice as long |
| Quillbur / 깃펜밤송이 | Mutterstacks | prickly ball of old quill pens (16x16) | 46 / 5 / 1 / 10 | Quill Jab (Multi-hit 4), Bristle (Surround 9), Fresh Ink (Power +3, 5 turns), Quill Volley (Line 12) | Bristle also stuns |
| Waxwick / 봉랍방울 | Mutterstacks | drip of sealing wax with a brass seal (16x16) | 56 / 4 / 2 / 15 | Wax Dab (Single 16), Hot Drip (Line 9), Harden (Guard +3, 5 turns), Seal Stamp (Single 18, stuns) | Wax Dab +4 on sleepers |
| Tatterkite / 누더기연 | Carnival | torn kite with a face and a string of bows (24x24) | 44 / 5 / 0 / 10 | Tail Snap (Line 12), Gust (Room 8), Catch Wind (Power +4, 3 turns), Nosedive (Single 24) | Tail Snap pulls closer |
| Stubbin / 표딱지 | Carnival | walking stack of torn tickets (16x16) | 52 / 4 / 2 / 15 | Ticket Flurry (Multi-hit 3), Paper Cut (Single 9), Encore (calms the team), Confetti Burst (Surround 12) | Encore: full for the bench |

## 5. [PROPOSAL] The Forgotten / 잊힌 것들 (2 extra enemies, never recruitable)

"Horror enemies" need something that is clearly not a recruit, so I propose two of **the Forgotten**, outside your 9 monsters.
Unsettling, never graphic.

| Forgotten (en / ko) | Look | Wild HP / damage | Sanity |
|---|---|---|---|
| The Smiling Steward / 웃는 안내원 | a too-tall thin figure in a faded uniform, a painted smiling mask that never faces quite the right way. Palette `#0b0a10`, `#3a3346`, `#e9e2d0`, `#b3374a`. 24x24 | 40 / 6 | -10 first time seen, -6 per hit |
| The Unstrung / 줄 끊긴 인형 | a marionette with cut strings that drags itself in jerks, head tilted, button mouth. Palette `#150f12`, `#c9b59a`, `#6b4a56`, `#d8d2c4`. 16x16 | 28 / 4 | -8 first time seen, -4 per hit |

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
| Mending Paste / 새살 고약 | Healing | +30 HP | 40 / 20 |
| Keen Drop / 또렷물 한 방울 | Focus | +10 Focus to one move | 150 / 75 |
| Keen Flask / 또렷물 한 병 | Focus | all Focus of the active monster | 400 / 200 |
| Ember Knot / 불씨 매듭 | Revive | saves one team member once, at 50% HP | 300 / 150 |
| **Hearth Brew / 화롯가 차** | Sanity | +25 Sanity | 60 / 30 |
| **Keepsake Locket / 추억 목걸이** | Sanity | +60 Sanity | 220 / 110 |
| **Firefly Jar / 반딧불 병** | Ward | 30 turns: dark rooms give full sight and no extra loss | 70 / 35 |
| **Wax Stopples / 밀랍 귀막이** | Ward | 40 turns: whispers have no effect | 70 / 35 |
| **Steadfast Pin / 담력 핀** | Ward | this floor: Sanity loss from the Forgotten halved | 90 / 45 |
| Home Thread / 귀환의 실 | Tactical | leave the dungeon, keep the Satchel | 250 / 125 |
| Flashpowder Twist / 번쩍 화약 봉지 | Tactical | 30 damage to the front tile | 100 / 50 |
| Nodding Powder / 꾸벅 가루 | Tactical | enemies in the room sleep 5 turns | 150 / 75 |
| Sling Pebble / 팔매돌 | Tactical | throw: 10 damage, range 5 | 20 / 10 |
| Faded Crownpiece / 빛바랜 옛 금화 | Valuables | sell only | - / 300 |
| Starglass Shard / 별유리 조각 | Valuables | sell only | - / 800 |

The shared 16-slot **Satchel** (봇짐) is what you carry in. The category colours and shapes stay; Sanity and Ward get their own.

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

**UI fog (approved, D10):** wrong values and glitched names **flicker briefly, then show the truth**. Hidden game values are never
wrong. Options, confirmations and screens where items or money are spent always show the truth. A **"Reduce distortion"** setting
removes flicker, shake and unstable text and shows a steady low-Sanity warning instead. No rapid full-screen flashing.

**Ember Knot (approved, D11):** it works automatically **before** a faint: the same monster stays in at 50% HP, so there is no free
swap and no team Sanity loss. One is used each time; it also saves your last standing monster. PROPOSED: it restores HP, not Sanity.

## 9. Growth (Phase 8)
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
| Sobwing | Droplet Shot passes through the first target |
| Folioworm | Hush also covers the next monster swapped in |
| Smearling | Smudge: +4 power against sleeping or stunned enemies |
| Clatterkey | Wind Up costs no turn |
| Fraycoil | Streamer Whip pulls the target 1 tile closer |

### 9.2 Team passives (claimed from Corwen at the Kindling Yard; once claimed, always active)
**How they are unlocked (approved, D9): rank milestones, no new currency.** The first time you reach each 20 rank points (20, 40,
60, 80, 100, 120) you may choose **any one** locked passive. Rank points are not spent; losing rank never removes a passive;
reaching a milestone again gives no second choice; an unused choice waits for you. The milestone values are PROPOSED, in `balance.js`.

| Passive (en / ko) | Effect |
|---|---|
| Steady Lantern / 흔들림 없는 등불 | passive Sanity drain every 5 turns instead of 4 |
| Warm Bench / 따뜻한 대기석 | benched recovery 50% faster |
| Shared Courage / 함께하는 용기 | Sanity loss when a teammate faints is halved |
| Cartographer / 지도 제작자 | the true stairs are marked once the minimap has shown their room clearly |
| Kind Words / 다정한 말 | the join chance of a defeated enemy +5 points |
| Light Sleeper / 얕은 잠 | the first fear trap of each floor has half effect |

Kind Words never changes the 15% rescue chance.

## 10. [PROPOSAL] Jobs, rank, recruitment and failure
- **Job types:** *Rescue* (find the stranded requester, then take the stairs on the last floor) and *Retrieval* (find an item).
  The board offers 3 jobs and refills after each run.
- **Rank points:** +10 for a success, -5 for a failure (never below 0). Rank starts at 0. It unlocks team passives (9.2); **dungeons are unlocked by story jobs** (section 0.10), not by rank. The values are PROPOSED.
- **Defeated enemy asks to join:** 5% (`recruitChanceDefeat`). You accept or decline. A new member keeps its species name; there is no naming prompt. It joins when the run ends without a failure.
- **Rescue:** `recruitChanceRescue: 0.15` (approved). The rescue requester is one of that dungeon's two natives.
- **Failure scene (tone sample for approval):**
  - EN: "The lantern gutters. You call their name. Something answers in their voice, from much too far down."
  - KO: "등불이 흔들린다. 그 이름을 불러 본다. 아주 깊은 곳에서, 그 아이의 목소리를 한 무언가가 대답한다."

## 11. Pixel art and camera
**Approved (D5):** a following camera and a minimap, both from **Phase 4**. Pixel scale details below are PROPOSED.
- The 960x640 stage stays. A tile is 16 art pixels drawn at x3 (48 px), so about 20x13 tiles are visible.
- The dungeon camera follows the active monster, and a **minimap** appears (needed for "minimap warp"; today the whole floor
  fits on one screen and there is no minimap).

---

## 10b. Saving
- One save slot; auto-save when returning to the plaza (from your brief).
- **Approved (D4):** "Save and quit to title" inside a dungeon makes a **suspend save** that resumes from the same point and is
  used up when loaded. Closing, reloading or crashing mid-run any other way **counts as a failed run**.
- PROPOSED safeguards: the dungeon options menu warns that only "Save and quit" keeps the run; on the next start after a lost run,
  the game shows what happened and what was lost; the game warns when saving fails.
- **Approved (D12):** nothing carries over from the old A/B version's browser data. It is ignored, not deleted.

## 11a. Controls (key choices PROPOSED; Esc, I/Tab, 1-4, Enter, Backspace/X and Shift+arrows come from your brief)
| Context | Keys |
|---|---|
| Plaza | Arrows/WASD walk · Enter use · Esc options |
| Menus and Prep | Arrows select · Enter confirm · Backspace back · Esc options |
| Dungeon | Arrows/WASD move · Shift+arrows turn (free) · 1-4 use a move · **Q** move panel · **C** swap companion · **Space** wait · I or Tab Satchel · Esc options |
| Move panel | Arrows choose · Enter use · Backspace or X cancel · Esc options |

X no longer means "wait". Esc always opens the options menu, so menus close with Backspace.

## 12. Decisions (all settled in the Phase 0 review, 2026-11-30)
| # | Topic | Your decision |
|---|---|---|
| D1 | Keeper in dungeons | not a unit; only the active monster is on the grid |
| D3 | Duplicates | ~~allowed~~ **one of each species** (D-115) |
| D3-1 | Roster | ~~limit 36~~ one per species; release at the Lantern House with confirmation; chosen starter protected; released members move to Farlamp and may visit |
| D3-2 / D3-3 | Copies | ~~may share a team; numbered~~ no copies (D-115) |
| V1-V4 | Visitors | cannot rejoin; 20% chance, up to 3 at once, roaming; species-specific lines; release in Phase 6, visits in Phase 7 |
| V5 / V6 | Visitors | three separate 20% rolls per return, leaving at your next dungeon; roam anywhere in Waylight Square |
| D4 | Leaving mid-run | suspend save; any other exit is a failed run |
| D5 | Camera | following camera plus minimap from Phase 4 |
| D8 | the Forgotten | settled by your brief: horror enemies, not recruitable |
| D9 | Passives | rank milestones, choose one each; no new currency |
| D10 | UI fog | brief lies only, plus "Reduce distortion" |
| D11 | Ember Knot | triggers before a faint |
| D12 | Old browser data | nothing carries over |
| N1 | Focus budget | one budget; report area-move numbers in Phase 3 before any change |
| N2 | Multi-hit | one third of (Power - Guard) per hit |
| N3 | Wild attacks | their own attack moves, only when you are in range on the map |
| N3-1 / N3-2 | Wild attacks | limited Focus; no advance warning |
| N4 | Failed story job | stays available |
| Names | Korean | all approved, with 새살 고약, 귀환의 실 and 올풀림뱀; 또렷물 한 방울 / 한 병 kept |

## 13. What is reused and what goes
- **Reused:** seeded RNG, scene manager, input, i18n, audio, inventory rules, preset logic, dungeon generator, turn engine, tests (adapted).
- **Removed in Phase 1:** the A/B switch, the no-preset flow, telemetry, CSV and data screen, seed display, tester ID, playtest mode,
  the results rating.
- **Replaced later:** the old two moves (Phase 3), hunger (Phase 4), the single dungeon (Phase 5), shape art (Phase 9).

## 14. Names (English and Korean approved)
The English names stay as they are. All Korean names below were approved in the Phase 0 review; the starters' were approved earlier.

| Kind | English | Korean |
|---|---|---|
| Monster | Murkglim | 물밑반디 |
| Monster | Sobwing | 눈물나방 |
| Monster | Folioworm | 갈피벌레 |
| Monster | Smearling | 먹얼룩 |
| Monster | Clatterkey | 태엽북 |
| Monster | Fraycoil | 올풀림뱀 |
| Monster | Pipetoad | 관두꺼비 |
| Monster | Valvesnail | 밸브달팽이 |
| Monster | Quillbur | 깃펜밤송이 |
| Monster | Waxwick | 봉랍방울 |
| Monster | Tatterkite | 누더기연 |
| Monster | Stubbin | 표딱지 |
| Horror group | the Forgotten | 잊힌 것들 |
| Horror enemy | the Smiling Steward | 웃는 안내원 |
| Horror enemy | the Unstrung | 줄 끊긴 인형 |
| Dungeon | Blackwater Undercroft | 검은물 지하묘 |
| Dungeon | the Mutterstacks | 웅얼 서고 |
| Dungeon | Gloaming Carnival | 땅거미 유원지 |
| Place | Waylight Square | 길등 광장 |
| Place | the Lantern House | 등불의 집 |
| Place | the Keeping House | 맡김집 |
| Place | Wick and Twine | 심지와 실 |
| Place | the Plea Post | 부탁의 기둥 |
| Place | the Kindling Yard | 불씨 마당 |
| Place | the Threshold | 문턱 |
| World term | the Oblivion | 망각 |
| Place | Farlamp | 먼등 마을 |
| Item | Mending Paste | 새살 고약 |
| Item | Keen Drop | 또렷물 한 방울 |
| Item | Keen Flask | 또렷물 한 병 |
| Item | Ember Knot | 불씨 매듭 |
| Item | Hearth Brew | 화롯가 차 |
| Item | Keepsake Locket | 추억 목걸이 |
| Item | Firefly Jar | 반딧불 병 |
| Item | Wax Stopples | 밀랍 귀막이 |
| Item | Steadfast Pin | 담력 핀 |
| Item | Home Thread | 귀환의 실 |
| Item | Flashpowder Twist | 번쩍 화약 봉지 |
| Item | Nodding Powder | 꾸벅 가루 |
| Item | Sling Pebble | 팔매돌 |
| Item | Faded Crownpiece | 빛바랜 옛 금화 |
| Item | Starglass Shard | 별유리 조각 |

Move names, NPC names and card lines are also PROPOSED; they appear next to their English text above.
