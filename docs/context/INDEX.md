# Context index

Context files describe **what** the app must do and **how** it is built, so the app can be
recreated from them alone. They are kept in sync with the code (see `/CLAUDE.md`).

| File | Contents | Read when |
|---|---|---|
| [requirements.md](requirements.md) | All requirements with stable IDs and status | Always |
| [architecture.md](architecture.md) | Modules, data model, algorithms, invariants | Changing code |
| [decisions.md](decisions.md) | ADR-lite log of non-obvious choices | Before reversing a choice |
| [changelog.md](changelog.md) | Dated log of requirement intake and changes | Tracing why something exists |
| [status.md](status.md) | Current state, unverified items, agreed next steps | Starting a session |

Inputs (historical, not maintained, not committed): original Russian spec
`.local/original-spec.md` and original single-page prototype `.local/timer3.html`. If they conflict with context files, the
context files win.

## Requirement IDs
`REQ-<AREA>-<n>`, never reused or renumbered. Areas: `META` (process), `SCHED`, `PROG`,
`TIMER`, `SIG`, `STORE`, `PWA`, `UI`, `PRESET`, `LOG`, `TEST`, `LATER`. Status: `done` | `planned` | `dropped` (keep dropped items,
with reason).

## Split policy (when the app grows)
- A context file over ~300 lines is split by area into a folder of the same name, e.g.
  `requirements/` → `timer.md`, `pwa.md`, … with a short `README.md` listing them.
- A new feature area of meaningful size gets its own file (`requirements/<area>.md`,
  `architecture/<area>.md`) instead of growing a shared one.
- `INDEX.md` always lists every context file, so an agent loads only what the task needs.
