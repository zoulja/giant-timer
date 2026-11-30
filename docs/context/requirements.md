# Requirements

Product: **Giant Timer** («Giant-таймер»), an offline PWA workout timer for Android Chrome.
Workout: in **30 min** do as many sets of **X reps** as planned. The program has 3 days/week,
each with its own X; X grows by 1 every week. The 30 min is split into equal intervals so the
**last set ends exactly at 00:00**.

## META: process and constraints
| ID | Requirement | Status |
|---|---|---|
| REQ-META-1 | Maintain context files under `docs/context/` sufficient to recreate the app; record every new requirement (incl. process ones) in structured form with an ID. | done |
| REQ-META-2 | Context files always match the code. Split them when large (policy in `INDEX.md`). | done |
| REQ-META-3 | Best-practice but balanced solutions: no tech for its own sake, low implementation token cost. | done |
| REQ-META-4 | All documentation, code comments, commit messages in English. UI language is Russian. | done |
| REQ-META-5 | Vanilla HTML/CSS/JS, ES modules, no build, no frameworks, no npm deps, no backend. | done |
| REQ-META-6 | All paths relative (`./…`); app will be hosted on GitHub Pages at `/giant-timer/`. | done |
| REQ-META-7 | Target: Chrome on Android, portrait. Desktop browser for development. | done |
| REQ-META-8 | No `alert`/`confirm`/`prompt`; no console errors. | done |
| REQ-META-9 | Dev tooling (serve, tests, icon generation) runs identically on Windows, Linux, macOS: Node-only scripts, no shell-specific commands, case-consistent lowercase paths, LF line endings (`.gitattributes`). | done |
| REQ-META-12 | Keep `docs/context/status.md` current (state, unverified items, next steps) so a new session can continue without the chat history. Communicate with the user in Russian. | done |
| REQ-META-11 | Product name is **Giant** everywhere: «Giant-таймер» (UI title, manifest name), short name «Giant», «Giant Timer» in docs, repo/sub-path `giant-timer`, storage key `giant-timer:v1`, cache `giant-vN`. No other product name may appear in code, docs or git history. | done |
| REQ-META-13 | Sources can be handed to another person who commits them to their own repo and hosts GitHub Pages: `docs/handoff.md` lists what to send (everything except `.local/`), how to pack it, and receiver setup (git, GitHub repo `giant-timer`, Pages). | done |
| REQ-META-14 | Repo `zoulja/giant-timer` (owner: the friend, user is a collaborator); this folder is its clone. Changes are committed and pushed straight to `main` (GitHub Pages redeploys from it), after tests pass and context is updated; push only with the user's OK in the session. | done |
| REQ-META-10 | One folder `.local/`, git-ignored: a local workspace for working with Claude and for sensitive files (source materials, copyrighted docs, personal data) that must never leave the machine. Claude may read it as reference but never commits it, never ships it, never copies its content verbatim into the repo, published artifacts or external services; only facts needed by requirements are extracted, with attribution. | done |

## SCHED: schedule math (logic is fixed, do not change)
| ID | Requirement | Status |
|---|---|---|
| REQ-SCHED-1 | `calcSchedule({totalMin, sets, workSec}) → {totalSec, workSec, rest, interval, starts[]} \| {error}` as a pure function in its own module (`js/schedule.js`). | done |
| REQ-SCHED-2 | `totalSec = totalMin*60`; `rest = sets>1 ? (totalSec − sets*workSec)/(sets−1) : 0`; `interval = workSec + rest`; `start_i = i*interval`, i = 0..sets−1. | done |
| REQ-SCHED-3 | If `sets*workSec > totalSec` → error «Подходы не помещаются в общее время»; Start disabled. | done |
| REQ-SCHED-4 | Start times displayed as **remaining timer value** (`totalSec − start_i`) in MM:SS, rounded to the second. Rest shown as `Xм Yс`. | done |
| REQ-SCHED-5 | Reference: 30 min / 10 sets / 40 s → 30:00, 26:44, 23:29 … last 00:40; rest 155.6 s = «2м 36с». | done |

