import { useEffect, useState, useSyncExternalStore } from 'react';
import { FACILITIES, openingDay, seedState } from './data.js';
import { newRef, normalizePlate } from './format.js';
import { addDays, currentSlot, dayKey, SLOT } from './time.js';

const KEY = 'spotto.v4';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('spotto') : null;
const listeners = new Set();

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored?.version === 4) return stored;
  } catch { /* fall through to a fresh demo */ }
  return seedState();
}

let state = load();

function emit() {
  for (const listener of listeners) listener();
}

function commit(next, broadcast = true) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  if (broadcast) channel?.postMessage(state);
  emit();
}

// Every open tab shares one demo: a booking in one window appears at the gate in another.
channel?.addEventListener('message', (event) => {
  if (event.data?.version === 4) commit(event.data, false);
});

export function getState() {
  return state;
}

export function update(recipe) {
  commit({ ...state, ...recipe(state) });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useApp() {
  return useSyncExternalStore(subscribe, getState);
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
export const isActive = (b) => b.status !== 'cancelled';

export function dayAvailability(st, space, day) {
  if (!space.hourly) return '0'.repeat(48);
  return st.availability[space.id]?.[day] ?? openingDay(space.hourly.opens, space.hourly.closes);
}

export function occupancy(st, spaceId, day, ignoreRef) {
  const counts = new Array(48).fill(0);
  for (const b of st.bookings) {
    if (b.spaceId !== spaceId || b.kind !== 'hourly' || b.date !== day || !isActive(b) || b.ref === ignoreRef) continue;
    if (b.status === 'completed' && b.checkOutAt) continue;
    for (let i = Math.floor(b.from / SLOT); i < Math.ceil(b.to / SLOT); i++) counts[i] += 1;
  }
  return counts;
}

/** Per-slot state for renters: 'open', 'full', 'closed' or 'past'. */
export function slotStates(st, space, day, ignoreRef) {
  const avail = dayAvailability(st, space, day);
  const occ = occupancy(st, space.id, day, ignoreRef);
  const isToday = day === dayKey();
  const nowSlot = currentSlot();
  return Array.from({ length: 48 }, (_, i) => {
    if (avail[i] !== '1') return 'closed';
    if (isToday && i < nowSlot) return 'past';
    if (occ[i] >= space.capacity) return 'full';
    return 'open';
  });
}

export function quote(space, draft) {
  let subtotal;
  let basis;
  if (space.per === 'hour') {
    const hours = (draft.to - draft.from) / 60;
    subtotal = Math.round(space.rate * hours);
    basis = `${hours} h × ৳${space.rate}`;
  } else {
    subtotal = Math.round(space.rate * draft.qty * draft.months);
    basis = `${draft.qty.toLocaleString('en-IN')} × ${draft.months} mo × ৳${space.rate}`;
  }
  const fee = Math.round(subtotal * 0.02);
  return { subtotal, fee, total: subtotal + fee, basis };
}

export function unreadFor(st, to) {
  return st.notifications.filter((n) => n.to === to && !n.read).length;
}

/* ---------- actions ---------- */

function notification(to, title, body, href) {
  return { id: newRef('N'), at: Date.now(), to, title, body, href };
}

function gateEvent(facility, kind, b, extra = {}) {
  return { id: newRef('E'), at: Date.now(), facility, kind, ref: b?.ref ?? null, plate: b?.plate ?? extra.plate, method: 'scan', ...extra };
}

export const actions = {
  toggleSave(id) {
    update((st) => ({ saved: st.saved.includes(id) ? st.saved.filter((x) => x !== id) : [...st.saved, id] }));
    return state.saved.includes(id);
  },

  createBooking(space, draft) {
    const q = quote(space, draft);
    let bay;
    if (space.per === 'hour' && space.type === 'Loading Bay') {
      const taken = new Set(state.bookings.filter((b) => b.spaceId === space.id && b.date === draft.date && isActive(b)
        && b.from < draft.to && b.to > draft.from).map((b) => b.bay));
      bay = ['Bay 2', 'Bay 3', 'Bay 1'].find((x) => !taken.has(x)) ?? 'Bay 2';
    }
    const b = {
      ref: newRef(), spaceId: space.id, kind: space.per === 'hour' ? 'hourly' : 'monthly', renter: 'you',
      plate: draft.plate, qty: draft.qty ?? 1, months: draft.months ?? 1, start: draft.start, date: draft.date,
      from: draft.from, to: draft.to, bay, pay: draft.pay, status: 'confirmed', createdAt: Date.now(), ...q,
    };
    const hostNote = space.host === 'you'
      ? [notification('host', `New booking · ${space.name}`, `${state.profile.company} · ${b.ref}`, '/host/reservations')] : [];
    update((st) => ({
      bookings: [b, ...st.bookings],
      notifications: [notification('renter', 'Booking confirmed', `${b.ref} · ${space.name}`, `/trips/${b.ref}`), ...hostNote, ...st.notifications],
    }));
    return b;
  },

  cancelBooking(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: st.bookings.map((x) => (x.ref === ref ? { ...x, status: 'cancelled', cancelledAt: Date.now() } : x)),
      notifications: sp.host === 'you'
        ? [notification('host', 'Reservation cancelled', `${ref} · ${sp.name}`, '/host/reservations'), ...st.notifications] : st.notifications,
    }));
  },

  extendBooking(ref, minutes) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: st.bookings.map((x) => {
        if (x.ref !== ref) return x;
        const to = x.to + minutes;
        const q = quote(sp, { from: x.from, to });
        return { ...x, to, ...q };
      }),
    }));
  },

  requestCheckIn(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: st.bookings.map((x) => (x.ref === ref ? { ...x, status: 'arriving', arrivingAt: Date.now() } : x)),
      gateEvents: [gateEvent(sp.gate, 'arrival', b, { method: 'app', note: 'Driver requested check-in from the pass' }), ...st.gateEvents],
      notifications: [
        notification('gate', `${b.plate} is approaching`, `${ref} · ${sp.name}`, '/gate'),
        ...(sp.host === 'you' ? [notification('host', 'Truck approaching the gate', `${ref} · ${b.bay ?? sp.name}`, '/host/reservations')] : []),
        ...st.notifications,
      ],
    }));
  },

  gateCheckIn(ref, method = 'scan', note = '') {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: st.bookings.map((x) => (x.ref === ref ? { ...x, status: 'on-site', checkInAt: Date.now() } : x)),
      gateEvents: [gateEvent(sp.gate, 'check-in', b, { method, note }), ...st.gateEvents],
      notifications: [
        notification('renter', 'Checked in at the gate', `${ref} · proceed to ${b.bay ?? sp.name}`, `/trips/${ref}`),
        ...(sp.host === 'you' ? [notification('host', `${b.bay ?? 'Visitor'} is now occupied`, `${b.renter === 'you' ? st.profile.company : b.renter} · ${ref}`, '/host/reservations')] : []),
        ...st.notifications,
      ],
    }));
  },

  gateCheckOut(ref) {
    const b = bookingByRef(state, ref);
    const sp = spaceById(state, b.spaceId);
    update((st) => ({
      bookings: st.bookings.map((x) => (x.ref === ref ? { ...x, status: 'completed', checkOutAt: Date.now() } : x)),
      gateEvents: [gateEvent(sp.gate, 'check-out', b, { note: `Departed ${b.bay ?? sp.name}` }), ...st.gateEvents],
      notifications: [notification('renter', 'Visit completed', `${ref} · thanks for using ${sp.name}`, `/trips/${ref}`), ...st.notifications],
    }));
  },

  gateDeny(facility, plate, note) {
    update((st) => ({ gateEvents: [gateEvent(facility, 'denied', null, { plate, note }), ...st.gateEvents] }));
  },

  setGateFacility(facility) {
    update((st) => ({ gate: { ...st.gate, facility } }));
  },

  linkHostFacility(code) {
    const match = Object.values(FACILITIES).find((f) => f.code === code.trim().toUpperCase());
    if (!match) return null;
    update((st) => ({ host: { ...st.host, facility: match.id } }));
    return match;
  },

  addSpace(space) {
    const id = Math.max(...state.spaces.map((x) => x.id)) + 1;
    const created = { ...space, id, host: 'you', status: 'live', rating: null, reviews: 0, createdAt: Date.now() };
    update((st) => {
      const availability = { ...st.availability };
      if (created.hourly && space.initialAvailability) availability[id] = space.initialAvailability;
      delete created.initialAvailability;
      return { spaces: [...st.spaces, created], availability };
    });
    return id;
  },

  updateSpace(id, patch) {
    update((st) => ({ spaces: st.spaces.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  },

  setAvailability(spaceId, days) {
    update((st) => ({ availability: { ...st.availability, [spaceId]: { ...st.availability[spaceId], ...days } } }));
  },

  linkCamera(cameraId, spaceId) {
    update((st) => ({ cameras: [...st.cameras.filter((c) => c.cameraId !== cameraId), { cameraId, spaceId, linkedAt: Date.now() }] }));
  },

  unlinkCamera(cameraId) {
    update((st) => ({ cameras: st.cameras.filter((c) => c.cameraId !== cameraId) }));
  },

  raiseVacancy(cameraId) {
    const link = state.cameras.find((c) => c.cameraId === cameraId);
    const sp = spaceById(state, link.spaceId);
    // Suggest the next three hours. Just before midnight, roll over to the next opening.
    let day = dayKey();
    let from = currentSlot() + 1;
    if (from > 46) { day = addDays(day, 1); from = (sp.hourly?.opens ?? 8) * 2; }
    const alert = { id: newRef('V'), cameraId, spaceId: sp.id, at: Date.now(), date: day, from, to: Math.min(from + 6, 48), status: 'new', confidence: 0.9 + Math.random() * 0.08 };
    update((st) => ({
      alerts: [alert, ...st.alerts],
      notifications: [notification('host', 'Camera spotted an idle space', `${sp.name} · looks vacant until ${String(Math.floor(alert.to / 2)).padStart(2, '0')}:${alert.to % 2 ? '30' : '00'}`, `/host/cameras?alert=${alert.id}`), ...st.notifications],
    }));
    return alert;
  },

  publishAlert(alertId, slots) {
    const alert = state.alerts.find((a) => a.id === alertId);
    const sp = spaceById(state, alert.spaceId);
    const current = dayAvailability(state, sp, alert.date).split('');
    for (const i of slots) current[i] = '1';
    update((st) => ({
      alerts: st.alerts.map((a) => (a.id === alertId ? { ...a, status: 'published', published: slots } : a)),
      availability: { ...st.availability, [sp.id]: { ...st.availability[sp.id], [alert.date]: current.join('') } },
    }));
  },

  dismissAlert(alertId) {
    update((st) => ({ alerts: st.alerts.map((a) => (a.id === alertId ? { ...a, status: 'dismissed' } : a)) }));
  },

  markRead(to) {
    update((st) => ({ notifications: st.notifications.map((n) => (n.to === to ? { ...n, read: true } : n)) }));
  },

  updateProfile(patch) {
    update((st) => ({ profile: { ...st.profile, ...patch } }));
  },

  updateHost(patch) {
    update((st) => ({ host: { ...st.host, ...patch } }));
  },

  addVehicle(plate) {
    if (state.profile.vehicles.some((v) => normalizePlate(v) === normalizePlate(plate))) return false;
    update((st) => ({ profile: { ...st.profile, vehicles: [...st.profile.vehicles, plate] } }));
    return true;
  },

  removeVehicle(plate) {
    update((st) => ({ profile: { ...st.profile, vehicles: st.profile.vehicles.filter((v) => v !== plate) } }));
  },

  markTourSeen() {
    if (!state.seenTour) update(() => ({ seenTour: true }));
  },

  reset() {
    commit(seedState());
  },
};
