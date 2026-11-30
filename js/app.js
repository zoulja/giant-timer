// Entry point: owns state, wires UI events, runs the tick loop, fires signals.
import { calcSchedule, phaseAt, fmt, repsAt, totalReps, fmtReps } from './schedule.js';
import { PRESETS, presetById } from './presets.js';
import * as storage from './storage.js';
import * as timer from './timer.js';
import { unlockAudio, beep, vibrate, keepAwake } from './signals.js';
import * as ui from './ui.js';
import { makeEntry, flush } from './log.js';

const { $ } = ui;
let state = storage.load();
let manualIndex = -1; // row highlighted by tap when no run is active (not persisted)
let last = null;      // previous tick snapshot for edge-detecting signals: {key, at}
let done = null;      // done screen: {planned, sets} — sets actually done, editable before saving

const day = () => state.days[state.run ? state.run.dayIndex : state.activeDay];
const schedule = () => calcSchedule({ totalMin: state.totalMin, sets: day().sets, workSec: day().workSec });
const commit = () => { storage.save(state); render(); };

// ---------- signals ----------
const sBeep = (ms, f) => state.sound && beep(ms, f);
const sVibe = (p) => state.vibration && vibrate(p);

/** Fires sounds on phase/second edges. Skips edges if ticks were far apart (tab was in background / reload). */
function signals(p) {
  const now = Date.now();
  const cd = p.nextSetIn !== null && p.phase !== 'work' ? Math.ceil(p.nextSetIn) : 0;
  const key = `${p.phase}|${p.set}|${cd <= 3 ? cd : ''}`;
  const fresh = last && now - last.at < 1500;
  if (fresh && key !== last.key) {
    if (p.phase === 'work' && last.phase !== 'work') { sBeep(600, 1320); sVibe([200, 100, 200]); }
    else if (p.phase === 'rest' && last.phase === 'work') sBeep(150, 660);
    else if (p.phase === 'done') { sBeep(1200, 1320); sVibe([300, 100, 300, 100, 300]); }
    else if (cd >= 1 && cd <= 3) sBeep(120, 880);
  }
  last = { key, at: now, phase: p.phase };
}

// ---------- render ----------
function render() {
  const s = schedule();
  const run = state.run;
  const preset = presetById(state.presetId);
  $('week').textContent = preset.weeks ? `Неделя ${state.week} / ${preset.weeks}` : `Неделя ${state.week}`;
  document.querySelectorAll('#days button').forEach((b, i) => {
    b.classList.toggle('active', i === (run ? run.dayIndex : state.activeDay));
    b.disabled = !!run;
  });
  ui.renderSteppers($('controls'), { ...day(), reps: fmtReps(day().reps), totalMin: state.totalMin }, !!run);
  ui.renderList($('results'), s, day().reps);
  $('preset').value = state.presetId;
  $('preset').disabled = !!run;
  $('btn-week').textContent = state.progression === 'reps' ? 'Неделя выполнена (+1 повтор)' : 'Неделя выполнена';
  $('opt-sound').checked = state.sound;
  $('opt-vibration').checked = state.vibration;
  $('opt-weight').value = state.weight;
  $('opt-log-url').value = state.logUrl;
  $('outbox').hidden = !state.outbox.length;
  $('outbox-text').textContent = `Не отправлено в таблицу: ${state.outbox.length}`;
  $('btn-start').disabled = !!s.error;
  $('btn-week').disabled = !!run;
  tick();
}

