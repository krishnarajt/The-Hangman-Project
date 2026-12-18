# Hangman web app

This is a static browser version of the game. It reuses the original lined-paper background, decorative frame, font, word lists, classic hangman drawings, celebrity portraits, and the Marvel, Harry Potter, and John Wick clips. The browser version keeps the original menu flow and game layout while adding mouse controls and saved player records.

## Deploy on Vercel

Import this repository into Vercel and leave the framework preset as **Other**. The included `vercel.json` sets `public/` as the output directory. No build command is needed.

For local preview, run any static file server from the `public/` folder, for example `npx serve public`.

The included videos add about 25 MB to the deployment. To reduce that size, remove clips from `public/Videos/` and remove their matching entries from `clips` in `public/app.js`.
