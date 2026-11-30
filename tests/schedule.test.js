// Test cases for pure modules. Runs in the browser (schedule.test.html) and in Node (`node tests/run.mjs`).
import { calcSchedule, phaseAt, fmt, fmtRest, repsAt, totalReps, fmtReps } from '../js/schedule.js';
import { PRESETS } from '../js/presets.js';
import { parse, VERSION } from '../js/storage.js';
import { createRun, elapsedSec, pause, resume } from '../js/timer.js';
import { makeEntry } from '../js/log.js';

export function run(log) {
  let fail = 0;
  const ok = (cond, name) => { if (!cond) fail++; log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };
  const near = (a, b) => Math.abs(a - b) < 1e-6;

  // 1. Reference example from the original prototype: 30 min / 10 sets / 40 s
  const s = calcSchedule({ totalMin: 30, sets: 10, workSec: 40 });
  const shown = s.starts.map((t) => fmt(s.totalSec - t));
  ok(shown[0] === '30:00' && shown[1] === '26:44' && shown[2] === '23:29', `first starts ${shown.slice(0, 3)}`);
  ok(shown[9] === '00:40', `last start ${shown[9]}`);
  ok(near(s.rest, 1400 / 9) && fmtRest(s.rest) === '2м 36с', `rest ${s.rest.toFixed(1)} → ${fmtRest(s.rest)}`);
  ok(near(s.starts[9] + 40, 1800), 'last set ends exactly at total');

  // 2. sets = 1
  const one = calcSchedule({ totalMin: 30, sets: 1, workSec: 40 });
  ok(one.rest === 0 && one.starts.length === 1 && one.starts[0] === 0, 'sets=1 → rest 0, single start at 0');

  // 3. Overflow
  ok(!!calcSchedule({ totalMin: 1, sets: 2, workSec: 35 }).error, 'overflow → error');
  ok(!calcSchedule({ totalMin: 1, sets: 2, workSec: 30 }).error, 'exact fit → no error');

  // 4. Fractional rest
  const fr = calcSchedule({ totalMin: 10, sets: 7, workSec: 45 });
  ok(near(fr.rest, (600 - 315) / 6) && !Number.isInteger(fr.rest), `fractional rest ${fr.rest}`);

  // 5. phaseAt
  ok(phaseAt(s, -2).phase === 'prep', 'prep before start');
  ok(phaseAt(s, 0).phase === 'work' && phaseAt(s, 0).set === 0, 'work at t=0');
  ok(phaseAt(s, 41).phase === 'rest' && near(phaseAt(s, 41).phaseLeft, s.interval - 41), 'rest after first set');
  ok(phaseAt(s, s.starts[3] + 1).set === 3, 'set index mid-workout');
  ok(phaseAt(s, 1800).phase === 'done', 'done at end');
  ok(phaseAt(s, 1799).phase === 'work' && phaseAt(s, 1799).set === 9, 'last set runs to the end');

  // 6. Timer engine (pause doesn't advance time)
  let r = createRun(0, 0);
  ok(elapsedSec(r, 0) === -3, 'lead-in 3 s');
  r = pause(r, 13000);
  ok(elapsedSec(r, 99000) === 10, 'paused time frozen');
  r = resume(r, 20000);
  ok(elapsedSec(r, 21000) === 11, 'resume without jump');

  // 7. Reps and ladders
  ok(repsAt(5, 7) === 5 && totalReps(5, 10) === 50, 'plain reps');
  ok(repsAt([3, 4, 5], 4) === 4 && totalReps([3, 4, 5], 7) === 3 + 4 + 5 + 3 + 4 + 5 + 3, 'ladder cycles');
  ok(fmtReps([3, 5, 7]) === '3·5·7', 'ladder display');

  // 8. Presets: every non-custom preset defines reps for 3 days
  ok(PRESETS.filter((p) => p.reps).every((p) => p.reps.length === 3 && p.progression === 'none'), 'presets shape');

  // 9. Storage: v1 → v2 migration, broken data → defaults
  const v1 = { version: 1, totalMin: 30, week: 3, activeDay: 1, sound: true, vibration: true, run: null,
    days: [{ reps: 7, sets: 10, workSec: 40 }, { reps: 6, sets: 12, workSec: 35 }, { reps: 8, sets: 9, workSec: 45 }] };
  const m = parse(JSON.stringify(v1));
  ok(m.version === VERSION && m.week === 3 && m.progression === 'reps' && m.presetId === 'custom', 'migrate v1 → v2');
  const v2 = { ...v1, version: 2, presetId: 'custom', progression: 'reps' };
  const m3 = parse(JSON.stringify(v2));
  ok(m3.week === 3 && m3.weight === 20 && m3.logUrl === '' && m3.outbox.length === 0, 'migrate v2 → v3 (log fields)');
  ok(parse('{broken').week === 1 && parse(null).version === VERSION, 'broken/missing → defaults');

  // 10. Sheet log entry
  const t0 = new Date(2026, 10, 30, 7, 15).getTime();
  const e = makeEntry({ startedAt: t0, week: 2, dayIndex: 0, reps: 7, sets: 17, weight: 20 });
  ok(e.date === '2026-11-30' && e.day === 1 && e.reps === 7 && e.sets === 17 && e.total === 119 && e.weight === 20, 'log entry, plain reps');
  const l = makeEntry({ startedAt: t0, week: 1, dayIndex: 2, reps: [3, 4, 5], sets: 7, weight: 20 });
  ok(l.reps === '3-4-5' && l.total === 27 && l.id !== e.id, 'log entry, partial ladder total is exact');

  log(fail ? `${fail} FAILED` : 'ALL PASSED');
  return fail === 0;
}
