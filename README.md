# Giant Timer

Offline PWA interval timer for a 30-minute "max sets of X reps" workout (3-day program, X grows
weekly). Vanilla HTML/CSS/JS, no build. Requirements and design: [`docs/context/`](docs/context/INDEX.md).

## Workout log in Google Sheets
Optional: «В таблицу» on the done screen appends the workout to your own Google Sheet.
Setup (once, ~10 min): [`docs/sheets-setup.md`](docs/sheets-setup.md).

## Run locally
Requires only Node.js 18+ (same commands on Windows, Linux, macOS):
```sh
node tools/serve.mjs        # optional port: node tools/serve.mjs 8080
```
Open http://localhost:8000/. Any static server works too (e.g. `python3 -m http.server 8000`). Service worker and install work only on `localhost` or HTTPS.

**On an Android phone:** connect via USB, open `chrome://inspect` on desktop → Port forwarding
`8000 → localhost:8000`, then open `http://localhost:8000` in phone Chrome. Opening by LAN IP is
not a secure context and cannot install the PWA.

## Tests
- Browser: http://localhost:8000/tests/schedule.test.html
- Node: `node tests/run.mjs` (exit code 1 on failure)

## Deploy (GitHub Pages)
1. Push to repo `giant-timer`, branch `main`.
2. Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
3. App lives at `https://<user>.github.io/giant-timer/`. All paths are relative, so no config needed.
4. On every release bump `CACHE` in `sw.js` so installed clients pick up the update.

Handing the sources to someone else for their own repo: see [`docs/handoff.md`](docs/handoff.md).

## Credits
Training presets «GIANT 1.0–3.0» use rep schemes from *THE GIANT* by Geoff Neupert
(ChasingStrength.com). The program itself is not included.

## Regenerate icons
`node tools/make-icons.mjs` (writes `icons/*.png`).
