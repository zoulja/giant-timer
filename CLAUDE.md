# Giant Timer: agent instructions

Read `docs/context/INDEX.md` and `docs/context/status.md` first. Talk to the user in **Russian**. The context files there are the **source of truth** for
requirements and design. They must be detailed enough to rebuild the app from scratch.

## Hard rules
- **Every new or changed requirement** (including process rules like this one) goes into
  `docs/context/requirements.md` with a stable ID, plus a line in `docs/context/changelog.md`.
- **Context matches code, always.** Any change to code updates the affected context file in the
  same change; any change to context that implies code is implemented, or marked `status: planned`.
- Non-obvious design choices go to `docs/context/decisions.md` (short ADR entries).
- All documentation, code comments and commit messages are in **English**. The app UI stays Russian.
- Balance: follow common best practice, but no tech for its own sake. No build step, no npm deps,
  no frameworks. Prefer the smallest solution that meets the requirement; keep token cost low.
- Cross-platform dev tooling (Windows, Linux, macOS): only Node scripts (`node tools/*.mjs`,
  `node tests/run.mjs`), no shell-specific scripts, lowercase file names, LF line endings.
- `.local/` is a git-ignored local workspace for Claude and sensitive files. Read it as reference only:
  never commit, ship (`sw.js`), publish, or send its content anywhere; never copy it verbatim into the
  repo — extract only needed facts, with attribution.

## Change checklist
1. Bump `CACHE` in `sw.js` (`giant-vN`) when any shipped file changes; keep its `FILES` list complete.
2. Run tests: `node tests/run.mjs`.
3. Keep all paths relative (`./…`): the app is served from the `/giant-timer/` sub-path.
4. Update context files (see Hard rules), incl. `status.md` when state or next steps change. Split a context file per the policy in `INDEX.md`.
5. Commit (English message) and push to `main` of `origin` only with the user's OK (REQ-META-14); Pages redeploys.