function tick() {
  const s = schedule();
  const run = state.run;
  const sets = s.error ? 0 : s.starts.length;
  $('btn-start').hidden = !!run;
  $('btn-pause').hidden = $('btn-stop').hidden = !run;
  $('timer').classList.toggle('running', !!run);

  if (!run || s.error) {
    $('t-remaining').textContent = fmt(state.totalMin * 60);
    $('t-set').textContent = `${sets} подх. × ${fmtReps(day().reps)} повт. · ${state.weight} кг`;
    $('t-phase').textContent = s.error ? 'Подходы не помещаются' : 'Готов к старту';
    $('t-phase').className = 'phase';
    $('t-countdown').hidden = true;
    ui.markRows($('results'), manualIndex);
    return;
  }

  const p = phaseAt(s, timer.elapsedSec(run));
  $('btn-pause').textContent = run.pausedAt ? 'Продолжить' : 'Пауза';
  $('t-remaining').textContent = fmt(p.remaining);
  $('t-set').textContent = `Подход ${p.set + 1} / ${sets} · ${repsAt(day().reps, p.set)} повт. · ${state.weight} кг`;
  const label = { prep: 'Приготовиться', work: 'Работа', rest: 'Отдых', done: 'Готово' }[p.phase];
  $('t-phase').textContent = run.pausedAt ? `Пауза · ${label} ${fmt(p.phaseLeft)}` : `${label} ${fmt(p.phaseLeft)}`;
  $('t-phase').className = `phase ${p.phase}`;
  const cd = p.phase !== 'work' && p.nextSetIn !== null && p.nextSetIn <= 3 ? Math.ceil(p.nextSetIn) : 0;
  $('t-countdown').hidden = !cd || !!run.pausedAt;
  $('t-countdown').textContent = cd;
  ui.markRows($('results'), p.phase === 'prep' ? -1 : p.phase === 'done' ? sets : p.set);

  if (!run.pausedAt) signals(p);
  if (p.phase === 'done') finish(sets);
}

function finish(sets) {
  if (!$('done').hidden) return;
  keepAwake(false);
  done = { planned: sets, sets };
  renderDone();
  $('done').hidden = false;
}

function renderDone() {
  const reps = day().reps;
  const n = done.sets;
  $('done-text').textContent = Array.isArray(reps)
    ? `${n} подходов (лесенка ${fmtReps(reps)}) = ${totalReps(reps, n)} повторений`
    : `${n} подходов × ${reps} повторений = ${totalReps(reps, n)}`;
  $('done-sets').textContent = n;
  $('done-minus').disabled = n <= 1;
  $('done-plus').disabled = n >= done.planned;
  $('done-hint').textContent = state.logUrl ? '' : 'Ссылка на таблицу не указана: запись сохранится на телефоне';
}

function changeDoneSets(delta) {
  done.sets = Math.max(1, Math.min(done.planned, done.sets + delta));
  vibrate(8);
  renderDone();
}

/** Queues the finished workout for the sheet, closes the run, tries to send right away. */
function saveToSheet() {
  const run = state.run;
  state.outbox.push(makeEntry({
    startedAt: run.startedAt, week: state.week, dayIndex: run.dayIndex,
    reps: day().reps, sets: done.sets, weight: state.weight,
  }));
  reset();
  sendOutbox(true);
}

/** Delivers queued entries; `report` shows the result in the snackbar. */
async function sendOutbox(report) {
  if (!state.outbox.length) return;
  if (!state.logUrl) {
    if (report) ui.snackbar('Сохранено на телефоне. Укажите ссылку на скрипт в Настройках');
    return;
  }
  const ids = await flush(state.logUrl, state.outbox);
  if (ids.length) {
    state.outbox = state.outbox.filter((e) => !ids.includes(e.id));
    commit();
  }
  if (report) ui.snackbar(state.outbox.length ? 'Нет связи с таблицей — отправлю позже' : 'Записано в таблицу');
}

// ---------- actions ----------
function changeField(key, delta) {
  if (state.run) return;
  const f = ui.FIELDS.find((x) => x.key === key);
  const target = f.scope === 'day' ? state.days[state.activeDay] : state;
  const clamp = (x) => Math.max(f.min, Math.min(f.max, x + delta * f.step));
  // A ladder (array) shifts every rung by one step.
  const v = Array.isArray(target[key]) ? target[key].map(clamp) : clamp(target[key]);
  if (JSON.stringify(v) === JSON.stringify(target[key])) return;
  target[key] = v;
  manualIndex = -1;
  vibrate(8);
  commit();
}

function start() {
  unlockAudio();
  if (schedule().error) return;
  state.run = timer.createRun(state.activeDay);
  manualIndex = -1;
  last = { key: 'idle', at: Date.now(), phase: 'idle' }; // so the first "3" of the lead-in beeps
  keepAwake(true);
  commit();
}

function togglePause() {
  unlockAudio();
  const run = state.run;
  state.run = run.pausedAt ? timer.resume(run) : timer.pause(run);
  keepAwake(!state.run.pausedAt);
  last = null;
  commit();
}

