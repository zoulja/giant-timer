// Pure schedule math. No DOM, no state. See docs/context/requirements.md (REQ-SCHED-*).

/**
 * @param {{totalMin:number, sets:number, workSec:number}} p
 * @returns {{totalSec:number, workSec:number, rest:number, interval:number, starts:number[]} | {error:string}}
 */
export function calcSchedule({ totalMin, sets, workSec }) {
  const totalSec = totalMin * 60;
  if (sets * workSec > totalSec) return { error: 'Подходы не помещаются в общее время' };
  const rest = sets > 1 ? (totalSec - sets * workSec) / (sets - 1) : 0;
  const interval = workSec + rest;
  const starts = Array.from({ length: sets }, (_, i) => i * interval);
  return { totalSec, workSec, rest, interval, starts };
}

/**
 * Workout state at elapsed second `t` (t < 0 means lead-in before the first set).
 * phase: 'prep' | 'work' | 'rest' | 'done'
 * phaseLeft: seconds until the phase ends; nextSetIn: seconds until next set start (or null).
 */
export function phaseAt(s, t) {
  const n = s.starts.length;
  if (t < 0) return { phase: 'prep', set: 0, phaseLeft: -t, nextSetIn: -t, remaining: s.totalSec };
  if (t >= s.totalSec) return { phase: 'done', set: n - 1, phaseLeft: 0, nextSetIn: null, remaining: 0 };
  const i = Math.min(n - 1, Math.floor(t / s.interval + 1e-9));
  const within = t - s.starts[i];
  const nextStart = i + 1 < n ? s.starts[i + 1] : null;
  const remaining = s.totalSec - t;
  if (within < s.workSec) {
    return { phase: 'work', set: i, phaseLeft: s.workSec - within, nextSetIn: nextStart === null ? null : nextStart - t, remaining };
  }
  const restEnd = nextStart ?? s.totalSec;
  return { phase: 'rest', set: i, phaseLeft: restEnd - t, nextSetIn: nextStart === null ? null : nextStart - t, remaining };
}

/** Reps for set `i`: `reps` is a number or a ladder array whose rungs cycle. */
export const repsAt = (reps, i) => (Array.isArray(reps) ? reps[i % reps.length] : reps);

/** Total reps over `sets` sets. */
export function totalReps(reps, sets) {
  let sum = 0;
  for (let i = 0; i < sets; i++) sum += repsAt(reps, i);
  return sum;
}

/** Reps for display: 5 → "5", [3,4,5] → "3·4·5". */
export const fmtReps = (reps) => (Array.isArray(reps) ? reps.join('·') : String(reps));

/** Seconds → "MM:SS", rounded to the nearest second. */
export function fmt(sec) {
  const r = Math.max(0, Math.round(sec));
  return `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`;
}

/** Seconds → "Xм Yс", rounded to the nearest second. */
export function fmtRest(sec) {
  const r = Math.round(sec);
  return `${Math.floor(r / 60)}м ${r % 60}с`;
}