## PROG: 3-day program and weeks
| ID | Requirement | Status |
|---|---|---|
| REQ-PROG-1 | Three days «День 1..3», each with own reps (X), sets, workSec. Total minutes shared (default 30). | done |
| REQ-PROG-2 | Day switcher: 3 segmented tabs on top; selected day persisted. | done |
| REQ-PROG-3 | Steppers show selected day's params. Bounds: reps 1–999 step 1; sets 1–50 step 1; workSec 5–300 step 5; totalMin 1–120 step 1. Tap = one step, hold (400 ms) = repeat every 90 ms. | done |
| REQ-PROG-4 | Show week number (starts at 1). | done |
| REQ-PROG-5 | Button «Неделя выполнена» → custom confirm modal → week += 1; if progression is `reps` (label «(+1 повтор)») also reps += 1 on all 3 days (every ladder rung +1). Sets/workSec never change automatically: the user sets them (progress may take several weeks). | done |
| REQ-PROG-6 | Snackbar with «Отменить» for 5 s after week-done reverts it (but keeps an active workout run). | done |
| REQ-PROG-7 | Day tabs, steppers, program picker and week-done are locked while a workout run exists. | done |
| REQ-PROG-8 | Reps per day is a number or a **ladder** (array, rungs cycle per set: 3,4,5,3,4,5…). Ladder shown as `3·4·5`; reps stepper shifts all rungs by 1. Ladder rows show their set's reps; timer shows current set's reps; done total is the sum. | done |

## PRESET: training programs
Source: "THE GIANT" (2022) by Geoff Neupert, ChasingStrength.com. PDF kept in `.local/` only.
Only the rep numbers (facts) are used.

| ID | Requirement | Status |
|---|---|---|
| REQ-PRESET-1 | «Программа» select above day tabs. Options: «Своя (+1 повтор в неделю)» (progression `reps`, original program) and GIANT presets (progression `none`, 4 weeks each). | done |
| REQ-PRESET-2 | Presets (reps day 1 / 2 / 3): GIANT 1.0 = 5/6/4; 1.1 = 6/8/7; 1.2 = 7/9/8; 2.0 = ladders 3,4,5 / 3,5,7 / 4,6,8; 3.0 (5RM) = 2/3/1. Next program: 1.0→1.1→1.2→2.0, 3.0→1.0. | done |
| REQ-PRESET-3 | Applying a GIANT preset: confirm modal → replaces reps of all days, week = 1, sets progression; **never** changes sets, workSec, totalMin. Undo snackbar 5 s. Choosing «Своя» only switches progression to `reps` (no value change, no confirm). | done |
| REQ-PRESET-4 | Week badge shows `Неделя N / 4` for presets. Week-done past week 4 shows «<name> пройдена. Дальше: <next>» in the snackbar. | done |

## TIMER: live workout
| ID | Requirement | Status |
|---|---|---|
| REQ-TIMER-1 | Timer panel: remaining workout time (MM:SS, large), «Подход N / M · X повт. · W кг» (idle: «M подх. × X повт. · W кг», W = working weight), phase («Приготовиться»/«Работа»/«Отдых»/«Готово») with countdown to phase end. | done |
| REQ-TIMER-2 | Buttons: Старт; Пауза/Продолжить; Сброс (confirm modal unless workout is finished). | done |
| REQ-TIMER-3 | Time from wall clock (`Date.now()`): store start moment and accumulated pause; never accumulate ticks. UI refresh every 250 ms. Correct after background/return. | done |
| REQ-TIMER-4 | 3 s lead-in before set 1 (run starts at `now + 3000`). | done |
| REQ-TIMER-5 | Current set row auto-highlighted (`.selected`), past rows `.done`. Manual row tap toggles highlight only when no run exists. | done |
| REQ-TIMER-6 | At end: «Готово!» modal with `sets × reps = total`, final signal, «Сделано подходов» mini-stepper (1..planned, default planned; total follows it), buttons «Закрыть» (resets) and «В таблицу» (REQ-LOG-2, then resets). | done |
| REQ-TIMER-7 | Run survives reload/tab kill (persisted `run`), continues from the right moment. | done |

## SIG: signals
| ID | Requirement | Status |
|---|---|---|
| REQ-SIG-1 | Before each set: big 3-2-1 overlay on the timer + short beep each second. | done |
| REQ-SIG-2 | Set start: long beep + `vibrate([200,100,200])`. Set end (rest start): one short beep. Workout end: long beep + vibration. | done |
| REQ-SIG-3 | Sound via Web Audio oscillator, no audio files. AudioContext created/resumed on a user gesture (Start, Resume, toggles, first tap after reload). | done |
| REQ-SIG-4 | Sound on/off and vibration on/off toggles in a settings section; persisted. | done |
| REQ-SIG-5 | Screen wake lock while running; re-request on `visibilitychange` when visible; release on pause/stop/finish; silently ignore if unsupported. | done |
| REQ-SIG-6 | Signals fire only on edges seen live (ticks < 1.5 s apart): no burst of stale beeps after background or reload. | done |

