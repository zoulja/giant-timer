// Timer engine over a persisted `run` object. Time = wall clock deltas, never accumulated ticks.
export const LEAD_IN_MS = 3000; // 3-2-1 before the first set

export function createRun(dayIndex, now = Date.now()) {
  return { dayIndex, startedAt: now + LEAD_IN_MS, pausedAt: null, pausedTotalMs: 0 };
}

/** Elapsed workout seconds (negative during lead-in). */
export function elapsedSec(run, now = Date.now()) {
  const end = run.pausedAt ?? now;
  return (end - run.startedAt - run.pausedTotalMs) / 1000;
}

export function pause(run, now = Date.now()) {
  return run.pausedAt ? run : { ...run, pausedAt: now };
}

export function resume(run, now = Date.now()) {
  if (!run.pausedAt) return run;
  return { ...run, pausedAt: null, pausedTotalMs: run.pausedTotalMs + (now - run.pausedAt) };
}
