# Status and next steps

Snapshot of work in progress for handoff between sessions. Update when an item changes; delete
items once done (their history lives in `changelog.md`).

_Last updated: 2026-12-01._

## State
- PoC + presets + Google Sheets log (REQ-LOG-*) implemented; `node tests/run.mjs` passes.
- **Published** by the friend (repo owner) on GitHub Pages: https://zoulja.github.io/giant-timer/
  Repo https://github.com/zoulja/giant-timer (owner: the friend; the user is a collaborator).
- This folder is a clone of it (`origin/main`); work flow per REQ-META-14 (commit + push to `main`,
  Pages redeploys). Sheet log (`giant-v3`) pushed 2026-12-01.
- Desktop Chrome check (2026-12-01, local server): done screen with sets stepper, «В таблицу» →
  outbox on failure («Не отправлено: 1») → resend success with a mocked `ok`; no console errors.
- **Not verified on a device**: sound, vibration, wake lock, SW install/offline.

## Next steps (agreed with the user)
0. Sheet log: user sets up the Apps Script per
   `docs/sheets-setup.md` (tab `Giant`), pastes the URL into settings, saves a test workout, checks:
   row lands inside the sheet's table, date/dropdowns/formulas F,H correct, no duplicate on retry.
   Not yet tested against a real Apps Script (reading the CORS response is expected to work).
1. Install on Android: Chrome → ⋮ → «Установить приложение». Then run acceptance checks on device:
   signals, wake lock, background/reload correctness, airplane-mode launch (REQ-PWA-5).
2. Manual browser pass over the UI (preset apply/undo, ladders, week done, done screen).
