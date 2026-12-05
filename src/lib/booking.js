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
  const word = { day: 'day', week: 'week', month: 'month' }[term] ?? 'month';
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** Last day of a booking, inclusive: a 3-day booking from 1 Dec ends on 3 Dec. */
export function lastDay(b) {
  return addDays(b.start, termDays(b.term ?? 'month', b.count ?? b.months ?? 1) - 1);
}

/** Price the host quoted for a request: a monthly rate charged per day for day-based requests. */
export function quoteSubtotal(b) {
  if (!b.quote) return 0;
  if ((b.term ?? 'month') === 'day') return Math.round((b.quote.monthly / 30) * (b.count ?? 30));
  return b.quote.monthly * (b.months ?? 1);
}

const range = (b) => {
  const period = termUnitLabel(b.term ?? 'month', b.count ?? b.months ?? 1);
  if ((b.term ?? 'month') === 'month') return `From ${shortDate(b.start)} · ${period}`;
  return `${shortDate(b.start)} – ${shortDate(lastDay(b))} · ${period}`;
};

/** One line describing when a booking happens, in the terms renters think in. */
export function whenText(b) {
  if (b.kind === 'hourly') {
    const day = dayName(b.date);
    if (b.status === 'held') return `${day} · arrive ${hhmm(b.from)} · held until ${hhmm(b.from + HOLD_MINUTES)}`;
    if (b.status === 'active') return `Checked in at ${clockTime(b.checkInAt)}`;
    if (b.status === 'completed') return `${day} · ${clockTime(b.checkInAt)}–${clockTime(b.endedAt)} · ${durationLabel(b.usedMinutes ?? 0)}`;
    return `${day} · arrival ${hhmm(b.from)}`;
  }
  if (b.kind === 'request') {
    if (b.status === 'quoted') return `${range(b)} · quote ready`;
    if (b.status === 'accepted') return `${range(b)} · pay the 20% advance within ${LONG_HOLD_HOURS} h`;
    return `${range(b)} · ${b.goods}`;
  }
  if (b.status === 'active') return `${range(b)} · in use`;
  return range(b);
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
    if (b.status === 'quoted') return `${taka(quoteSubtotal(b))} quoted`;
    if (b.status === 'accepted') return `${taka(quoteSubtotal(b))} · 20% advance due`;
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
