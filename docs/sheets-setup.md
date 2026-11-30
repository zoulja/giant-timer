# Google Sheets log: setup (REQ-LOG-*)

The timer appends one row per saved workout to the user's own Google Sheet through a small
Apps Script web app bound to that sheet. No Google Cloud project, no sign-in inside the app.
The script URL is entered in the app's settings and stays on the device: never commit it.

## Expected sheet layout
Sheet (tab) name `Giant` (change `SHEET` below if different). Row 1 = headers, data from row 2:

| Col | Header | Written by the script |
|---|---|---|
| A | Дата | date of the workout (date value) |
| B | Неделя | week number |
| C | День | day 1–3 |
| D | Повторы | reps per set; a ladder as text `3-4-5` |
| E | Подходов | sets actually done |
| F | Всего повторений | formula `=D*E`; a ladder gets the exact total as a number |
| G | Рабочий вес (кг) | weight from the app settings |
| H | Суммарный вес (кг) | formula `=F*G` |

The new row is placed right under the last filled cell of column A; formats and dropdowns are
copied from the row above. If the data is a Sheets "table", check once that the new row joined it
(if not, drag the table's bottom edge).

## Steps
1. Open the sheet → switch from view-only to editing → **Extensions → Apps Script**.
2. Replace the editor content with the script below, save.
3. **Deploy → New deployment** → type **Web app**; *Execute as*: **Me**; *Who has access*: **Anyone**
   → Deploy → allow access (Google warns "app isn't verified": **Advanced → Go to …**).
4. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`) into the app:
   «Настройки → Ссылка на скрипт Google-таблицы».
5. After editing the script later: **Deploy → Manage deployments → Edit → Version: New version**
   (keeps the same URL).

Anyone who has the URL can append rows (not read them). The script accepts only numbers and a
digits-and-dashes ladder, so it cannot be used to inject formulas.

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
