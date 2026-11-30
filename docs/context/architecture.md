# Architecture

Static PWA, no build. `index.html` loads `js/app.js` as an ES module; everything else is imported.

## Files
```
index.html            markup: header+week badge, day tabs, timer panel, #controls (steppers built by JS),
                      #results list, week-done button, settings toggles, #modal, #done, #snackbar
css/style.css         all styles (prototype base + timer panel, tabs, modal, snackbar)
js/schedule.js        PURE: calcSchedule, phaseAt, fmt (MM:SS), fmtRest (Xм Yс), repsAt, totalReps, fmtReps
js/timer.js           PURE: createRun, elapsedSec, pause, resume (operate on `run` object)
js/storage.js         load/save/defaults, pure parse(raw) with validation + MIGRATIONS, key giant-timer:v1
js/signals.js         beep (Web Audio), vibrate, keepAwake (wake lock), unlockAudio
js/log.js             makeEntry (PURE: one sheet row), flush(url, outbox) → delivered ids (fetch)
js/presets.js         PRESETS list {id, name, progression, weeks, next, reps[3]}, presetById, CUSTOM
js/ui.js              DOM widgets: FIELDS config, steppers w/ hold-repeat, list render, markRows,
                      confirmDialog (Promise), snackbar(text, onUndo)
js/app.js             state owner: render(), tick() every 250 ms, signals(), actions, event wiring,
                      SW registration
sw.js                 precache FILES, cache-first, CACHE = 'giant-vN'
manifest.webmanifest  PWA manifest
icons/*.png           192, 512, maskable-512 (maskable content scaled 0.75 into safe zone)
tools/make-icons.mjs  dev-only zero-dep PNG generator (node + zlib), writes relative to script location
tools/serve.mjs       dev-only zero-dep static server (correct MIME for .webmanifest), port arg, default 8000
tests/schedule.test.js   test cases, `run(log) → bool`; schedule.test.html runs them in browser
tests/run.mjs         Node runner, exit code 1 on failure
.gitattributes        LF everywhere, PNG binary
docs/sheets-setup.md  Apps Script code + user setup for the Sheets log (REQ-LOG-*)
docs/handoff.md       what to send and how a receiver sets up repo + Pages (REQ-META-13)
.gitignore            ignores .local/ and OS junk
.local/               git-ignored local workspace for Claude + sensitive/source files, never shipped
```
Dependency direction: `app → ui, timer, schedule, storage, signals, presets, log`; `log → schedule`; `ui → schedule, signals`.
Pure modules (`schedule`, `timer`, `presets`, `storage.parse`, `log.makeEntry`) have no DOM access and are testable in Node.

## State (persisted as-is)
```json
{
  "version": 3, "totalMin": 30, "week": 1, "activeDay": 0,
  "presetId": "custom", "progression": "reps",
  "days": [
    { "name": "День 1", "reps": 5, "sets": 10, "workSec": 40 },
    { "name": "День 2", "reps": 4, "sets": 12, "workSec": 35 },
    { "name": "День 3", "reps": 6, "sets": 9,  "workSec": 45 }
  ],
  "sound": true, "vibration": true,
  "run": null,
  "weight": 20, "logUrl": "", "outbox": []
}
```
`days[].reps` is a number or a non-empty number array (ladder). `progression`: `reps` | `none`.
`presetId` is any id from `presets.js` (unknown → treated as custom).
`run = {dayIndex, startedAt, pausedAt, pausedTotalMs}`, all epoch ms (`Date.now()`, because
`performance.now()` does not survive reloads). `startedAt` is in the future by 3000 ms at creation
(lead-in). Non-persisted: `manualIndex` (tapped row), `last` (signal edge snapshot), `done`
(`{planned, sets}` of the open done screen).
`outbox[]` entry: `{id: "<startedAt>-<dayIndex>", date: "YYYY-MM-DD", week, day: 1..3, reps: number|"3-4-5", sets, total, weight}`.
Validation (after migration): version match, numeric totalMin/week, valid progression, exactly 3 days
with reps (number|array) and numeric sets/workSec, numeric weight, string logUrl, array outbox;
otherwise defaults. `activeDay` clamped to 0..2.

## Algorithms
- `elapsedSec(run, now) = ((pausedAt ?? now) − startedAt − pausedTotalMs) / 1000` (negative = lead-in).
- `resume`: `pausedTotalMs += now − pausedAt; pausedAt = null`.
- `phaseAt(s, t)`:
  - `t < 0` → `prep`, set 0, `phaseLeft = nextSetIn = −t`.
  - `t ≥ totalSec` → `done`.
  - else `i = min(n−1, floor(t/interval + 1e-9))`; `within = t − starts[i]`;
    `within < workSec` → `work` (phaseLeft = workSec − within) else `rest` (phaseLeft to next start
    or to totalSec). `nextSetIn = starts[i+1] − t` or null for the last set. `remaining = totalSec − t`.
- Countdown digit `cd = ceil(nextSetIn)` when phase ≠ work and nextSetIn ≤ 3 → overlay `#t-countdown`.
- Signal edges (`app.signals`): key = `phase|set|cd(if ≤3)`. On key change, and only if the previous
  tick was < 1500 ms ago: →work: long beep 600 ms 1320 Hz + vibrate [200,100,200]; work→rest: 150 ms
  660 Hz; →done: 1200 ms beep + vibrate; cd 3/2/1: 120 ms 880 Hz. `start()` seeds `last` so the first
  lead-in "3" beeps. Signals suppressed while paused.
- Ladder: `repsAt(reps, i) = reps[i % len]`; total = sum over sets.
- Undo (`withUndo(text, mutate)`): JSON snapshot before mutate; undo restores it but keeps the current
  `run`. Used by week-done and preset apply.
- Highlighted row while running: prep → none; work/rest → current set; done → all done.
- Sheet log: «В таблицу» → push `makeEntry` to `outbox`, reset run, `sendOutbox(true)`. `flush` POSTs
  entries in order (`text/plain` JSON), stops at the first failure, returns delivered ids; app removes
  them and snackbars «Записано в таблицу» / «Нет связи…». Undo snapshots never restore `outbox`.
- Wake lock: `keepAwake(true)` on start/resume and on load with an unpaused run; `false` on
  pause/reset/finish. Module re-acquires on `visibilitychange` if still wanted.

## Invariants
- Schedule params cannot change while `run` exists (UI locked), so a run's schedule is stable.
- Day used during a run is `run.dayIndex`, not `activeDay`.
- Every shipped file is listed in `sw.js` `FILES`.
