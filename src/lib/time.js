// Time helpers. Hourly inventory is modelled in 30-minute slots (0–47) per local day.

export const SLOT = 30;
export const SLOTS_PER_DAY = 48;

export function dayKey(date = new Date()) {
  const d = new Date(date);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

export function addDays(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

export function keyToDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(a, b) {
  return Math.round((keyToDate(b) - keyToDate(a)) / 86400000);
}

export function nowMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

export function currentSlot(date = new Date()) {
  return Math.floor(nowMinutes(date) / SLOT);
}

export function hhmm(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function slotLabel(slot) {
  return hhmm(slot * SLOT);
}

export function rangeLabel(from, to) {
  return `${hhmm(from)}–${to >= 1440 ? '24:00' : hhmm(to)}`;
}

export function durationLabel(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export function dayName(key) {
  const diff = daysBetween(dayKey(), key);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return weekday.format(keyToDate(key));
}

export function shortDate(key) {
  return dayMonth.format(keyToDate(key));
}

export function fullDate(key) {
  return longDate.format(keyToDate(key));
}

export function relativeTime(ts) {
  const diff = Math.round((Date.now() - ts) / 1000);
  if (diff < 45) return 'just now';
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
  return `${Math.round(diff / 86400)} d ago`;
}

export function clockTime(ts) {
  const d = new Date(ts);
  return hhmm(d.getHours() * 60 + d.getMinutes());
}

export function stampTime(ts) {
  const key = dayKey(new Date(ts));
  return key === dayKey() ? clockTime(ts) : `${dayName(key) === 'Yesterday' ? 'Yest.' : shortDate(key)} ${clockTime(ts)}`;
}
