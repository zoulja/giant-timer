// Workout log to Google Sheets via the user's Apps Script web app (REQ-LOG-*).
// Entries wait in `state.outbox` until the script confirms them, so logging works offline.
import { totalReps } from './schedule.js';

/** Local date of epoch ms `t` as YYYY-MM-DD. */
export function isoDate(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** PURE: one sheet row. A ladder is sent as text "3-4-5"; `total` is exact even for a partial ladder. */
export function makeEntry({ startedAt, week, dayIndex, reps, sets, weight }) {
  return {
    id: `${startedAt}-${dayIndex}`, // idempotency key: the script ignores repeats
    date: isoDate(startedAt),
    week,
    day: dayIndex + 1,
    reps: Array.isArray(reps) ? reps.join('-') : reps,
    sets,
    total: totalReps(reps, sets),
    weight,
  };
}

/** Sends one entry; true when the script accepted it ("ok") or already had it ("dup"). */
async function send(url, entry) {
  try {
    // text/plain keeps it a CORS "simple request" (no preflight, which Apps Script cannot answer).
    const res = await fetch(url, { method: 'POST', body: JSON.stringify(entry), headers: { 'Content-Type': 'text/plain' } });
    const text = res.ok ? (await res.text()).trim() : '';
    return text === 'ok' || text === 'dup';
  } catch {
    return false;
  }
}

let busy = false;
/** Sends queued entries in order, stops at the first failure. Returns ids that were delivered. */
export async function flush(url, outbox) {
  const sent = [];
  if (busy || !url) return sent;
  busy = true;
  for (const e of outbox) {
    if (!(await send(url, e))) break;
    sent.push(e.id);
  }
  busy = false;
  return sent;
}
