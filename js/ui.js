// DOM helpers and widgets. No business logic: app.js owns state and passes data in.
import { fmt, fmtRest, repsAt } from './schedule.js';
import { vibrate } from './signals.js';

export const $ = (id) => document.getElementById(id);

/** Stepper fields. scope 'day' → days[activeDay][key], 'global' → state[key]. */
export const FIELDS = [
  { key: 'reps', label: 'Повторения (X)', step: 1, min: 1, max: 999, scope: 'day' },
  { key: 'sets', label: 'Количество подходов', step: 1, min: 1, max: 50, scope: 'day' },
  { key: 'workSec', label: 'Длительность подхода (сек)', step: 5, min: 5, max: 300, scope: 'day' },
  { key: 'totalMin', label: 'Общее время (мин)', step: 1, min: 1, max: 120, scope: 'global' },
];

/** Builds steppers into `container`; onChange(key, delta) is called on tap and on hold-repeat. */
export function buildSteppers(container, onChange) {
  container.innerHTML = FIELDS.map((f) => `
    <div class="control" data-key="${f.key}">
      <label>${f.label}</label>
      <div class="stepper">
        <button class="btn-minus" aria-label="Уменьшить">−</button>
        <div class="value"></div>
        <button class="btn-plus" aria-label="Увеличить">+</button>
      </div>
    </div>`).join('');
  container.querySelectorAll('.control').forEach((el) => {
    const key = el.dataset.key;
    bindHold(el.querySelector('.btn-minus'), () => onChange(key, -1));
    bindHold(el.querySelector('.btn-plus'), () => onChange(key, +1));
  });
}

function bindHold(btn, fire) {
  let hold = null, repeat = null;
  const stop = () => { clearTimeout(hold); clearInterval(repeat); hold = repeat = null; };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    fire();
    hold = setTimeout(() => { repeat = setInterval(fire, 90); }, 400);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btn.addEventListener(ev, stop));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

export function renderSteppers(container, values, disabled) {
  container.querySelectorAll('.control').forEach((el) => {
    el.querySelector('.value').textContent = values[el.dataset.key];
    el.querySelectorAll('button').forEach((b) => { b.disabled = disabled; });
  });
}

/** Schedule list. For ladders (reps array) each row also shows that set's reps. */
export function renderList(container, sched, reps) {
  if (sched.error) {
    container.innerHTML = `<div class="result-item error">Ошибка: ${sched.error}!</div>`;
    return;
  }
  container.innerHTML = sched.starts.map((st, i) => `
    <div class="result-item interval" data-index="${i}">
      <span><span class="check">✓</span>Старт ${i + 1}-го${Array.isArray(reps) ? ` · ${repsAt(reps, i)} повт.` : ''}:</span>
      <span>${fmt(sched.totalSec - st)}</span>
    </div>`).join('') +
    `<div class="result-item rest"><span>Отдых между подходами:</span><span>${fmtRest(sched.rest)}</span></div>`;
}

/** `current` = highlighted set index (-1 none); sets before it are marked done. */
export function markRows(container, current) {
  container.querySelectorAll('.result-item.interval').forEach((el) => {
    const i = +el.dataset.index;
    el.classList.toggle('selected', i === current);
    el.classList.toggle('done', current !== -1 && i < current);
  });
}

/** Promise-based confirm dialog (never window.confirm). */
export function confirmDialog(text, okLabel = 'OK') {
  const modal = $('modal');
  $('modal-text').textContent = text;
  $('modal-ok').textContent = okLabel;
  modal.hidden = false;
  return new Promise((resolve) => {
    const close = (v) => {
      modal.hidden = true;
      $('modal-ok').onclick = $('modal-cancel').onclick = null;
      resolve(v);
    };
    $('modal-ok').onclick = () => close(true);
    $('modal-cancel').onclick = () => close(false);
  });
}

let snackTimer = null;
/** Shows a snackbar for `ms`; with `onUndo` it also offers an "Отменить" action. */
export function snackbar(text, onUndo = null, ms = 5000) {
  const bar = $('snackbar');
  $('snack-text').textContent = text;
  $('snack-undo').hidden = !onUndo;
  bar.hidden = false;
  clearTimeout(snackTimer);
  const hide = () => { bar.hidden = true; $('snack-undo').onclick = null; };
  $('snack-undo').onclick = () => { clearTimeout(snackTimer); hide(); vibrate(15); onUndo(); };
  snackTimer = setTimeout(hide, ms);
}
