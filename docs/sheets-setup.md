# Google Sheets log: setup guide (REQ-LOG-*)

After a workout, the «В таблицу» button on the «Готово!» screen adds one row to **your own** Google
Sheet. The link goes through a small script attached to the sheet (Google Apps Script). Setup takes
about 10 minutes and is done once per sheet; after that, each device only needs the link.

Menu names below are as in Russian-language Google (English in parentheses).

## 1. Prepare the sheet
1. Create a Google Sheet (or use an existing one). Name the tab at the bottom **`Giant`**.
2. Put headers in row 1, columns A–H, in exactly this order (the script writes by position):

   | A | B | C | D | E | F | G | H |
   |---|---|---|---|---|---|---|---|
   | Дата | Неделя | День | Повторы | Подходов | Всего повторений | Рабочий вес (кг) | Суммарный вес (кг) |

   The script fills A–E and G; F (`=D*E`) and H (`=F*G`) are formulas it writes itself. A ladder
   (e.g. GIANT 2.0) goes into D as text `3-4-5`, with the exact total as a number in F.
   Each new row copies the formatting of the row above it.

## 2. Add the script
1. If the sheet shows «Только просмотр» (View only), switch to **Редактирование** (Editing).
2. **Расширения → Apps Script** (Extensions → Apps Script).
3. In the editor, select all (Ctrl+A) and replace it with the [script](#script) below. Save (Ctrl+S).

## 3. Publish it as a web app
1. **Развернуть → Новое развертывание** (Deploy → New deployment) → gear icon → **Веб-приложение** (Web app).
2. **Запуск от имени** (Execute as): **Я** (Me). **У кого есть доступ** (Who has access): **Все** (Anyone).
   Not «Все, у кого есть аккаунт Google»: with that the timer cannot write.
3. **Развернуть** (Deploy) → **Предоставить доступ** (Authorize access) → choose your account.
4. «Google hasn't verified this app» is expected for a personal script whose developer is you:
   **Advanced → Go to … (unsafe) → Allow**. The script asks access to **this sheet only**.
5. Copy the **web app URL** (`https://script.google.com/macros/s/…/exec`).

Keep the URL private: anyone who has it can add rows to the sheet (but not read it). Do not post it
in chats or commit it.

## 4. Connect the timer
On each device you train with (phone, installed app, computer — each keeps its own settings):
1. Open the timer → **Настройки** → paste the URL into «Ссылка на скрипт Google-таблицы».
2. Check «Рабочий вес, кг».
3. Test (optional, on a computer so the phone's program stays intact): «Общее время» 1, «Количество
   подходов» 1, «Длительность подхода» 5 → **Старт** → wait for «Готово!» → **В таблицу**.
   Expect «Записано в таблицу» and a new row; delete the test row afterwards.

No internet after a workout? The entry waits on the device («Не отправлено в таблицу: N» in
settings) and is sent automatically later, or with «Отправить». It is never written twice.

## Changing the script later
Edit, save, then **Развернуть → Управление развертываниями → ✏️ → Версия: Новая версия → Развернуть**
(Deploy → Manage deployments → Edit → New version). The URL stays the same. Without this step the old
code keeps running.

## Troubleshooting
| Symptom | Fix |
|---|---|
| «Нет связи с таблицей — отправлю позже» while online | Access must be **Все** (Anyone); URL must end with `/exec`; the tab must be named `Giant` (or change `SHEET` in the script) |
| `#ERROR!` in F or H | Old script version: replace it with the one below and publish a **new version** |
| Date looks one day off | The date is the device's local date at the workout start; check the phone's time zone |
| Row lands outside a Sheets "table" | Drag the table's bottom edge over the new rows once |

## Script
```js
/** @OnlyCurrentDoc */
// ^ limits the script's access to this spreadsheet only (not all of the user's sheets).
// Giant Timer → Google Sheets logger. Receives one workout as JSON (text/plain POST).
const SHEET = 'Giant';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const num = (v) => typeof v === 'number' && isFinite(v);
    const ladder = typeof d.reps === 'string' && /^\d+(-\d+)+$/.test(d.reps);
    if (!/^\d{4}-\d\d-\d\d$/.test(d.date) || ![d.week, d.day, d.sets, d.total, d.weight].every(num) ||
        !(num(d.reps) || ladder)) return out('bad');

    // Idempotency: the app retries until it gets "ok"/"dup", so remember recent ids.
    const props = PropertiesService.getScriptProperties();
    const seen = JSON.parse(props.getProperty('ids') || '[]');
    if (seen.includes(d.id)) return out('dup');

    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET);
    if (!sh) return out('no sheet ' + SHEET);
    const colA = sh.getRange('A:A').getValues();
    let last = colA.length;
    while (last > 1 && colA[last - 1][0] === '') last--;
    const r = last + 1;
    if (last > 1) sh.getRange(last, 1, 1, 8).copyTo(sh.getRange(r, 1, 1, 8)); // formats + dropdowns
    const [y, m, day] = d.date.split('-').map(Number);
    sh.getRange(r, 1, 1, 8).setValues([[
      new Date(y, m - 1, day), d.week, d.day,
      ladder ? `'${d.reps}` : d.reps, // apostrophe: keep "3-4-5" as text, not a date
      d.sets,
      // Formulas without argument separators: setValues parses them in the sheet's locale,
      // where "," may be invalid (e.g. Russian uses ";").
      ladder ? d.total : `=D${r}*E${r}`,
      d.weight,
      `=F${r}*G${r}`,
    ]]);

    seen.push(d.id);
    props.setProperty('ids', JSON.stringify(seen.slice(-200)));
    return out('ok');
  } finally {
    lock.releaseLock();
  }
}

function out(text) {
  return ContentService.createTextOutput(text);
}
```
