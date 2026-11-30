# Into The Oblivion: full playthrough checklist

For one complete playthrough by hand. Tick a box when it works. Under anything that fails, write what you saw.
Play in a desktop browser with a keyboard. Plan on a few hours; "Save and quit" lets you stop at any time.

**Before you start:** to see the game as a first-time player, use a new private window, or a browser that has never run it.

## 1. Title and settings
- [ ] The animated pixel title shows. **Continue** is greyed out and the arrow keys skip it.
- [ ] No sound before the first key press or click; then the title music plays.
- [ ] **Settings:** language switches 한국어 / English at once. Master, music and effect volume each change what you hear.
- [ ] "Controls panel" Off hides the key panel; On brings it back. Reload the page: your settings are still there.
- [ ] **Credits** shows "Made by koreanpotato".

## 2. A new game
- [ ] **New Game** plays the opening before asking your name. Text speed Slow / Fast changes how fast it types.
- [ ] A name longer than 10 characters, or with symbols, is refused. A Korean name works.
- [ ] The lantern scene uses your name. The three starter cards show a picture, description and three moves; you can go back.
- [ ] A welcome scene plays in the square. Backspace skips any story scene.

## 3. Waylight Square
- [ ] Your Keeper turns and walks with step animation; the camera follows.
- [ ] Reach every place: Threshold, Keeping House, Wick and Twine, Plea Post, Kindling Yard, Lantern House.
- [ ] Nothing blocks your way, and figures in front and behind overlap correctly.
- [ ] Talk to Maud, Odile, Bram, Isolde and Corwen. Each has a portrait.
- [ ] Esc opens the options anywhere, also over a menu. **Controls** lists every key. Resume returns you where you were.

## 4. Shop, storage and Prep
- [ ] Buy and sell at Wick and Twine; store and take out at the Keeping House; deposit and withdraw money.
- [ ] The Plea Post shows the story job first and one ordinary job (only the Undercroft is open).
- [ ] At the Threshold: make a preset, rename it, edit it, apply it. A warning lists anything it could not load.
- [ ] The destination panel shows floors, dangers and suggested items.

## 5. First dungeon (Blackwater Undercroft, 3 floors)
- [ ] The view follows your companion and the minimap fills in as you explore.
- [ ] 1-3 use moves at once. Q shows a move's range first; arrows change it; Enter uses it; Backspace cancels.
- [ ] Shift+arrows turn without using a turn. Moving into an enemy never attacks.
- [ ] A move with 0 Focus is greyed out. The 4th slot says it is learned at Lv 6.
- [ ] I and Tab open the Satchel; use, throw and drop work.
- [ ] Dark rooms are shaded; a Firefly Jar lets you see farther. A hidden trap explains itself when it goes off.
- [ ] Wild monsters attack only when their move can reach you (never through a wall).

## 6. Saving
- [ ] In the dungeon, **Save and quit to title**, then **Continue**: same floor, position, HP, Focus and items.
- [ ] Reload the page during a run **without** saving, then Continue: it says what you lost (Satchel items and wallet).
      With a job in that dungeon, a failure scene plays first.
- [ ] Storage and bank money are never lost.

## 7. Story act 1 and your second companion
- [ ] Clear the story job: take the target to the stairs on floor 3. Results show XP and skill points.
- [ ] Back in the square a scene plays and the Mutterstacks opens. A second companion joins, with no name prompt.
- [ ] Lantern House: rename a companion (only possible here), change who goes first.
- [ ] In a dungeon, C swaps companions (one turn). When one faints, the next steps in.

## 8. Failing on purpose
- [ ] Accept an ordinary job and let your team fall: the asker's scene plays, the job is replaced, rank drops by up to 5,
      and your Satchel and wallet are empty.
- [ ] Fail a story job once: it plays a different scene and **stays** on the Plea Post.
- [ ] Carry an Ember Knot into a fight you are losing: it saves your companion before it faints.

## 9. Sanity
- [ ] Let Sanity fall (hold Space somewhere quiet). Warnings appear as it passes 70, 55, 40 and 25.
- [ ] Fake items and fake monsters appear; the minimap can mislead; at very low Sanity the panels flicker wrong.
- [ ] The Satchel and every menu always show true values. A Hearth Brew restores Sanity.
- [ ] "Reduce distortion": no flicker or shake, a steady warning instead, and idle figures stand still.

## 10. Story act 2 (The Mutterstacks, 4 floors)
- [ ] New look and music. Whispers drain Sanity; Wax Stopples silence them. Paper snares and ink puddles work.
- [ ] After the story job, the square scene names Vesper and opens the Gloaming Carnival. Your third companion has joined.

## 11. Growth
- [ ] Kindling Yard: spend skill points. A node you buy changes the companion's numbers or moves.
- [ ] At Lv 6 a companion learns its 4th move, and key 4 uses it.
- [ ] The first time you reach 20 rank points you can claim one team passive (it asks you to confirm).

## 12. Collecting companions
- [ ] Each dungeon has four kinds of monster (15 species in all). The six newer ones are Pipetoad and Valvesnail (Undercroft),
      Quillbur and Waxwick (Mutterstacks), Tatterkite and Stubbin (Carnival). Check their look, dialogue and moves.
- [ ] A beaten wild monster sometimes asks to join (about 1 in 20). Accept; finish without being defeated; it is in the roster.
- [ ] Once you have a species, no other of that kind asks again, and its rescue job says the reward is always paid.
- [ ] A cleared rescue of a kind you lack sometimes gives the rescued one instead of the reward (about 1 in 7).
- [ ] With more than 4 companions, exactly 4 of yours walk around the square, and the pick changes after a trip.
      Talk to one. The Lantern House still lists everyone and counts your species.
- [ ] Save a team line-up, change the team, and bring the line-up back.
- [ ] Release a companion (it asks first; your starter cannot be released). That species can join you again later.
- [ ] After later runs, released companions sometimes visit. Their name tag says Farlamp; they cannot rejoin.
## 13. Story act 3 and the ending (Gloaming Carnival, 5 floors)
- [ ] New look and an off-key waltz. The Forgotten frighten you; a Steadfast Pin softens that on one floor.
- [ ] Clearing the last story job plays the ending, then Results, then the epilogue in the square. Your name appears.
- [ ] Afterwards there is no story job, all three dungeons stay open, and new jobs keep arriving.

## 14. Both languages and the shared build
- [ ] Play a few screens in the other language: no English left in Korean (or the reverse), no cut-off or overlapping text.
- [ ] Upload `dist` to Netlify and repeat sections 1, 2 and 6 on the live link, in a second browser if you can.

## Things to judge (not bugs)
- Does each dungeon need a different kit? Is any act too hard or too easy? Is the Steadfast Pin worth buying?
- Is the story's tone right, and does the Korean read naturally (`data/story.js`)?
- Do the music, sounds, sprites and animation feel good?
- Is the three-line message log under the map readable enough?

## If something goes wrong
Note the screen, what you pressed and what you expected. Press F12, open **Console**, and copy any red lines.
