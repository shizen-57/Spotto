import { useEffect, useState, useSyncExternalStore } from 'react';
import { HOLD_MINUTES, hourlyAdvance, LONG_HOLD_HOURS, openingDay, seedState, sessionBill, TERM_ARRIVAL_CLOSES, TERM_ARRIVAL_OPENS } from './data.js';
import { termDays } from './booking.js';
import { newRef, normalizePlate } from './format.js';
import { addDays, currentSlot, dayKey, hhmm, keyToDate, nowMinutes, SLOT } from './time.js';

const KEY = 'spotto.v9';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('spotto') : null;
const listeners = new Set();

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored?.version === 9) return stored;
  } catch { /* fall through to a fresh demo */ }
  return seedState();
}

let state = load();

function commit(next, broadcast = true) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  if (broadcast) channel?.postMessage(state);
  for (const listener of listeners) listener();
}

channel?.addEventListener('message', (event) => {
  if (event.data?.version === 9) commit(event.data, false);
});

export function getState() {
  return state;
}

export function update(recipe) {
  commit({ ...state, ...recipe(state) });
}

export function useApp() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, getState);
}

export function useNow(interval = 15000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

/* ---------- selectors ---------- */

export const spaceById = (st, id) => st.spaces.find((sp) => sp.id === Number(id));
export const bookingByRef = (st, ref) => st.bookings.find((b) => b.ref === ref);
export const isLive = (b) => !['cancelled', 'expired', 'declined'].includes(b.status);

/** Wall-clock timestamp for a day key plus minutes after midnight. */
export function at(day, minutes) {
  const d = keyToDate(day);
  d.setMinutes(minutes);
  return d.getTime();
}

export const holdEndsAt = (b) => {
  if (b.kind === 'hourly') return at(b.date, b.from + HOLD_MINUTES);
  return b.holdUntil ?? at(b.start, (b.arrivalFrom ?? TERM_ARRIVAL_OPENS) + LONG_HOLD_HOURS * 60);
};

/** 30-minute arrival slots for weekly/monthly services, 08:00–20:00. */
export function termArrivalSlots(day) {
  const today = day === dayKey();
  const cut = nowMinutes() + 30;
  const slots = [];
  for (let m = TERM_ARRIVAL_OPENS; m < TERM_ARRIVAL_CLOSES; m += 30) {
    slots.push({ minutes: m, state: today && m < cut ? 'past' : 'open' });
  }
  return slots;
}

export function dayAvailability(st, space, day) {
  if (!space.hourly) return '0'.repeat(48);
  return st.availability[space.id]?.[day] ?? openingDay(space.hourly.opens, space.hourly.closes);
}

export function occupancy(st, space, day) {
  const counts = new Array(48).fill(0);
  const close = (space.hourly?.closes ?? 24) * 2;
  for (const b of st.bookings) {
    if (b.spaceId !== space.id || b.kind !== 'hourly' || b.date !== day) continue;
    let end;
    if (b.status === 'held' || b.status === 'active') end = close;
    else if (b.status === 'completed' && b.endedAt) {
      const e = new Date(b.endedAt);
      end = Math.ceil((e.getHours() * 60 + e.getMinutes()) / SLOT);
    } else continue;
    for (let i = Math.floor(b.from / SLOT); i < Math.min(end, 48); i++) counts[i] += 1;
  }
  return counts;
}

/** Per-slot arrival options for renters: 'open', 'full', 'closed' or 'past'. */
export function arrivalStates(st, space, day) {
  const avail = dayAvailability(st, space, day);
  const occ = occupancy(st, space, day);
  const isToday = day === dayKey();
  const nowSlot = currentSlot();
  return Array.from({ length: 48 }, (_, i) => {
    if (avail[i] !== '1') return 'closed';
    if (isToday && i < nowSlot) return 'past';
    for (let j = i; j < 48 && avail[j] === '1'; j++) if (occ[j] >= space.capacity) return 'full';
    return 'open';
  });
}

export function freeNow(st, space) {
  if (!space.hourly) return null;
  const occ = occupancy(st, space, dayKey())[currentSlot()];
  const open = dayAvailability(st, space, dayKey())[currentSlot()] === '1';
  return open ? Math.max(0, space.capacity - occ) : 0;
}

/** Remaining capacity for weekly / monthly bookings on overlapping dates. */
export function remainingTermCapacity(st, space, start, term = 'month', count = 1) {
  const end = addDays(start, termDays(term, count));
  let used = 0;
  for (const b of st.bookings) {
    if (b.spaceId !== space.id || b.kind === 'hourly') continue;
    if (!['held', 'active', 'confirmed'].includes(b.status)) continue;
    const bStart = b.start;
    const bEnd = addDays(bStart, termDays(b.term ?? 'month', b.count ?? b.months ?? 1));
    if (bStart < end && start < bEnd) used += (b.qty ?? 1);
  }
  return Math.max(0, space.capacity - used);
}

/** Transactional conflict check for hourly slots. */
export function checkHourlyConflict(st, space, date, from, plate) {
  if (arrivalStates(st, space, date)[from / SLOT] !== 'open') {
    return 'This slot is already booked or closed. Please pick another time.';
  }
  if (plate) {
    const np = normalizePlate(plate);
    const dup = st.bookings.find((b) =>
      b.spaceId === space.id && b.kind === 'hourly' && b.date === date
      && ['held', 'active'].includes(b.status) && b.plate && normalizePlate(b.plate) === np,
    );
    if (dup) return `Vehicle ${plate} already has an active/held booking (${dup.ref}) here on ${date}.`;
  }
  return null;
}

/**
 * Weekly / monthly quote. The renter pays half up front and the other half
 * when the service ends. Parking stays on the hourly pay-as-you-go model.
 */
export function termQuote(space, qty, term = 'month', count = 1) {
  let subtotal;
  if (term === 'week') subtotal = Math.round(((space.rate * qty) / 4.2) * 1.12 * count);
  else subtotal = Math.round(space.rate * qty * count);
  const fee = Math.round(subtotal * 0.02);
  const total = subtotal + fee;
  const advance = Math.ceil(total * 0.5);
  const balanceDue = Math.max(0, total - advance);
  return { subtotal, fee, total, advance, balanceDue };
}

export function monthlyQuote(space, qty, months) {
  return termQuote(space, qty, 'month', months);
}

/** Running bill for an active session. */
export function liveBill(b, space, now = Date.now()) {
  const minutes = Math.max(1, Math.round((now - b.checkInAt) / 60000));
  const bill = sessionBill(space.rate, minutes);
  return { minutes, ...bill, due: Math.max(0, bill.total - (b.advance ?? 0)) };
}

export function unreadFor(st, to) {
  return st.notifications.filter((n) => n.to === to && !n.read).length;
}

/* ---------- actions ---------- */

function note(to, title, body, href, extra = {}) {
  return { id: newRef('N'), at: Date.now(), to, title, body, href, ...extra };
}

const patch = (ref, fn) => (st) => st.bookings.map((x) => (x.ref === ref ? { ...x, ...fn(x) } : x));
const hostNote = (sp, ...args) => (sp.host === 'you' ? [note('host', ...args)] : []);

export const actions = {
  toggleSave(id) {
    const was = state.saved.includes(id);
    update((st) => ({ saved: was ? st.saved.filter((x) => x !== id) : [...st.saved, id] }));
    return !was;
  },

  holdSpot(space, { date, from, plate, pay }) {
    const conflict = checkHourlyConflict(state, space, date, from, plate);
    if (conflict) return { error: conflict };
    const adv = hourlyAdvance(space);
    const b = {
      ref: newRef(), spaceId: space.id, kind: 'hourly',
      renter: state.profile.id === 'you' ? 'you' : state.profile.company,
      plate, date, from, advance: adv, pay, status: 'held', createdAt: Date.now(),
    };
    update((st) => ({
      bookings: [b, ...st.bookings],
      notifications: [note('renter', 'Spot held', `${b.ref} · ${space.name} (৳${adv} advance)`, `/trips/${b.ref}`),
        ...hostNote(space, `New arrival booked · ${space.name}`, `${st.profile.company} · ${b.ref}`, '/host/reservations'), ...st.notifications],
    }));
    return b;
  },

  createMonthly(space, { qty, term = 'month', count, months, start, plate, pay, arrivalFrom }) {
    const c = count ?? months ?? 1;
    const arrive = arrivalFrom ?? TERM_ARRIVAL_OPENS;
    const rem = remainingTermCapacity(state, space, start, term, c);
    if (qty > rem) {
      return { error: rem === 0 ? 'This slot is already booked for those dates.' : `Only ${rem} units left for those dates.` };
    }
    const q = termQuote(space, qty, term, c);
    const holdUntil = at(start, arrive + LONG_HOLD_HOURS * 60);
    const b = {
      ref: newRef(), spaceId: space.id, kind: 'monthly',
      renter: state.profile.id === 'you' ? 'you' : state.profile.company,
      plate, qty, term, count: c, months: term === 'month' ? c : 1, start, arrivalFrom: arrive, pay,
      status: 'held', holdUntil, createdAt: Date.now(), ...q,
    };
    update((st) => ({
      bookings: [b, ...st.bookings],
      notifications: [note('renter', 'Booking held · first 50% paid', `${b.ref} · ${space.name} · arrive ${hhmm(arrive)} within 12h`, `/trips/${b.ref}`),
        ...hostNote(space, `New booking · ${space.name}`, `${st.profile.company} · ${b.ref}`, '/host/reservations'), ...st.notifications],
    }));
    return b;
  },

  requestSpace(space, { start, arrivalFrom, months, goods, size, note: text }) {
    const b = {
      ref: newRef(), spaceId: space.id, kind: 'request',
      renter: state.profile.id === 'you' ? 'you' : state.profile.company,
      start, arrivalFrom: arrivalFrom ?? TERM_ARRIVAL_OPENS, months, goods, size, note: text, status: 'requested', createdAt: Date.now(),
    };
    update((st) => ({
      bookings: [b, ...st.bookings],
      notifications: [note('renter', 'Request sent', `${space.name} · the host will reply with a price`, `/trips/${b.ref}`),
        ...hostNote(space, 'New storage request', `${st.profile.company} · ${space.name}`, '/host/reservations?tab=requests'), ...st.notifications],
    }));
    return b;
  },

  quoteRequest(ref, monthly, text) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'quoted', quote: { monthly, note: text }, quotedAt: Date.now() }))(st),
      notifications: b.renter === 'you' ? [note('renter', 'Quote received', `${sp.name} · ৳${monthly.toLocaleString('en-IN')} / month`, `/trips/${ref}`), ...st.notifications] : st.notifications,
    }));
  },

  declineRequest(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'declined' }))(st),
      notifications: b.renter === 'you' ? [note('renter', 'Request declined', `${sp.name} has no room for this request`, `/trips/${ref}`), ...st.notifications] : st.notifications,
    }));
  },

  /** Renter accepts the host's quote — this opens the 12-hour pre-payment window. */
  acceptQuote(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const payDeadline = Date.now() + LONG_HOLD_HOURS * 3600000;
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'accepted', acceptedAt: Date.now(), payDeadline }))(st),
      notifications: [
        note('renter', 'Quote accepted · pay first 50%', `${sp.name} · pay within 12 h to keep your arrival slot`, `/checkout/quote/${ref}`),
        ...hostNote(sp, 'Quote accepted', `${st.profile.company} · waiting for first 50%`, '/host/reservations'), ...st.notifications,
      ],
    }));
    return { payDeadline };
  },

  payQuote(ref, pay) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const rem = remainingTermCapacity(state, sp, b.start, 'month', b.months);
    if (rem <= 0) return { error: 'This space is no longer available for those dates.' };
    const subtotal = b.quote.monthly * b.months;
    const fee = Math.round(subtotal * 0.02);
    const total = subtotal + fee;
    const advance = Math.ceil(total * 0.5);
    const balanceDue = total - advance;
    const arrive = b.arrivalFrom ?? TERM_ARRIVAL_OPENS;
    const holdUntil = at(b.start, arrive + LONG_HOLD_HOURS * 60);
    update((st) => ({
      bookings: patch(ref, () => ({
        kind: 'monthly', term: 'month', count: b.months, months: b.months, qty: b.qty ?? 1,
        status: 'held', pay, subtotal, fee, total, advance, balanceDue,
        arrivalFrom: arrive, holdUntil, paidAt: Date.now(), payDeadline: null,
      }))(st),
      notifications: [
        note('renter', 'Booking held · first 50% paid', `${ref} · ${sp.name} · arrive ${hhmm(arrive)} within 12 h`, `/trips/${ref}`),
        ...hostNote(sp, 'Quote accepted · first 50% paid', `${ref} · ${sp.name}`, '/host/reservations'), ...st.notifications,
      ],
    }));
    return b;
  },

  checkIn(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'active', checkInAt: Date.now() }))(st),
      notifications: [
        note('renter', b.kind === 'hourly' ? 'Checked in · timer running' : 'Checked in · service started', `${ref} · ${sp.name}`, `/trips/${ref}`),
        ...hostNote(sp, `${b.plate ?? (b.renter === 'you' ? 'Renter' : b.renter)} checked in`, `${ref} · ${sp.name}`, '/host/reservations'), ...st.notifications,
      ],
    }));
  },

  /** Host / renter closes a weekly or monthly service; the final 50% becomes due. */
  endTermBook(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const finalDue = b.balanceDue ?? Math.max(0, (b.total ?? 0) - (b.advance ?? 0));
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'completed', endedAt: Date.now(), finalDue, finalPaid: false }))(st),
      notifications: [
        note('renter', 'Service ended · final 50% due', `${ref} · ${sp.name} · pay ৳${finalDue.toLocaleString('en-IN')}`, `/trips/${ref}`),
        ...hostNote(sp, 'Service ended · checkout done', `${ref} · ${sp.name} · renter to pay final 50%`, '/host/reservations'), ...st.notifications,
      ],
    }));
    return { finalDue };
  },

  /** Renter closes the service and settles the remaining 50% in one step. */
  completeTerm(ref, pay) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const finalDue = b.balanceDue ?? Math.max(0, (b.total ?? 0) - (b.advance ?? 0));
    update((st) => ({
      bookings: patch(ref, () => ({
        status: 'completed', endedAt: Date.now(), finalDue,
        finalPaid: true, finalPaidAt: Date.now(), finalPay: pay,
      }))(st),
      notifications: [
        note('renter', 'Service complete · final 50% paid', `${ref} · ${sp.name} · ৳${finalDue.toLocaleString('en-IN')}`, `/trips/${ref}`),
        ...hostNote(sp, 'Checkout complete · paid in full', `${ref} · ${sp.name}`, '/host/reservations'), ...st.notifications,
      ],
    }));
    return { finalDue };
  },

  /** Renter settles the remaining 50% after the host ended the service. */
  payTermBalance(ref, pay) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const finalDue = b.finalDue ?? b.balanceDue ?? Math.max(0, (b.total ?? 0) - (b.advance ?? 0));
    update((st) => ({
      bookings: patch(ref, () => ({ finalDue, finalPaid: true, finalPaidAt: Date.now(), finalPay: pay }))(st),
      notifications: [
        note('renter', 'Final 50% paid · all settled', `${ref} · ${sp.name} · ৳${finalDue.toLocaleString('en-IN')}`, `/trips/${ref}`),
        ...hostNote(sp, 'Final 50% received', `${ref} · ${sp.name}`, '/host/reservations'), ...st.notifications,
      ],
    }));
    return { finalDue };
  },

  endSession(ref, pay) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const bill = liveBill(b, sp);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'completed', endedAt: Date.now(), usedMinutes: bill.minutes, ...sessionBill(sp.rate, bill.minutes), duePaid: bill.due, finalPay: pay }))(st),
      notifications: [note('renter', 'Session ended', `${ref} · ৳${bill.total} total, ৳${bill.due} paid now`, `/trips/${ref}`),
        ...hostNote(sp, 'Session ended', `${ref} · ${sp.name} · ৳${bill.total}`, '/host/reservations'), ...st.notifications],
    }));
    return bill;
  },

  cancelBooking(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'cancelled', cancelledAt: Date.now() }))(st),
      notifications: hostNote(sp, 'Booking cancelled', `${ref} · ${sp.name}`, '/host/reservations').concat(st.notifications),
    }));
  },

  /** Release held hourly (30m) and term (12h) slots, and expire unpaid accepted quotes. */
  expireHolds() {
    const now = Date.now();
    const lapsed = state.bookings.filter((b) => {
      if (b.status === 'held') return now > holdEndsAt(b);
      if (b.status === 'accepted') return b.payDeadline && now > b.payDeadline;
      return false;
    });
    if (!lapsed.length) return;
    update((st) => ({
      bookings: st.bookings.map((b) => (lapsed.some((x) => x.ref === b.ref) ? { ...b, status: 'expired', expiredAt: now } : b)),
      notifications: [
        ...lapsed.filter((b) => b.renter === 'you').map((b) => (
          b.status === 'accepted'
            ? note('renter', 'Pre-payment window closed', `${b.ref} · the 12 h payment window ended`, `/trips/${b.ref}`)
            : note('renter', 'Hold expired · advance kept', `${b.ref} · missed ${b.kind === 'hourly' ? `${HOLD_MINUTES} min` : `${LONG_HOLD_HOURS} h`} arrival window`, `/trips/${b.ref}`)
        )),
        ...lapsed.flatMap((b) => hostNote(spaceById(st, b.spaceId), 'Slot released', `${b.ref} · the slot is free again`, '/host/reservations')),
        ...st.notifications,
      ],
    }));
  },

  addSpace(space) {
    const id = Math.max(...state.spaces.map((x) => x.id)) + 1;
    const { initialAvailability, ...rest } = space;
    const created = { ...rest, id, host: 'you', status: 'live', rating: null, reviews: 0, createdAt: Date.now() };
    update((st) => ({
      spaces: [...st.spaces, created],
      availability: created.hourly && initialAvailability ? { ...st.availability, [id]: initialAvailability } : st.availability,
    }));
    return id;
  },

  updateSpace(id, change) {
    update((st) => ({ spaces: st.spaces.map((x) => (x.id === id ? { ...x, ...change } : x)) }));
  },

  setAvailability(spaceId, days) {
    update((st) => ({ availability: { ...st.availability, [spaceId]: { ...st.availability[spaceId], ...days } } }));
  },

  markRead(to) {
    update((st) => ({ notifications: st.notifications.map((n) => (n.to === to ? { ...n, read: true } : n)) }));
  },

  updateProfile(change) {
    update((st) => ({ profile: { ...st.profile, ...change } }));
  },

  switchRenter(renterObj) {
    update(() => ({ profile: { ...renterObj } }));
  },

  updateHostProfile(change) {
    update((st) => ({ host: { ...st.host, ...change } }));
  },

  addVehicle(plate) {
    if (state.profile.vehicles.some((v) => normalizePlate(v) === normalizePlate(plate))) return false;
    update((st) => ({ profile: { ...st.profile, vehicles: [...st.profile.vehicles, plate] } }));
    return true;
  },

  removeVehicle(plate) {
    update((st) => ({ profile: { ...st.profile, vehicles: st.profile.vehicles.filter((v) => v !== plate) } }));
  },

  addCamera(cam) {
    const id = `cam-${Date.now().toString(36)}`;
    update((st) => ({ cameras: [...(st.cameras ?? []), { id, active: true, ...cam }] }));
    return id;
  },

  updateCamera(id, change) {
    update((st) => ({ cameras: (st.cameras ?? []).map((c) => (c.id === id ? { ...c, ...change } : c)) }));
  },

  removeCamera(id) {
    update((st) => ({ cameras: (st.cameras ?? []).filter((c) => c.id !== id) }));
  },

  recordGateEvent(ev) {
    update((st) => ({ gateEvents: [{ id: newRef('G'), at: Date.now(), ...ev }, ...(st.gateEvents ?? [])].slice(0, 40) }));
  },

  /** Mock AI: CCTV sees idle capacity and nudges the owner to list it. */
  notifyIdleSpace(spaceId, label = 'idle capacity') {
    const sp = spaceById(state, spaceId);
    if (!sp) return { error: 'Space not found' };
    const already = state.notifications.some((n) => n.kind === 'ai' && !n.read && n.body.startsWith(sp.name));
    if (already) return { already: true };
    update((st) => ({
      notifications: [note('host', 'AI spotted idle space', `${sp.name} · ${label} · list it to earn more`, '/host/new', { kind: 'ai' }), ...st.notifications],
    }));
    return { ok: true };
  },

  reset() {
    commit(seedState());
  },
};
