# Handoff: moving the sources into another person's repository

How to pass Giant Timer to someone who will own the git repo and GitHub Pages site (REQ-META-13).

## 1. What to send (sender)

Send the whole project folder **except `.local/`** as one zip:

| Send | Do NOT send |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest`, `css/`, `js/`, `icons/` (the app) | `.local/` (copyrighted PDF, original spec and prototype; REQ-META-10) |
| `tests/`, `tools/` (dev scripts) | `.claude/settings.local.json`, OS junk (`Thumbs.db`, `.DS_Store`) |
| `docs/` (context files: source of truth), `CLAUDE.md`, `README.md` | |
| `.gitignore`, `.gitattributes` (hidden files, easy to lose) | |

Make the zip with the built-in `tar` (Windows 10+, Linux, macOS), run from the folder **above** the project:

```sh
tar -a -c -f giant-timer.zip --exclude=giant-timer/.local giant-timer
```

Check before sending: `tar -t -f giant-timer.zip`. The list must not contain `.local`,
must contain `.gitignore` and `.gitattributes`.

## 2. Setup (receiver)

Requirements: [Git](https://git-scm.com/), a GitHub account. [Node.js](https://nodejs.org/) 18+
is optional (tests and local server only).

1. Unpack so the folder is named `giant-timer` and `index.html` is directly inside it.
2. Optional check: `node tests/run.mjs` (must print all passed, exit code 0).
3. Create the local repo:
   ```sh
   cd giant-timer
   git init -b main
   git add .
   git status          # must NOT list .local/; must list .gitignore and .gitattributes
   git commit -m "Initial commit: Giant Timer PWA"
   ```
   `.gitattributes` forces LF line endings; "CRLF will be replaced by LF" warnings on Windows are expected.
4. On GitHub: **New repository** → name `giant-timer` (REQ-META-11), **Public** (free Pages),
   **do not** add README, .gitignore or license (the repo must be empty, otherwise push is rejected).
5. Push (replace `<user>` with the GitHub username):
   ```sh
   git remote add origin https://github.com/<user>/giant-timer.git
   git push -u origin main
   ```
6. Enable Pages: repo **Settings → Pages → Build and deployment → Source: Deploy from a branch →
   Branch `main`, folder `/ (root)` → Save**. After 1–2 minutes the app is at
   `https://<user>.github.io/giant-timer/`. All paths are relative, so no config is needed; a
   project repo does not affect the user's main site `https://<user>.github.io/`.
7. Install on Android: open the URL in Chrome → ⋮ → «Установить приложение» / «Добавить на главный экран».

## 3. Working on the code afterwards

- Read `CLAUDE.md` and `docs/context/INDEX.md` first; with Claude Code they are loaded automatically.
- `.local/` is not part of the handoff. Context files in `docs/context/` replace it fully
  (they win over the original inputs anyway). Create your own empty `.local/` if needed: it stays git-ignored.
- On every release bump `CACHE` in `sw.js` (`giant-vN`), otherwise installed phones keep the old version.
- Local run: `node tools/serve.mjs` → http://localhost:8000/.

## 4. Later changes from the original author

Preferred: the repo owner adds the author as a collaborator (Settings → Collaborators); the author
clones the repo and works there with normal commits. Fallback: the author sends a new zip (same
rules as section 1); the receiver deletes everything in the repo folder except `.git/`, unpacks the
new files over it, checks `git status`/`git diff`, and commits.
