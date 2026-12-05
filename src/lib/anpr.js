// Automatic number-plate recognition (ANPR) for the demo.
// Gate cameras read every plate that passes, match it against bookings, check renters in
// and out on their own, and keep a short clip of each sighting. In this browser-only build
// the demo cameras show simulated traffic; webcam and stream cameras run real OCR.
import { normalizePlate } from './format.js';

/* ---------- vehicles ---------- */

export const KIND_LABEL = { car: 'Car', bike: 'Motorbike', truck: 'Truck', van: 'Covered van', pickup: 'Pickup' };

/** Registration records the demo knows about (in production: the renter's saved vehicles). */
export const VEHICLES = {
  'ঢাকা মেট্রো-ট ১১-২৩৪৫': { kind: 'truck', make: 'Tata LPT 1613', colour: 'White', driver: 'Kamal Hossain', phone: '01712345678' },
  'ঢাকা মেট্রো-ন ১৪-৫৮২১': { kind: 'truck', make: 'Ashok Leyland Ecomet', colour: 'Blue', driver: 'Rafiq Mia', phone: '01911223344' },
  'গাজীপুর-ড ১২-০৪৪৭': { kind: 'van', make: 'Isuzu NPR covered van', colour: 'Red', driver: 'Jamal Uddin', phone: '01819556677' },
  'ঢাকা মেট্রো-ট ২০-৭৭১৩': { kind: 'truck', make: 'Hino 500', colour: 'Green', driver: 'Selim Reza', phone: '01715889900' },
  'ঢাকা মেট্রো-গ ৩৪-১১০৯': { kind: 'car', make: 'Toyota Axio', colour: 'Silver', driver: 'Samiha Rahman', phone: '01711000000' },
  'ঢাকা মেট্রো-গ ২৭-৪৪১০': { kind: 'car', make: 'Toyota Premio', colour: 'White', driver: 'Arif Hasan', phone: '01911223344' },
  'ঢাকা মেট্রো-খ ১৫-৮৮২০': { kind: 'car', make: 'Honda Vezel', colour: 'Grey', driver: 'Sohel Rana', phone: '01818123456' },
  'ঢাকা মেট্রো-ল ১৯-৩৩০৮': { kind: 'bike', make: 'Bajaj Pulsar 150', colour: 'Black', driver: 'Nabil Ahmed', phone: '01676432100' },
  'ঢাকা মেট্রো-হ ৫৪-২২১৭': { kind: 'bike', make: 'Honda CB Hornet', colour: 'Red', driver: 'Tareq Aziz', phone: '01556123987' },
  'গাজীপুর-ল ১১-৬০৪২': { kind: 'bike', make: 'TVS Apache RTR', colour: 'Blue', driver: null, phone: null },
  'ঢাকা মেট্রো-গ ৩১-০৫৫৬': { kind: 'car', make: 'Toyota Corolla', colour: 'White', driver: null, phone: null },
  'ঢাকা মেট্রো-ন ২২-৯১৪৩': { kind: 'pickup', make: 'Tata Ace pickup', colour: 'White', driver: null, phone: null },
  'ঢাকা মেট্রো-হ ৩৮-৭০৫১': { kind: 'bike', make: 'Yamaha FZ-S', colour: 'Blue', driver: null, phone: null },
  'চট্ট মেট্রো-গ ১১-৮৮৭৭': { kind: 'car', make: 'Nissan Sunny', colour: 'Black', driver: null, phone: null },
};

/** Vehicles with no booking that pass the demo cameras. */
export const PASSERS = ['গাজীপুর-ল ১১-৬০৪২', 'ঢাকা মেট্রো-গ ৩১-০৫৫৬', 'ঢাকা মেট্রো-ন ২২-৯১৪৩', 'ঢাকা মেট্রো-হ ৩৮-৭০৫১', 'চট্ট মেট্রো-গ ১১-৮৮৭৭'];

/** Bangladesh plate class letters: ল and হ are motorcycles; ট, ড, ন goods vehicles. */
function kindFromPlate(plate = '') {
  const m = plate.match(/-([ঀ-৿])\s/);
  const c = m?.[1];
  if (c === 'ল' || c === 'হ') return 'bike';
  if (c === 'ট' || c === 'ন') return 'truck';
  if (c === 'ড') return 'van';
  return null;
}

