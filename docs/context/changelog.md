# Changelog (requirements intake)

Newest first. Each entry: date, source, affected IDs.

## 2026-12-01 (setup guide)
- User: clear, short setup guide for the app ↔ sheet link → `docs/sheets-setup.md` rewritten (steps, per-device
  connection, script updates, troubleshooting), linked from README; script answers `no sheet` (REQ-LOG-6).

## 2026-12-01 (script formulas)
- Test row showed #ERROR! in F/H: `setValues` parses formulas in the sheet locale (ru needs `;`) →
  script writes `=D*E` / `=F*G` without separators (REQ-LOG-1).

## 2026-12-01 (script scope)
- Setup: Google asked for access to all spreadsheets → script declares `@OnlyCurrentDoc` (REQ-LOG-6).

## 2026-12-01 (repo workflow)
- User got collaborator access to the friend's repo; changes go straight to `main` → REQ-META-14.
  Local folder linked to `origin` (git init + fetch, working tree kept).

## 2026-12-01 (sheet log)
- User: save workout stats to a permanent place, ideally their existing Google Sheet (columns
  Дата, Неделя, День, Повторы, Подходов, Всего, Рабочий вес, Суммарный вес) → REQ-LOG-1..6, D-19, D-20,
  `docs/sheets-setup.md`. Weight is a setting (same kettlebell for months); saving by a button on the
  done screen. Ladders are low priority (user is on GIANT 1.2 for 2+ months): logged as text + exact
  total, no extra UI. REQ-LATER-2 dropped (log lives in the sheet, chart is the sheet's own).
- User + friend: weight stays an editable setting (not hardcoded) and is shown on the page → REQ-TIMER-1,
  REQ-LOG-5 (timer line «… · 20 кг»).

## 2026-11-30 (published)
- App published by the friend at https://zoulja.github.io/giant-timer/ (handoff steps 1–3 done).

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
