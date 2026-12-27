// Formats a date as local time for <input type="datetime-local"> (YYYY-MM-DDTHH:mm).
// toISOString() can't be used directly: it returns UTC, which the input reads as local time.
export function toDateTimeLocal(value) {
  const date = value ? new Date(value) : new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
