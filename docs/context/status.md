# Status and next steps

Snapshot of work in progress for handoff between sessions. Update when an item changes; delete
items once done (their history lives in `changelog.md`).

_Last updated: 2026-11-30._

## State
- PoC + presets implemented; `node tests/run.mjs` passes.
- No git repository yet (`git init` not done).
- **Not verified in a real browser** (no browser automation was available): UI rendering, sound,
  vibration, wake lock, SW install/offline. Only static checks done (tests, `node --check`,
  all precached files served with 200).

## Next steps (agreed with the user)
0. Sources are being handed to a friend who will own the repo: steps 1–3 are done by the friend
   per `docs/handoff.md` (zip without `.local/`), with `<user>` = the friend's GitHub account.
1. `git init`, branch `main`, first commit (`.local/` must stay ignored — verify with `git status`).
2. User creates a **public** GitHub repo `giant-timer` (no `gh` CLI on the user's machine), then
   `git remote add origin https://github.com/<user>/giant-timer.git` + `git push -u origin main`
   (push only with the user's explicit OK).
3. Settings → Pages → Deploy from branch `main`, `/ (root)`. App URL:
   `https://<user>.github.io/giant-timer/`. The user's main site `https://<user>.github.io/` must not
   change — a project repo guarantees that.
4. Install on Android: Chrome → ⋮ → «Установить приложение». Then run acceptance checks on device:
   signals, wake lock, background/reload correctness, airplane-mode launch (REQ-PWA-5).
5. Manual browser pass over the UI (preset apply/undo, ladders, week done, done screen).
