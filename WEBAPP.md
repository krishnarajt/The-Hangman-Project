# Hangman web app

This is a static, dependency-free browser version of the game. It reuses the original word lists and serves the provided Marvel, Harry Potter, and John Wick clips from `public/Videos/`.

## Deploy on Vercel

Import this repository into Vercel and leave the framework preset as **Other**. Set the project root to the folder containing `index.html`; no build command or output directory is needed. Vercel will serve the static files directly.

For local preview, run any static file server from this folder, for example `npx serve .`.

The included videos add about 25 MB to the deployment. To reduce that size, remove clips from `public/Videos/` and remove their matching entries from `clips` in `app.js`.