## STORE: persistence
| ID | Requirement | Status |
|---|---|---|
| REQ-STORE-1 | One `localStorage` key `giant-timer:v1`, JSON schema in `architecture.md`. | done |
| REQ-STORE-2 | Read/write in try/catch; invalid or broken data → defaults. Sequential migrations keyed by `version` (current: 3; v1→v2 adds `presetId: 'custom'`, `progression: 'reps'`; v2→v3 adds `weight: 20`, `logUrl: ''`, `outbox: []`). Key name stays `giant-timer:v1`. | done |

## LOG: workout log in Google Sheets
| ID | Requirement | Status |
|---|---|---|
| REQ-LOG-1 | Each saved workout becomes one row in the user's own Google Sheet: A date, B week, C day (1–3), D reps per set (ladder as text `3-4-5`), E sets done, F total reps (formula `D*E`; ladder: exact number), G weight kg, H formula `F*G`. Formats/dropdowns copied from the row above. | done |
| REQ-LOG-2 | Saving only by the «В таблицу» button on the done screen. Entry = run start date (local), current week, run day, day reps, sets done, weight. | done |
| REQ-LOG-3 | Transport: user's Apps Script web app (`docs/sheets-setup.md`); `fetch` POST JSON as `text/plain` (no CORS preflight); success = response `ok` or `dup`. No OAuth, no Google Cloud project. | done |
| REQ-LOG-4 | Offline-safe: entries go to persisted `outbox` first and are removed only after success; resend on load, on `online`, on URL change and by «Отправить» in settings («Не отправлено в таблицу: N»). Each entry has an `id`; the script ignores repeated ids (no duplicates on retry). | done |
| REQ-LOG-5 | Settings: «Рабочий вес, кг» (persisted in localStorage, default 20, changed rarely, shown in the timer panel per REQ-TIMER-1) and «Ссылка на скрипт Google-таблицы». The URL lives only in localStorage: never in code, docs or the repo (the repo is public). | done |
| REQ-LOG-6 | The script validates input (ISO date, numbers, ladder = digits and dashes) so the public URL cannot inject formulas; responds `bad` otherwise. Missing tab → responds `no sheet …` (entry stays queued). Declares `@OnlyCurrentDoc` so its OAuth scope covers only the bound spreadsheet. | done |

## PWA
| ID | Requirement | Status |
|---|---|---|
| REQ-PWA-1 | `manifest.webmanifest`: name «Giant-таймер», short_name «Giant», start_url/scope `./`, standalone, portrait, bg/theme `#121212`, icons 192, 512, maskable 512. | done |
| REQ-PWA-2 | `sw.js` at app root: precache all app files, cache-first, versioned cache `giant-vN`, delete old caches on activate. Registered via `./sw.js`. | done |
| REQ-PWA-3 | Bump cache version whenever shipped files change. | done |
| REQ-PWA-4 | Icons are committed PNGs (generated once by `tools/make-icons.mjs`, stopwatch on dark bg). | done |
| REQ-PWA-5 | Works offline after install (airplane mode). | done (verify on device) |

## UI
| ID | Requirement | Status |
|---|---|---|
| REQ-UI-1 | Keep the original prototype look (`.local/timer3.html`): dark theme (#121212 bg, #1e1e1e cards, #bb86fc accent, #03dac6 active, #cf6679 error), big 72 px steppers, rows with check circles. Max width 420 px. | done |

## Testing
| ID | Requirement | Status |
|---|---|---|
| REQ-TEST-1 | `tests/schedule.test.html` (browser) and Node runner `node tests/run.mjs` over `tests/schedule.test.js`: reference example, sets=1, overflow error, fractional rest, phase lookup, pause/resume, ladders, preset shape, storage migration/fallback. | done |

## Later (not in PoC)
| ID | Requirement | Status |
|---|---|---|
| REQ-LATER-1 | workSec from tempo: `workSec = reps*tempoSec (+margin)`; week-done then also grows workSec. | planned |
| REQ-LATER-2 | Workout log (date, day, X, sets done) + weekly progress chart. | dropped: replaced by REQ-LOG-* (log and chart live in the user's Google Sheet) |
| REQ-LATER-3 | Per-set schedule edits, custom day names, JSON export/import. | planned |
| REQ-LATER-4 | Native Android app if PWA background signals are insufficient. | planned |
| REQ-LATER-5 | Deploy: separate repo `giant-timer`, GitHub Pages from `main` root. | planned |
