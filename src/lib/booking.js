import { HOLD_MINUTES, LONG_HOLD_HOURS } from './data.js';
import { taka } from './format.js';
import { addDays, clockTime, dayName, durationLabel, hhmm, shortDate } from './time.js';

export const renterName = (b, st) => (b.renter === 'you' ? st.profile.company : b.renter);

export function termDays(term = 'month', count = 1) {
  if (term === 'day') return count;
  if (term === 'week') return count * 7;
  return count * 30;
}

export function termUnitLabel(term = 'month', count = 1) {
  const map = { day: 'day', week: 'wk', month: 'mo' };
  return `${count} ${map[term] ?? 'mo'}`;
}

/** One line describing when a booking happens, in the terms renters think in. */
export function whenText(b) {
  if (b.kind === 'hourly') {
    const day = dayName(b.date);
    if (b.status === 'held') return `${day} · arrive ${hhmm(b.from)} · held until ${hhmm(b.from + HOLD_MINUTES)}`;
    if (b.status === 'active') return `Checked in at ${clockTime(b.checkInAt)}`;
    if (b.status === 'completed') return `${day} · ${clockTime(b.checkInAt)}–${clockTime(b.endedAt)} · ${durationLabel(b.usedMinutes ?? 0)}`;
    return `${day} · arrival ${hhmm(b.from)}`;
  }
  const days = termDays(b.term ?? 'month', b.count ?? b.months ?? 1);
  const until = shortDate(addDays(b.start, days));
  const arrive = b.arrivalFrom != null ? ` · arrive ${hhmm(b.arrivalFrom)}` : '';
  if (b.kind === 'request') {
    if (b.status === 'quoted') return `From ${shortDate(b.start)}${arrive} · ${b.months} mo · quote ready`;
    if (b.status === 'accepted') return `From ${shortDate(b.start)}${arrive} · ${b.months} mo · pay 20% advance within 12 h`;
    return `From ${shortDate(b.start)}${arrive} · ${b.months} mo · ${b.goods}`;
  }
  if (b.status === 'held' || b.status === 'confirmed') return `${shortDate(b.start)} – ${until} · ${termUnitLabel(b.term, b.count ?? b.months)}${arrive} · ${LONG_HOLD_HOURS} h arrival window`;
  if (b.status === 'active') return `${shortDate(b.start)} – ${until} · ${termUnitLabel(b.term, b.count ?? b.months)}${arrive} · service active`;
  if (b.status === 'completed') return `${shortDate(b.start)} – ${until} · ${termUnitLabel(b.term, b.count ?? b.months)}${arrive}`;
  return `${shortDate(b.start)} – ${until} · ${termUnitLabel(b.term, b.count ?? b.months)}${arrive}`;
}

export function amountText(b) {
  if (b.kind === 'hourly') {
    if (b.status === 'held') return `${taka(b.advance)} advance`;
    if (b.status === 'active') return 'Meter running';
    if (b.status === 'completed') return taka(b.total);
    if (b.status === 'expired') return `${taka(b.advance)} kept`;
    return `${taka(b.advance)} refunded`;
  }
  if (b.kind === 'request') {
    if (b.status === 'requested') return 'Awaiting quote';
    if (b.status === 'quoted') return `${taka(b.quote.monthly)}/mo quoted`;
    if (b.status === 'accepted') return `${taka(b.quote.monthly)}/mo · 20% advance due`;
    if (b.status === 'declined') return '—';
    if (b.status === 'expired') return 'Window closed';
  }
  if (b.status === 'held' || b.status === 'confirmed') return `${taka(b.advance)} · 20% advance paid`;
  if (b.status === 'active') return `${taka(b.advance)} · 20% advance paid`;
  if (b.status === 'completed' && !b.finalPaid) return `${taka(b.finalDue ?? b.balanceDue ?? 0)} final bill due`;
  if (b.status === 'expired') return `${taka(b.advance)} kept`;
  return taka(b.total ?? 0);
}

/** Bucket for the renter's Bookings tabs. */
export function bucket(b) {
  if (['cancelled', 'expired', 'declined'].includes(b.status)) return 'closed';
  if (b.status === 'completed' && !b.finalPaid && b.kind !== 'hourly') return 'upcoming';
  if (b.status === 'completed') return 'past';
  return 'upcoming';
}
