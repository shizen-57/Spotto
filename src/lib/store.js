import { useEffect, useState, useSyncExternalStore } from 'react';
import { ADVANCE, HOLD_MINUTES, openingDay, seedState, sessionBill } from './data.js';
import { newRef, normalizePlate } from './format.js';
import { currentSlot, dayKey, keyToDate, SLOT } from './time.js';

const KEY = 'spotto.v7';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('spotto') : null;
const listeners = new Set();

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored?.version === 7) return stored;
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

// Open tabs share one demo, so a booking made in one shows up in the host desk in another.
channel?.addEventListener('message', (event) => {
  if (event.data?.version === 7) commit(event.data, false);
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

export const holdEndsAt = (b) => at(b.date, b.from + HOLD_MINUTES);

export function dayAvailability(st, space, day) {
  if (!space.hourly) return '0'.repeat(48);
  return st.availability[space.id]?.[day] ?? openingDay(space.hourly.opens, space.hourly.closes);
}

/**
 * Units in use per half-hour. Nobody knows when an open session will end, so a held or
 * active booking keeps its unit until closing; a finished one frees it when it ended.
 */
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
    // Arriving at slot i needs a free unit from then until closing.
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

export function monthlyQuote(space, qty, months) {
  const subtotal = Math.round(space.rate * qty * months);
  const fee = Math.round(subtotal * 0.02);
  return { subtotal, fee, total: subtotal + fee };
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

function note(to, title, body, href) {
  return { id: newRef('N'), at: Date.now(), to, title, body, href };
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
    const b = { ref: newRef(), spaceId: space.id, kind: 'hourly', renter: 'you', plate, date, from, advance: ADVANCE, pay, status: 'held', createdAt: Date.now() };
    update((st) => ({
      bookings: [b, ...st.bookings],
      notifications: [note('renter', 'Spot held', `${b.ref} · ${space.name}`, `/trips/${b.ref}`),
        ...hostNote(space, `New arrival booked · ${space.name}`, `${st.profile.company} · ${b.ref}`, '/host/reservations'), ...st.notifications],
    }));
    return b;
  },

  createMonthly(space, { qty, months, start, plate, pay }) {
    const b = { ref: newRef(), spaceId: space.id, kind: 'monthly', renter: 'you', plate, qty, months, start, pay, status: 'confirmed', createdAt: Date.now(), ...monthlyQuote(space, qty, months) };
    update((st) => ({
      bookings: [b, ...st.bookings],
      notifications: [note('renter', 'Booking confirmed', `${b.ref} · ${space.name}`, `/trips/${b.ref}`),
        ...hostNote(space, `New booking · ${space.name}`, `${st.profile.company} · ${b.ref}`, '/host/reservations'), ...st.notifications],
    }));
    return b;
  },

  requestSpace(space, { start, months, goods, size, note: text }) {
    const b = { ref: newRef(), spaceId: space.id, kind: 'request', renter: 'you', start, months, goods, size, note: text, status: 'requested', createdAt: Date.now() };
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

  payQuote(ref, pay) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    const subtotal = b.quote.monthly * b.months;
    const fee = Math.round(subtotal * 0.02);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'confirmed', pay, subtotal, fee, total: subtotal + fee, paidAt: Date.now() }))(st),
      notifications: [note('renter', 'Booking confirmed', `${ref} · ${sp.name}`, `/trips/${ref}`),
        ...hostNote(sp, 'Quote accepted and paid', `${ref} · ${sp.name}`, '/host/reservations'), ...st.notifications],
    }));
  },

  checkIn(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: patch(ref, () => ({ status: 'active', checkInAt: Date.now() }))(st),
      notifications: hostNote(sp, `${b.plate ?? 'Renter'} has arrived`, `${ref} · ${sp.name}`, '/host/reservations').concat(st.notifications),
    }));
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

  /** Release held spots whose renter never arrived within the hold window. */
  expireHolds() {
    const now = Date.now();
    const lapsed = state.bookings.filter((b) => b.kind === 'hourly' && b.status === 'held' && now > holdEndsAt(b));
    if (!lapsed.length) return;
    update((st) => ({
      bookings: st.bookings.map((b) => (lapsed.some((x) => x.ref === b.ref) ? { ...b, status: 'expired', expiredAt: now } : b)),
      notifications: [
        ...lapsed.filter((b) => b.renter === 'you').map((b) => note('renter', 'Hold expired', `${b.ref} · nobody checked in within ${HOLD_MINUTES} minutes`, `/trips/${b.ref}`)),
        ...lapsed.flatMap((b) => hostNote(spaceById(st, b.spaceId), 'No-show released', `${b.ref} · the spot is free again`, '/host/reservations')),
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

  addVehicle(plate) {
    if (state.profile.vehicles.some((v) => normalizePlate(v) === normalizePlate(plate))) return false;
    update((st) => ({ profile: { ...st.profile, vehicles: [...st.profile.vehicles, plate] } }));
    return true;
  },

  removeVehicle(plate) {
    update((st) => ({ profile: { ...st.profile, vehicles: st.profile.vehicles.filter((v) => v !== plate) } }));
  },

  reset() {
    commit(seedState());
  },
};