async function stop() {
  const p = phaseAt(schedule(), timer.elapsedSec(state.run));
  if (p.phase !== 'done' && !(await ui.confirmDialog('Сбросить тренировку?', 'Сбросить'))) return;
  reset();
}

function reset() {
  state.run = null;
  $('done').hidden = true;
  keepAwake(false);
  commit();
}

const incReps = (r) => (Array.isArray(r) ? r.map((x) => x + 1) : r + 1);

/** Applies `mutate` to state, then offers a 5 s undo that keeps any workout run started meanwhile. */
function withUndo(text, mutate) {
  const snapshot = JSON.stringify(state);
  mutate();
  commit();
  ui.snackbar(text, () => {
    const run = state.run; // a workout may have been started within the undo window — keep it
    state = { ...JSON.parse(snapshot), run, outbox: state.outbox }; // log queue is not part of the undo
    commit();
  });
}

async function weekDone() {
  const addReps = state.progression === 'reps';
  const q = `Неделя ${state.week} выполнена?` + (addReps ? ' Повторения +1 во всех днях.' : '');
  if (!(await ui.confirmDialog(q, 'Да'))) return;
  const preset = presetById(state.presetId);
  const week = state.week + 1;
  const finished = preset.weeks && week > preset.weeks;
  const next = finished && preset.next ? ` Дальше: ${presetById(preset.next).name}` : '';
  const text = finished ? `${preset.name} пройдена.${next}` : `Неделя ${week}${addReps ? ', повторения +1' : ''}`;
  withUndo(text, () => {
    state.week = week;
    if (addReps) state.days.forEach((d) => { d.reps = incReps(d.reps); });
  });
}

async function applyPreset(id) {
  const p = presetById(id);
  const changesReps = !!p.reps;
  if (changesReps && !(await ui.confirmDialog(
    `Применить ${p.name}? Повторения всех дней заменятся, неделя станет 1. Подходы и время не изменятся.`, 'Применить'))) {
    render(); // restore <select> value
    return;
  }
  withUndo(`Программа: ${p.name}`, () => {
    state.presetId = p.id;
    state.progression = p.progression;
    if (changesReps) {
      state.week = 1;
      state.days.forEach((d, i) => { d.reps = structuredClone(p.reps[i]); });
    }
  });
}

// ---------- wiring ----------
$('preset').innerHTML = PRESETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('');
$('preset').onchange = (e) => applyPreset(e.target.value);
ui.buildSteppers($('controls'), changeField);
$('days').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-day]');
  if (!b || state.run) return;
  state.activeDay = +b.dataset.day;
  manualIndex = -1;
  commit();
});
$('results').addEventListener('click', (e) => {
  const row = e.target.closest('.result-item.interval');
  if (!row || state.run) return;
  const i = +row.dataset.index;
  manualIndex = manualIndex === i ? -1 : i;
  vibrate(15);
  tick();
});
$('btn-start').onclick = start;
$('btn-pause').onclick = togglePause;
$('btn-stop').onclick = stop;
$('btn-week').onclick = weekDone;
$('done-ok').onclick = reset;
$('done-save').onclick = saveToSheet;
$('done-minus').onclick = () => changeDoneSets(-1);
$('done-plus').onclick = () => changeDoneSets(+1);
$('opt-weight').onchange = (e) => {
  const v = parseFloat(e.target.value.replace(',', '.'));
  if (Number.isFinite(v) && v >= 0) state.weight = v;
  commit();
};
$('opt-log-url').onchange = (e) => { state.logUrl = e.target.value.trim(); commit(); sendOutbox(true); };
$('outbox-send').onclick = () => sendOutbox(true);
window.addEventListener('online', () => sendOutbox(false));
$('opt-sound').onchange = (e) => { state.sound = e.target.checked; unlockAudio(); commit(); };
$('opt-vibration').onchange = (e) => { state.vibration = e.target.checked; commit(); };
// After a reload mid-run there was no gesture yet: unlock audio on the first tap anywhere.
document.addEventListener('pointerdown', unlockAudio, { once: true });

if (state.run && !state.run.pausedAt) keepAwake(true);
render();
setInterval(() => { if (state.run) tick(); }, 250);
sendOutbox(false);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