export function vehicleOf(plate, space) {
  const known = VEHICLES[plate];
  if (known) return known;
  const fallback = space?.type === 'Parking' ? 'car' : 'truck';
  return { kind: kindFromPlate(plate) ?? fallback, make: null, colour: null, driver: null, phone: null };
}

export const samePlate = (a, b) => !!a && !!b && normalizePlate(a) === normalizePlate(b);

/* ---------- cameras ---------- */

export const ROLE_LABEL = { entry: 'Entrance', exit: 'Exit', bay: 'Bay view' };

export const SEED_CAMERAS = [
  { id: 'cam-1', name: 'Tongi Dock · Gate in', spaceId: 11, role: 'entry', mode: 'synthetic', url: '', active: true },
  { id: 'cam-2', name: 'Tongi Dock · Gate out', spaceId: 11, role: 'exit', mode: 'synthetic', url: '', active: true },
  { id: 'cam-3', name: 'Tongi Dock · Bays', spaceId: 11, role: 'bay', mode: 'synthetic', url: '', active: true },
  { id: 'cam-4', name: 'Diabari Parking · Entrance', spaceId: 102, role: 'entry', mode: 'synthetic', url: '', active: true },
  { id: 'cam-5', name: 'Diabari Parking · Exit', spaceId: 102, role: 'exit', mode: 'synthetic', url: '', active: true },
];

export const camerasFor = (st, spaceId) => (st.cameras ?? []).filter((c) => c.spaceId === spaceId);
export const cameraFor = (st, spaceId, role) => camerasFor(st, spaceId).find((c) => (c.role ?? 'entry') === role);

/* ---------- sightings ---------- */

export const CLIP_SECONDS = 8;

/** What happened when a plate was read. */
export const OUTCOME = {
  'checked-in': { label: 'Checked in', tone: 'go' },
  'checked-out': { label: 'Checked out', tone: 'go' },
  'parked': { label: 'Parked', tone: 'go' },
  'booked': { label: 'Booked', tone: 'go' },
  'not-booked': { label: 'No booking', tone: 'stop' },
  'review': { label: 'Needs review', tone: 'amber' },
  'early': { label: 'Too early', tone: 'amber' },
};

let seq = 0;
export const sightingId = () => `S${Date.now().toString(36)}${(seq++).toString(36)}`;

/**
 * Sightings that explain the seeded bookings: each booked vehicle was read on the way in
 * (and out, if it has left), plus a few vehicles with no booking.
 */
export function seedSightings(bookings, cameras, now = Date.now()) {
  const out = [];
  const cam = (spaceId, role) => cameras.find((c) => c.spaceId === spaceId && c.role === role);
  for (const b of bookings) {
    if (!b.plate || !b.checkInAt || now - b.checkInAt > 36 * 3600000) continue;
    const entry = cam(b.spaceId, 'entry');
    const bay = cam(b.spaceId, 'bay');
    const exit = cam(b.spaceId, 'exit');
    if (entry) out.push({ id: sightingId(), at: b.checkInAt - 20000, cameraId: entry.id, spaceId: b.spaceId, plate: b.plate, confidence: 0.96, outcome: 'checked-in', ref: b.ref });
    if (bay) out.push({ id: sightingId(), at: b.checkInAt + 150000, cameraId: bay.id, spaceId: b.spaceId, plate: b.plate, confidence: 0.92, outcome: 'parked', ref: b.ref });
    if (exit && b.endedAt) out.push({ id: sightingId(), at: b.endedAt - 15000, cameraId: exit.id, spaceId: b.spaceId, plate: b.plate, confidence: 0.95, outcome: 'checked-out', ref: b.ref });
  }
  const passer = (cameraId, spaceId, plate, minutesAgo, outcome = 'not-booked', confidence = 0.93) =>
    out.push({ id: sightingId(), at: now - minutesAgo * 60000, cameraId, spaceId, plate, confidence, outcome });
  if (cam(102, 'entry')) {
    passer('cam-4', 102, PASSERS[0], 96);
    passer('cam-5', 102, PASSERS[0], 81);
    passer('cam-4', 102, PASSERS[3], 54);
  }
  if (cam(11, 'entry')) {
    passer('cam-1', 11, PASSERS[2], 128);
    passer('cam-2', 11, PASSERS[2], 119);
    passer('cam-1', 11, PASSERS[4], 23, 'review', 0.52);
  }
  return out.sort((a, b) => b.at - a.at);
}

