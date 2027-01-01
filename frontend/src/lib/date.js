// Formats a date as local time for <input type="datetime-local"> (YYYY-MM-DDTHH:mm).
// toISOString() can't be used directly: it returns UTC, which the input reads as local time.
export function toDateTimeLocal(value) {
  const date = value ? new Date(value) : new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

// The API only returns days that have spending. Fill the gaps with zero so a chart
// shows every day up to today. Days are UTC dates (YYYY-MM-DD), as the API groups them.
export function fillMissingDays(rows, days = 30, today = new Date()) {
  const amounts = new Map(rows.map((row) => [row.date, row.amount]));
  return Array.from({ length: days + 1 }, (_, i) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - (days - i));
    const date = day.toISOString().slice(0, 10);
    return { date, amount: amounts.get(date) ?? 0 };
  });
}
