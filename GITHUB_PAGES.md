# Publishing "Pack & Delve" on GitHub Pages (a one-click web link, no git needed)

Result: a link like **`https://YOUR-USERNAME.github.io/pack-and-delve/`** that anyone can open with one click.
You do everything in the GitHub website by drag and drop. I cannot do it for you: it needs your GitHub account.

## What to upload
The folder **`build\github-pages\`** (inside the project folder). It holds the 46 game files (`index.html` at the top, plus
`main.js`, `style.css`, and the folders `core`, `data`, `systems`, `scenes`, `ui`) and an empty `.nojekyll` file.
It has no tests, no `DECISIONS.md`, no notes. Rebuild it after any change to the game:
`powershell -ExecutionPolicy Bypass -File build\make-pages.ps1`

## Steps
1. Sign in at https://github.com (free account is fine).
2. Click **+** (top right) then **New repository**. Name: `pack-and-delve` (any name works; it becomes part of the link).
   Choose **Public**. Click **Create repository**.
3. On the empty repository page click **uploading an existing file** (or **Add file > Upload files**).
4. Open the folder `build\github-pages` on your PC, press **Ctrl+A** to select EVERYTHING inside it (files and folders, and the
   `.nojekyll` file), and **drag it into the browser page**. Drag the *contents*, not the `github-pages` folder itself, or `index.html`
   ends up one level too deep and the link will not work. (A web upload takes up to 100 files; this is 47.)
5. Wait until all files are listed, leave "Commit directly to the main branch" selected, click **Commit changes**.
6. Open the repository **Settings > Pages** (left sidebar). Under **Build and deployment** set **Source: Deploy from a branch**,
   **Branch: main**, folder **/ (root)**, then **Save**.
7. Wait 1 to 2 minutes and refresh the Pages settings page. It shows **"Your site is live at https://YOUR-USERNAME.github.io/pack-and-delve/"**.
   That is your one-click link. Send it to testers.

Handy variants of the link: add `?lang=ko` for Korean, `?v=b` to pre-select Version B, `?seed=hello` to fix the seed
(for example `https://YOUR-USERNAME.github.io/pack-and-delve/?lang=ko`).

## Check the live page (3 minutes)
1. The Title "Pack & Delve" appears. Click once inside the page so it receives the keys.
2. Press Start, walk to a counter, enter the dungeon. Switch language with the Title toggle.
3. Press Shift+D on the Title to check the Data screen; Export CSV (or copy the text from the box if no file is saved).

## Things to know
- **GitHub Pages is public.** Anyone with the link can play; there is no password (private-repository Pages normally needs a paid GitHub plan).
  For password-protected playtests use itch.io (`UPLOAD.md`). The repository is public too, so the game's source code is visible; the folder
  above contains only the game, no design notes.
- **Playtest data stays in each tester's own browser** (localStorage), exactly as on itch.io. Ask testers to press Shift+D on the Title,
  Export CSV (or copy the text) and send it to you. Stored values use the prefix `packdelve.`, so they do not clash with other sites on
  `YOUR-USERNAME.github.io`.
- **Updating:** run `build\make-pages.ps1`, open the repository, **Add file > Upload files**, drag the new contents in (same file names replace the
  old ones) and commit. Files you deleted from the game must be deleted in the repository by hand. Visitors may need **Ctrl+F5**
  to see the new version. A new version keeps the same link and the same browser storage.
- **Why it works under `/pack-and-delve/`:** GitHub project pages are served from a subfolder. Every path in the game is relative, and
  the build was tested under such a subfolder (Title loads, 27-check town play-through, no console errors).

## Troubleshooting
| Problem | Fix |
|---|---|
| "404" right after enabling Pages | Wait a couple of minutes and refresh; check Settings > Pages shows the site URL. |
| 404 or blank page for good | `index.html` must be at the repository's top level, not inside a subfolder. Move the files up or re-upload the contents. |
| Page loads but is blank | Open the browser console (F12). Usually a file is missing: re-upload the whole folder contents (47 files). |
| Keys do nothing | Click once inside the game first. |
| No sound | Press any key or click; browsers allow sound only after that. |
| Old version still shows | Ctrl+F5, or wait a minute for GitHub to rebuild the site. |