/** One row per plate: every camera that read it, newest first. */
export function vehicleIndex(sightings) {
  const map = new Map();
  for (const s of sightings) {
    const key = normalizePlate(s.plate);
    const v = map.get(key) ?? { plate: s.plate, sightings: [], cameras: new Set() };
    v.sightings.push(s);
    v.cameras.add(s.cameraId);
    map.set(key, v);
  }
  return [...map.values()].map((v) => ({ ...v, last: v.sightings[0], first: v.sightings.at(-1) })).sort((a, b) => b.last.at - a.last.at);
}

/* ---------- drawing ---------- */

const PAINT = { White: '#e8e6df', Silver: '#b9bcc0', Grey: '#7d8186', Black: '#202326', Red: '#b3261e', Blue: '#2f5f9e', Green: '#3d7a4a' };
const paint = (c) => PAINT[c] ?? '#8a8f96';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Bangladeshi plate: district and class on top, serial below, Bengali script. Returns its box. */
function drawPlate(ctx, plate, cx, cy, w, { obscured } = {}) {
  const h = w * 0.42;
  const i = plate.lastIndexOf(' ');
  const top = i === -1 ? '' : plate.slice(0, i);
  const bottom = i === -1 ? plate : plate.slice(i + 1);
  ctx.fillStyle = '#f7f7f2';
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, w * 0.04);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(h * 0.3)}px "Noto Sans Bengali Variable", sans-serif`;
  ctx.fillText(top, cx, cy - h * 0.2);
  ctx.font = `700 ${Math.round(h * 0.42)}px "Noto Sans Bengali Variable", sans-serif`;
  ctx.fillText(bottom, cx, cy + h * 0.18);
  if (obscured) {
    ctx.fillStyle = 'rgba(92, 64, 38, 0.72)';
    ctx.fillRect(cx - w * 0.42, cy - h * 0.05, w * 0.6, h * 0.42);
  }
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** Front view of a vehicle centred at (cx, base). Scale 1 ≈ a car filling a third of the frame. */
function drawVehicle(ctx, v, cx, base, s, { obscured } = {}) {
  const body = paint(v.colour);
  ctx.save();
  if (v.kind === 'bike') {
    const w = 46 * s;
    ctx.fillStyle = '#1c1d1f';
    ctx.fillRect(cx - 7 * s, base - 64 * s, 14 * s, 64 * s); // tyre
    ctx.fillStyle = body;
    roundRect(ctx, cx - w / 2, base - 118 * s, w, 62 * s, 10 * s); ctx.fill(); // fairing
    ctx.fillStyle = '#fef3a0';
    ctx.beginPath(); ctx.arc(cx, base - 100 * s, 9 * s, 0, Math.PI * 2); ctx.fill(); // headlamp
    ctx.strokeStyle = '#2b2c2e'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(cx - 40 * s, base - 124 * s); ctx.lineTo(cx + 40 * s, base - 124 * s); ctx.stroke(); // bars
    ctx.fillStyle = '#3a4a5c';
    roundRect(ctx, cx - 22 * s, base - 196 * s, 44 * s, 70 * s, 14 * s); ctx.fill(); // rider
    ctx.fillStyle = '#d8d2c4';
    ctx.beginPath(); ctx.arc(cx, base - 212 * s, 17 * s, 0, Math.PI * 2); ctx.fill(); // helmet
    const box = drawPlate(ctx, v.plate, cx, base - 74 * s, 54 * s, { obscured });
    ctx.restore();
    return box;
  }
  const big = v.kind === 'truck' || v.kind === 'van';
  const w = (big ? 230 : v.kind === 'pickup' ? 190 : 180) * s;
  const h = (big ? 190 : 110) * s;
  // tyres
  ctx.fillStyle = '#151618';
  ctx.fillRect(cx - w / 2 + 8 * s, base - 26 * s, 34 * s, 26 * s);
  ctx.fillRect(cx + w / 2 - 42 * s, base - 26 * s, 34 * s, 26 * s);
  if (big) {
    // cargo box behind the cab
    ctx.fillStyle = v.kind === 'van' ? body : '#5d646c';
    ctx.fillRect(cx - w * 0.56, base - h - 70 * s, w * 1.12, 80 * s);
  }
  ctx.fillStyle = body;
  roundRect(ctx, cx - w / 2, base - h - 10 * s, w, h, 16 * s); ctx.fill();
  // windscreen
  ctx.fillStyle = '#26323d';
  roundRect(ctx, cx - w * 0.4, base - h + 4 * s, w * 0.8, h * (big ? 0.36 : 0.42), 10 * s); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(cx - w * 0.36, base - h + 10 * s, w * 0.2, h * 0.12);
  // grille, lamps
  ctx.fillStyle = '#2a2c2f';
  ctx.fillRect(cx - w * 0.22, base - 58 * s, w * 0.44, 20 * s);
  ctx.fillStyle = '#fef3a0';
  ctx.fillRect(cx - w / 2 + 10 * s, base - 60 * s, 30 * s, 16 * s);
  ctx.fillRect(cx + w / 2 - 40 * s, base - 60 * s, 30 * s, 16 * s);
  const box = drawPlate(ctx, v.plate, cx, base - 26 * s, 66 * s, { obscured });
  ctx.restore();
  return box;
}

function drawGateBackdrop(ctx, w, h, { barrierUp }) {
  ctx.fillStyle = '#1d2024';
  ctx.fillRect(0, 0, w, h);
  // walls and lane
  ctx.fillStyle = '#2a2e33';
  ctx.fillRect(0, h * 0.12, w, h * 0.22);
  ctx.fillStyle = '#25282c';
  ctx.beginPath(); ctx.moveTo(w * 0.38, h * 0.34); ctx.lineTo(w * 0.62, h * 0.34); ctx.lineTo(w * 0.98, h); ctx.lineTo(w * 0.02, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,26,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([16, 14]);
  ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.36); ctx.lineTo(w * 0.5, h); ctx.stroke(); ctx.setLineDash([]);
  // boom barrier
  ctx.fillStyle = '#3b3f44'; ctx.fillRect(w * 0.12, h * 0.36, 16, h * 0.16);
  ctx.save(); ctx.translate(w * 0.12 + 8, h * 0.38); ctx.rotate(barrierUp ? -1.2 : 0);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#f4f4f0' : '#d93025'; ctx.fillRect(i * (w * 0.06), -4, w * 0.06, 8); }
  ctx.restore();
}

function drawBayBackdrop(ctx, w, h) {
  ctx.fillStyle = '#202327';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2b2f34';
  ctx.fillRect(0, 0, w, h * 0.2);
  ctx.strokeStyle = 'rgba(255,210,26,0.7)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 3; i++) { const x = w * (0.08 + i * 0.28); ctx.beginPath(); ctx.moveTo(x, h * 0.3); ctx.lineTo(x - 12, h * 0.96); ctx.stroke(); }
}

function hud(ctx, w, h, { cameraName, at, live }) {
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fillRect(0, 0, w, 26);
  ctx.font = '600 12px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = live ? '#ff5a4f' : '#ffd21a';
  ctx.fillText(live ? '● LIVE' : '▶ REC', 10, 13);
  ctx.fillStyle = '#e8e6df';
  ctx.fillText(cameraName, 74, 13);
  ctx.textAlign = 'right';
  const d = new Date(at);
  ctx.fillText(`${d.toLocaleDateString('en-GB')} ${d.toLocaleTimeString('en-GB')}`, w - 10, 13);
}

function detectionBox(ctx, box, label, tone) {
  const pad = 6;
  const colour = tone === 'stop' ? '#ff5a4f' : tone === 'amber' ? '#ffb020' : '#2fd27f';
  ctx.strokeStyle = colour; ctx.lineWidth = 2.5;
  ctx.strokeRect(box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2);
  ctx.font = '700 12px "Archivo Variable", "Noto Sans Bengali Variable", sans-serif';
  const tw = ctx.measureText(label).width + 12;
  const lx = Math.min(Math.max(4, box.x - pad), ctx.canvas.width - tw - 4);
  const ly = box.y - pad - 20 < 30 ? box.y + box.h + pad : box.y - pad - 20;
  ctx.fillStyle = colour; ctx.fillRect(lx, ly, tw, 20);
  ctx.fillStyle = '#0d0e0b'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 6, ly + 10);
}

/**
 * Draw one camera frame.
 * - gate cameras: `pass` is the vehicle driving through, `t` its progress 0..1
 * - bay cameras: `parked` lists the vehicles in the bays, `focus` highlights one plate
 */
export function drawCameraFrame(canvas, { camera, at = Date.now(), live = true, pass, t = 0, parked = [], focus }) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const role = camera.role ?? 'entry';
  if (role === 'bay') {
    drawBayBackdrop(ctx, w, h);
    parked.slice(0, 3).forEach((v, i) => {
      const cx = w * (0.22 + i * 0.28);
      const box = drawVehicle(ctx, v, cx, h * 0.92, v.kind === 'bike' ? 0.7 : 0.62);
      if (!focus || samePlate(v.plate, focus)) detectionBox(ctx, box, v.plate, 'go');
    });
    if (!parked.length) {
      ctx.fillStyle = 'rgba(232,230,223,0.5)'; ctx.font = '600 14px "Archivo Variable", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('All bays empty', w / 2, h * 0.62);
    }
  } else {
    const inFrame = pass && t > 0 && t < 1;
    drawGateBackdrop(ctx, w, h, { barrierUp: inFrame && pass.outcome !== 'not-booked' && pass.outcome !== 'review' && t > 0.45 });
    if (inFrame) {
      // drive from the far end of the lane towards the camera, then out of frame
      const e = t < 0.5 ? t / 0.5 : 1;
      const s = 0.35 + e * 0.75;
      const base = h * 0.42 + e * h * 0.5 + (t > 0.75 ? (t - 0.75) * h * 1.6 : 0);
      const box = drawVehicle(ctx, pass, w / 2, base, s, { obscured: pass.outcome === 'review' });
      if (t > 0.3) {
        const o = OUTCOME[pass.outcome] ?? OUTCOME.booked;
        detectionBox(ctx, box, `${pass.outcome === 'review' ? 'Unclear plate' : pass.plate} · ${Math.round((pass.confidence ?? 0.9) * 100)}% · ${o.label}`, o.tone);
      }
    }
  }
  hud(ctx, w, h, { cameraName: camera.name, at, live });
}

/* ---------- simulated traffic ---------- */

/**
 * Pick the next thing a demo camera sees. Returns a plain description; the store applies it.
 * - a held renter whose check-in window is open arrives at the entrance
 * - a parked renter who has stayed a while leaves through the exit
 * - otherwise an unbooked car, bike or pickup passes
 */
export function nextTraffic(st, { now = Date.now(), random = Math.random, checkInOpen }) {
  const cams = (st.cameras ?? []).filter((c) => c.mode === 'synthetic' && c.active !== false && c.role !== 'bay');
  if (!cams.length) return null;
  const spaces = new Set(cams.map((c) => c.spaceId));
  const arriving = st.bookings.filter((b) => b.kind === 'hourly' && b.status === 'held' && b.plate && spaces.has(b.spaceId) && checkInOpen(b, now));
  if (arriving.length && random() < 0.7) {
    const b = arriving[Math.floor(random() * arriving.length)];
    const cam = cams.find((c) => c.spaceId === b.spaceId && c.role === 'entry');
    if (cam) return { cameraId: cam.id, spaceId: b.spaceId, plate: b.plate, dir: 'in' };
  }
  const leaving = st.bookings.filter((b) => b.kind === 'hourly' && b.status === 'active' && b.plate && spaces.has(b.spaceId) && b.renter !== 'you' && now - b.checkInAt > 75 * 60000);
  if (leaving.length && random() < 0.25) {
    const b = leaving[Math.floor(random() * leaving.length)];
    const cam = cams.find((c) => c.spaceId === b.spaceId && c.role === 'exit');
    if (cam) return { cameraId: cam.id, spaceId: b.spaceId, plate: b.plate, dir: 'out' };
  }
  const cam = cams[Math.floor(random() * cams.length)];
  const plate = PASSERS[Math.floor(random() * PASSERS.length)];
  return { cameraId: cam.id, spaceId: cam.spaceId, plate, dir: cam.role === 'exit' ? 'out' : 'in', confidence: random() < 0.15 ? 0.48 + random() * 0.15 : 0.9 + random() * 0.09 };
}
