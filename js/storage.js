// Persistence: single localStorage key, defaults, versioned migration.
export const KEY = 'giant-timer:v1'; // key kept stable; schema version lives in `version`
export const VERSION = 3;

export function defaults() {
  return {
    version: VERSION,
    totalMin: 30,
    week: 1,
    activeDay: 0,
    presetId: 'custom',   // see presets.js
    progression: 'reps',  // 'reps' = week done adds +1 rep; 'none' = week counter only
    days: [
      { name: 'День 1', reps: 5, sets: 10, workSec: 40 },
      { name: 'День 2', reps: 4, sets: 12, workSec: 35 },
      { name: 'День 3', reps: 6, sets: 9, workSec: 45 },
    ],
    sound: true,
    vibration: true,
    run: null, // {dayIndex, startedAt, pausedAt, pausedTotalMs} — epoch ms (Date.now)
    weight: 20,  // kg, sent with every log entry
    logUrl: '',  // user's Apps Script web app URL (REQ-LOG-*); stays on the device
    outbox: [],  // log entries not yet confirmed by the script (see log.js)
  };
}

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isReps = (r) => isNum(r) || (Array.isArray(r) && r.length > 0 && r.every(isNum));

function valid(s) {
  return s && s.version === VERSION && isNum(s.totalMin) && isNum(s.week) &&
    Array.isArray(s.days) && s.days.length === 3 &&
    ['reps', 'none'].includes(s.progression) && isNum(s.weight) &&
    typeof s.logUrl === 'string' && Array.isArray(s.outbox) &&
    s.days.every((d) => d && isReps(d.reps) && isNum(d.sets) && isNum(d.workSec));
}

// MIGRATIONS[n] upgrades schema n → n+1.
const MIGRATIONS = {
  1: (s) => ({ ...s, version: 2, presetId: 'custom', progression: 'reps' }),
  2: (s) => ({ ...s, version: 3, weight: 20, logUrl: '', outbox: [] }),
};

function migrate(s) {
  while (s && s.version < VERSION && MIGRATIONS[s.version]) s = MIGRATIONS[s.version](s);
  return s;
}

export function load() {
  try {
    return parse(localStorage.getItem(KEY));
  } catch {
    return defaults();
  }
}

/** Raw JSON string (or null) → valid state; pure, so it is testable without localStorage. */
export function parse(raw) {
  try {
    if (!raw) return defaults();
    const s = migrate(JSON.parse(raw));
    if (!valid(s)) return defaults();
    const d = defaults();
    return { ...d, ...s, activeDay: Math.min(2, Math.max(0, s.activeDay | 0)) };
  } catch {
    return defaults();
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or disabled — ignore */
  }
}
