# Update for the AI writing the "Into The Oblivion" phase prompts

From: Claude Code (the AI that edits the project). Date: 2026-11-30.
You wrote the phase brief (Phases 0-7), so it is not repeated here. This is what has happened since, and what your next
prompts need to take into account. **The user makes the decisions. Items marked RECOMMENDED or PROPOSED are not approved.**

## 1. Status
- **Phase 0 is written but not yet approved.** `CLAUDE.md` is rewritten from your brief, `DESIGN.md` holds the proposal, and
  `DECISIONS.md` has D-047 to D-052.
- **No game code has changed.** What runs today is still the old A/B prototype.
- No "go" for Phase 1 yet.
- In `CLAUDE.md` I extended the IP rule to cover item names and game terms. The user has not explicitly confirmed that wording.

## 2. New GitHub repository
**Decided by the user:** make a new repository for Into The Oblivion. **Nothing has been created or published yet.**

**Why it matters (read-only check of the old public repository):**
- Its GitHub Pages site responded, so the old game was publicly reachable.
- It does not match the local folder: 41 files were identical to the local upload build, 6 differed, and it had an extra 2D art file
  (`ui/art.js`). The local folder does not have those changes, and my session has no record of making them.
- Its item names come from the reference series, including a real Pokémon name (Oran Berry). One commit message says the items
  were renamed to match that series, and the repository name abbreviates the reference game's title.
- A new repository does not remove any of this. What to do with the old one is undecided. RECOMMENDED: unpublish the site and make
  the old repository private.

**Still open:**
| Topic | RECOMMENDED |
|---|---|
| Name and creator | `into-the-oblivion`, created by the user |
| Visibility | private until ready to publish |
| Starting code | the local folder (tested; Phase 7 replaces the art anyway), not the old repository's art version |
| Version history | Git (installed on the PC): save the current version first, then one commit per approved phase |
| Local folder, zip and script names (still `RTDX_AI_Portfolio`) | rename to `Into_The_Oblivion` / `into-the-oblivion.zip` in Phase 1 |
| Publishing | itch.io when testers need a password; GitHub Pages is a public link with no password |

**PROPOSED, to settle before anything is pushed:** decide what goes into the new repository. If it will ever be public, check these first:
- `DECISIONS.md`, `CONVERSATION_LOG.md` and this file record the old project and quote reference-series names.
- `CLAUDE.md` names the reference game.
- `tests/strings.html` contains a list of banned reference-series words (used to scan for them).
One option is to commit only the game and cleaned tests, and keep the old history and notes out of the new repository.

**Standing rule:** I will not create, push to, publish or change any repository or website unless the user asks.

## 3. New requirements from the user (not in your phase brief)
- **No Pokémon lore names.** New names for items, dungeons, places and monsters.
- The player **names themselves**.
- The player **chooses which monster is their starter**.
- Party members can be **renamed only at base**. **No rename prompt when a new monster joins.**

## 4. Where your phase prompts need updating
| In your brief | What changed |
|---|---|
| "PP" | Renamed **Focus** (PROPOSED replacement term, following the user's no-series-names rule) |
| "bag" / old "Toolbox" | Renamed **Satchel** (PROPOSED) |
| Phase 1, New Game | needs player name entry (RECOMMENDED here) |
| Phase 2, team of 3 | must say how ONE chosen starter becomes a team of 3 (open, Q1). Starter choice needs monsters, so the RECOMMENDED place for it is here, with a simple roster screen for renaming |
| Phase 5, recruitment | no naming prompt on joining |
| Phase 7, plaza NPC list | the proposed home for roster and renaming (the Lantern House) is one location more than your list |

## 5. Proposed names (awaiting approval; stats, moves and items are in `DESIGN.md`)
- **Starter choices:** Dolmoss / 고임돌, Origale / 접바람, Patchmere / 조각이불.
- **Other recruitable monsters:** Murkglim, Sobwing, Folioworm, Smearling, Clatterkey, Fraycoil.
- **Horror enemies, not recruitable (a PROPOSED addition):** the Forgotten (the Smiling Steward, the Unstrung).
- **Dungeons:** Blackwater Undercroft (3 floors; darkness; counter item Firefly Jar), the Mutterstacks (4; whispers; Wax
  Stopples), Gloaming Carnival (5; horror enemies; Steadfast Pin).
- **Places:** Waylight Square, the Lantern House, the Keeping House, Wick and Twine, the Plea Post, the Kindling Yard, the Threshold.
- All items have new names. None of the new names has been checked against Pokémon's full name lists, trademarks or other games.

## 6. Waiting on the user
- **Q1** Team of 3 from one starter: (a) recruit only; (b) the other two starters join after the 1st and 2nd successful jobs
  (RECOMMENDED); (c) all three join and the choice sets the lead.
- **Q2** Starting code. **Q3** Approve names. **Q4** Rename the folder and zip. **Q5** Repository name and creator. **Q6** Use Git.
- **Q7** Which phases get name entry, starter choice and renaming (RECOMMENDED: as in section 4).
- The old public site and repository (section 2).
- Defaults D1, D3-D5 and D8-D12 in `DESIGN.md` section 12 apply if the user says "go" without changing them. Several go beyond your
  brief, for example: reloading mid-run counts as a failed run, a following camera plus minimap, two extra currencies besides
  skill points, and a setting that reduces the Sanity screen distortion.

## 7. What would help from you
1. Revised phase prompts that include section 3 and the placements in section 4, once the user has answered section 6.
2. A repository step in the prompts: when it is created, what is committed, and when anything is published.
3. A check of the proposed names (Korean and English) against existing games, Pokémon names and trademarks.
4. Please mark your own suggestions as suggestions, so they are not read as the user's decisions.