# Changelog (requirements intake)

Newest first. Each entry: date, source, affected IDs.

## 2026-11-30 (handoff to a friend)
- User: pass the sources to a friend who commits them to their own repo → REQ-META-13,
  `docs/handoff.md`; repo/Pages steps in `status.md` now done by the receiver.

## 2026-11-30 (handoff)
- User: make sure a new session has everything to continue → `status.md`, REQ-META-12.

## 2026-11-30 (naming)
- User: product name is Giant everywhere (UI, manifest, docs, repo `giant-timer`, storage key,
  cache) → REQ-META-11. Original spec and prototype `timer3.html` moved to `.local/`
  (not committed).

## 2026-11-30 (presets)
- User: training presets from "THE GIANT" PDF in `.local/` → REQ-PRESET-1..4, REQ-PROG-8 (ladders),
  D-15..D-18; storage schema v2 (REQ-STORE-2, D-17).
- User: sets are set manually, adding one per week isn't always possible → REQ-PROG-5 changed,
  D-14 (progression mode `reps` | `none`).
- User: names «GIANT 1.0 … 3.0», ladders implemented now.

## 2026-11-30
- Implemented PoC per the original spec (`.local/original-spec.md`): REQ-SCHED-*, REQ-PROG-*, REQ-TIMER-*, REQ-SIG-*,
  REQ-STORE-*, REQ-PWA-*, REQ-UI-1, REQ-TEST-1. Later items recorded as REQ-LATER-1..5 (planned).
- User: maintain structured, always-current context files that can recreate the app; record every
  new requirement; split files as the app grows → REQ-META-1, REQ-META-2.
- User: balanced best-practice solutions, no tech for its own sake, token-efficient → REQ-META-3.
- User: all documentation in English → REQ-META-4.
- User: build/dev must work on Windows, Linux and macOS, not only Windows → REQ-META-9, D-12
  (`tools/serve.mjs`, `tests/run.mjs`, `.gitattributes`).
- User: one folder for non-committable helper files + `.gitignore` → REQ-META-10, D-13 (`.local/`).
- User: `.local/` purpose = local workspace for Claude + keeping sensitive files from leaking → REQ-META-10 updated.
