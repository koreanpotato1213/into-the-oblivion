# Uploading "Pack & Delve" to itch.io (HTML5, no GitHub)

The zip to upload is **`build\RTDX_AI_Portfolio.zip`** (46 files, about 65 KB). It contains only the game: `index.html` at the
root of the zip, plus `main.js`, `style.css` and the folders `core`, `data`, `systems`, `scenes`, `ui`. It has no tests, no
`DECISIONS.md`, no `node_modules`, no server script. All paths inside are relative and nothing is loaded from the internet.

> itch.io changes its dashboard now and then. If a label below differs slightly, pick the closest option.

## 0. Before you upload (already done for the current zip)
- `index.html` is at the root of the zip: yes.
- Every path is relative (`./style.css`, `./main.js`, `../core/...` imports): yes, checked by script.
- Tested through the local server (all 11 test suites) and again from a clean copy extracted from the zip: yes.
- To rebuild the zip after ANY change to the game: `powershell -ExecutionPolicy Bypass -File build\make-zip.ps1`
  (run it from the project folder). Do not zip the folder yourself: `index.html` must be at the top level of the zip, and
  Windows' built-in "Compress" can nest it in a subfolder or write paths itch.io dislikes.

## 1. Create the project
1. Log in at https://itch.io and open **Dashboard**, then **Create new project** (https://itch.io/game/new).
2. **Title:** `Pack & Delve`. **Project URL:** anything you like (for example `pack-and-delve`).
3. **Short description or tagline:** one plain line, for example "A small dungeon crawler about packing your bag." Do not explain the
   experiment to players.
4. **Classification:** Games. **Release status:** Prototype (or In development).
5. **Pricing:** No payments.

## 2. Kind of project and upload
1. **Kind of project: HTML** ("You have a ZIP or HTML file that will be played in the browser").
2. Under **Uploads**, click **Upload files** and choose `build\RTDX_AI_Portfolio.zip`.
3. When the upload finishes, tick **"This file will be played in the browser"** next to that file.
   (Leave the other platform boxes empty. The file name is only visible to you, not to players.)

## 3. Embed options (appear after you tick the box)
| Setting | Value |
|---|---|
| **Viewport dimensions** | width **960**, height **640** |
| **Fullscreen button** (Enable fullscreen button) | **ticked** |
| Mobile friendly | off (the game needs a keyboard) |
| Automatically start on page load | off (the tester clicks the Run button once, which also gives the game keyboard focus) |
| Click to launch in fullscreen | off |
| Enable scrollbars | off |
| SharedArrayBuffer / other experimental options | off |

The game scales itself to the window and keeps its 4:3 shape, so it also looks right in fullscreen (black bars on the sides).

## 4. Page text (optional but useful for testers)
Suggested description (plain, no hypothesis):
> Desktop browser with a keyboard (Chrome, Edge or Firefox). Click the game once so it gets the keys, then press **Start**.
> Please type your tester ID on the first screen (for example T01). When you finish, thank you!

Cover image: itch.io wants one (recommended 630x500). The game has no art assets, so make a screenshot yourself.

## 5. Visibility: Restricted with a password (for playtesters)
1. Scroll to **Visibility & access** and choose **Restricted** (not Public, not Draft).
2. Set a **password** (and, if the dashboard offers it, keep "anyone with the password can view").
3. Click **Save**. Open the project page in a private/incognito window to check that it asks for the password.
4. Send testers the project URL and the password. When you want to go public, change Visibility to **Public**.

## 6. Check the live page (5 minutes)
1. Open the page, click **Run game**. The 960x640 game appears and the Title shows "Pack & Delve".
2. Click once inside the game, then use the arrow keys, Enter and Esc. Start, walk to a counter, enter the dungeon.
3. Switch language (한국어 / English) and confirm the text changes at once.
4. Press the fullscreen button: the game fills the screen; Esc leaves it.
5. Check you hear beeps after the first key press (sound starts only after a key press or click).
6. Hidden data screen: on the Title press **Shift+D**. After a finished run you should see a row. Click **Export CSV**; if no file
   is saved (itch.io frames can block downloads), copy the text from the box below the table.

## 7. How playtest data reaches you
- Rows are stored in **each tester's own browser** (localStorage), never sent anywhere. You only see rows from the browser you open
  the Data screen in. Ask every tester to press Shift+D on the Title, **Export CSV** (or copy the text) and send it to you.
- Use IDs like T01, T02 (no real names). **Playtest mode** (Title checkbox) plays 3 runs in one version then 3 in the other:
  odd number = A first, even = B first. Recruit testers in both orders.
- Keep the **same upload** while testing. A new upload may get a new browser storage area, so testers' saved language, tester ID,
  tips-seen flag and unsent rows might not carry over. Ask testers to export before you replace the upload.

## 8. Updating the game later
1. Rebuild the zip (section 0), then open the project, **Edit game**, **Upload files**: upload the new zip, tick
   "This file will be played in the browser" on it, and delete the old zip.
2. Check Viewport 960x640 and the fullscreen button are still set, then **Save**.

## 9. Troubleshooting
| Problem | Fix |
|---|---|
| Blank page / "index.html not found" | The zip must have `index.html` at its top level. Rebuild with `build\make-zip.ps1`. |
| Keys do nothing | Click once inside the game first (the frame needs focus). |
| No sound | Press any key or click; browsers allow sound only after that. |
| Export CSV saves nothing | Copy the text from the box under the table into a file named `something.csv` (use UTF-8). |
| Saved data disappears | Private windows or blocked site data clear browser storage; the game still plays but keeps data only until the tab closes. |
| Looks small | Use the fullscreen button; the viewport is fixed at 960x640 by design. |
| Phone or tablet | Not supported (keyboard only). |