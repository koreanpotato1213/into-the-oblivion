# Uploading "Into The Oblivion"

For now the playable link is on **Netlify**. itch.io comes later.

## Netlify (current)
1. Build the game-only folder: `powershell -ExecutionPolicy Bypass -File build\make-dist.ps1` (from the project folder).
2. Drag the **`dist`** folder onto https://app.netlify.com/drop, or onto your existing site's **Deploys** page to keep the same link.

`dist` holds only `index.html`, `main.js`, `style.css` and the folders `core`, `data`, `systems`, `scenes`, `ui`.

## itch.io (later, only when asked)
1. Build the zip: `powershell -ExecutionPolicy Bypass -File build\make-zip.ps1`. It creates `build\into-the-oblivion.zip`
   with `index.html` at its top level. Do not zip the folder by hand.
2. On itch.io create a project, set **Kind of project: HTML**, upload the zip and tick "This file will be played in the browser".
3. Viewport **960 x 640**, fullscreen button on, mobile friendly off (the game needs a keyboard).
4. Choose the visibility yourself. Use **Restricted** with a password while testing.

## Saved games
The save and settings stay in each player's own browser. A different address (a new Netlify site, or itch.io) starts with no save.
