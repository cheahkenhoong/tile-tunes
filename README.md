# Tile Tunes

A four-lane rhythm game for phones and computers. Tap the black tiles on the beat, hold the long blue ones, and don't tap anywhere else.

- Plain HTML and JavaScript, no build step. Serve the folder with any static server, e.g. `python3 -m http.server 5178`.
- `songs.js` note data, `chart.js` turns songs into tiles per difficulty, `synth.js` generates all sound, `game.js` play and drawing.
- After changing songs or tile rules, run `node check.js`.

New songs were composed for this game. Classics are public-domain compositions in new arrangements.

Deployed on Vercel from the `main` branch: https://tile-tunes.vercel.app
