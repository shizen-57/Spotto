import { addDays, currentSlot, dayKey, SLOT } from './time.js';
import { SEED_CAMERAS, seedSightings } from './anpr.js';

// Illustrative Bangladesh-market inventory (North Dhaka & Gazipur).
// Rates are grounded in Dhaka/Gazipur commercial & industrial market benchmarks.

/** Bump when the sample data changes shape; older saved data is replaced with a fresh demo. */
export const DATA_VERSION = 14;

export const HOLD_MINUTES = 30; // hourly spots are released if nobody arrives within 30 min
export const LONG_HOLD_HOURS = 12; // term slots are released if nobody checks in within 12 h of arrival
export const BILL_STEP = 30; // hourly use is billed per started 30 minutes

/** Term services (weekly / monthly) use a simple 08:00–20:00 arrival window. */
export const TERM_ARRIVAL_OPENS = 8 * 60;
export const TERM_ARRIVAL_CLOSES = 20 * 60;
export const TERM_PAYMENT_SPLIT = 0.2; // 20% advance at booking, balance on checkout

/** Hourly advance is 50% (half) of the space's hourly rate. */
export function hourlyAdvance(space) {
  return Math.max(10, Math.round((space?.rate ?? 40) * 0.5));
}

/** Seed helper: 20% advance on one month of the listed rate. */
export function termAdvance(space, qty = 1) {
  return Math.max(50, Math.round(space.rate * qty * TERM_PAYMENT_SPLIT));
}

export const CATEGORIES = {
  'Parking': { code: 'PK', unit: 'space', blurb: 'Cars, vans and fleet vehicles' },
  'Warehouse': { code: 'WH', unit: 'sq ft', blurb: 'Racked and floor storage' },
  'Loading Bay': { code: 'LB', unit: 'bay', blurb: 'Dock time for trucks' },
  'Truck Yard': { code: 'TY', unit: 'yard', blurb: 'Secure overnight fleet yards' },
  'Cold Storage': { code: 'CS', unit: 'sq ft', blurb: 'Chilled and frozen rooms' },
  'Open Storage': { code: 'OS', unit: 'sq ft', blurb: 'Fenced hardstand' },
  'Container Storage': { code: 'CT', unit: 'container', blurb: 'Lockable containers' },
  'Shop Space': { code: 'SH', unit: 'shop', blurb: 'Street-front retail units' },
};
export const CATEGORY_NAMES = Object.keys(CATEGORIES);

export const REQUEST_TYPES = new Set(['Open Storage', 'Container Storage']);
export const VEHICLE_TYPES = new Set(['Parking', 'Loading Bay', 'Truck Yard']);

export const DETAIL_FIELDS = {
  'Parking': ['Vehicle fit', 'Sedan or SUV, 2 m clearance'],
  'Warehouse': ['Storage setup', 'Pallet racks, forklift access'],
  'Loading Bay': ['Dock equipment', 'Dock leveller, accepts 10-ton trucks'],
  'Truck Yard': ['Truck access', 'Trailers up to 40 ft'],
  'Cold Storage': ['Temperature range', '2–8 °C chilled storage'],
  'Open Storage': ['Surface and cover', 'Fenced concrete, uncovered'],
  'Container Storage': ['Container sizes', '20 ft and 40 ft'],
  'Shop Space': ['Floor area and frontage', '220 sq ft, street-facing'],
};

export const HOSTS = {
  you: { name: 'Tanvir Ahmed', org: 'Tongi Garments Ltd.', since: 2024, response: '9 min', phone: '01819000042', email: 'tanvir@tongigarments.example' },
  h1: { name: 'Nusrat Jahan', org: 'Uttara Realty Partners', since: 2023, response: '14 min' },
  h2: { name: 'Kamal Uddin', org: 'Turag Logistics', since: 2022, response: '22 min' },
  h3: { name: 'Farzana Akter', org: 'Green View Residences', since: 2025, response: '6 min' },
  h4: { name: 'Shafiq Rahman', org: 'Airport Road Holdings', since: 2023, response: '31 min' },
  h5: { name: 'Mahmudul Hasan', org: 'Padma Cold Chain Ltd.', since: 2021, response: '11 min' },
  h6: { name: 'Rezaul Karim', org: 'Gazipur Depot Corp.', since: 2022, response: '18 min' },
};

export const DEMO_RENTERS = [
  { id: 'you', name: 'Samiha Rahman', company: 'Rahman Apparel Sourcing', phone: '01711000000', email: 'samiha@example.com', vehicles: ['ঢাকা মেট্রো-ট ১১-২৩৪৫', 'ঢাকা মেট্রো-গ ৩৪-১১০৯'], pay: 'bKash' },
  { id: 'renter2', name: 'Arif Hasan', company: 'Meghna Distribution', phone: '01911223344', email: 'arif@meghnadist.example', vehicles: ['ঢাকা মেট্রো-ন ১৪-৫৮২১', 'ঢাকা মেট্রো-গ ২৭-৪৪১০'], pay: 'Nagad' },
];

const s = (o) => ({ status: 'live', rating: 4.7, reviews: 12, amenities: [], ...o });

// Sample listings: addresses and pins are illustrative points in Uttara, Diabari and Tongi.
// Rates reflect Dhaka/Gazipur benchmarks:
// - Parking: ৳30–60/hr · Warehouse: ৳20–35/sqft outskirts, ৳40–70/sqft Dhaka
// - Cold Storage: ৳100–150/sqft/mo · Truck Yard: ৳95k/mo yard or ৳100–300/day per truck
// - Shop Space: ৳15k–30k/mo (200-300 sqft) · Loading Bay: ৳850/hr or ৳18k/mo
export const SEED_SPACES = [
  s({ id: 1, type: 'Warehouse', name: 'North Uttara Warehouse', area: 'Sector 10, Uttara', address: 'Plot 14, Road 7, Sector 10, Uttara, Dhaka 1230', landmark: 'Behind Rajlakshmi Complex, east gate', ll: [23.8813, 90.3956], rate: 45, per: 'month', capacity: 5000, host: 'h1', rating: 4.8, reviews: 31,
    desc: 'Racked warehouse a short run from Abdullahpur, with three dock doors and a staging area. Suited to e-commerce stock, distribution and seasonal overflow.',
    specs: [['Clear height', '22 ft'], ['Power', '3-phase'], ['Floor load', '5 t/m²'], ['Dock doors', '3']], amenities: ['24/7 guard', 'CCTV', 'Forklift', 'Generator backup'] }),
  s({ id: 2, type: 'Parking', name: 'Sector 12 Parking', area: 'Sector 12, Uttara', address: 'House 22, Road 3, Sector 12, Uttara, Dhaka 1230', landmark: 'Basement entrance on Road 3', ll: [23.8756, 90.3826], rate: 40, per: 'hour', capacity: 20, host: 'h1', rating: 4.6, reviews: 58,
    hourly: { opens: 0, closes: 24 },
    desc: 'Covered basement parking with a staffed ramp, open around the clock. Pay half the hourly rate to hold; settle the rest when you drive out.',
    specs: [['Clearance', '2.1 m'], ['Hours', '24/7'], ['Spaces', '20'], ['Surface', 'Covered']], amenities: ['Staffed ramp', 'CCTV', 'EV socket'] }),
  s({ id: 3, type: 'Loading Bay', name: 'Uttara Loading Hub', area: 'Sector 3, Uttara', address: 'Plot 5, Road 14, Sector 3, Uttara, Dhaka 1230', landmark: 'Opposite Uttara Model Town Park', ll: [23.8663, 90.4074], rate: 18000, per: 'month', capacity: 3, host: 'h4', rating: 4.5, reviews: 19,
    desc: 'Three raised docks off Airport Road with scheduled entry. Available for weekly or monthly carrier contracts.',
    specs: [['Docks', '3'], ['Leveller', 'Hydraulic'], ['Max truck', '10 t'], ['Hours', '06–22']], amenities: ['Dock leveller', 'Weighbridge', 'Driver rest area'] }),
  s({ id: 4, type: 'Truck Yard', name: 'Abdullahpur Truck Yard', area: 'Abdullahpur, Uttara', address: 'Dhaka–Mymensingh Highway, Abdullahpur, Uttara, Dhaka 1230', landmark: '200 m north of Abdullahpur bus stand', ll: [23.8903, 90.3900], rate: 95000, per: 'month', capacity: 1, host: 'h2', rating: 4.4, reviews: 9,
    desc: 'Walled yard beside the Ashulia link road. Room for 14 rigid trucks or 8 trailers overnight, bookable weekly or monthly.',
    specs: [['Area', '38,000 sq ft'], ['Bays', '14 rigid'], ['Gate', 'Guarded'], ['Lighting', 'Flood']], amenities: ['Night guard', 'Wash bay', 'Fuel nearby'] }),
  s({ id: 5, type: 'Warehouse', name: 'Sector 11 Storage', area: 'Sector 11, Uttara', address: 'House 31, Road 18, Sector 11, Uttara, Dhaka 1230', landmark: 'Ground floor, roller shutter on the left', ll: [23.8776, 90.3845], rate: 48, per: 'month', capacity: 3200, host: 'h6', rating: 4.9, reviews: 22,
    desc: 'Ground-floor storage with controlled access and CCTV. Flexible weekly and monthly terms from 500 sq ft.',
    specs: [['Clear height', '16 ft'], ['Power', 'Single-phase'], ['Min. area', '500 sq ft'], ['Access', '07–23']], amenities: ['CCTV', 'Pallet jack', 'Office corner'] }),
  s({ id: 6, type: 'Cold Storage', name: 'Uttara Chilled Storage', area: 'Sector 4, Uttara', address: 'Plot 9, Road 2, Sector 4, Uttara, Dhaka 1230', landmark: 'Blue gate beside the pharmacy', ll: [23.8801, 90.4056], rate: 120, per: 'month', capacity: 1800, host: 'h5', rating: 4.7, reviews: 14,
    desc: 'Refrigerated rooms for perishables and pharmaceuticals with 5-minute temperature logging and diesel backup.',
    specs: [['Range', '2–8 °C'], ['Rooms', '3'], ['Logging', '5 min'], ['Backup', 'Diesel']], amenities: ['Temp alerts', 'Generator backup', 'Food-safe floor'] }),
  s({ id: 7, type: 'Open Storage', name: 'Diabari Open Storage', area: 'Diabari, Dhaka', address: 'Plot 40, Diabari Main Road, Turag, Dhaka 1230', landmark: 'Fenced yard past the Diabari metro depot', ll: [23.8739, 90.3680], rate: 24, per: 'month', capacity: 6400, host: 'h2', rating: 4.3, reviews: 7,
    desc: 'Fenced, uncovered hardstand for palletised goods and equipment, with room to turn a flatbed.',
    specs: [['Surface', 'Concrete'], ['Fence', '2.4 m'], ['Turning', 'Flatbed'], ['Cover', 'None']], amenities: ['Night guard', 'Flood lights'] }),
  s({ id: 8, type: 'Container Storage', name: 'Tongi Container Depot', area: 'Tongi, Gazipur', address: 'Plot 12, BSCIC Industrial Area, Tongi, Gazipur 1710', landmark: 'Gate 2 of the BSCIC estate', ll: [23.9022, 90.4126], rate: 12500, per: 'month', capacity: 10, host: 'h6', rating: 4.6, reviews: 26,
    desc: 'Lockable containers for dry stock and equipment, with scheduled truck access.',
    specs: [['Units', '20 ft and 40 ft'], ['Lock', 'Your padlock'], ['Truck access', 'Scheduled'], ['Yard', 'Paved']], amenities: ['CCTV', 'Reach stacker', 'Gate log'] }),
  s({ id: 10, type: 'Parking', name: 'Green View Visitor Parking', area: 'Sector 7, Uttara', address: 'House 6, Road 15, Sector 7, Uttara, Dhaka 1230', landmark: 'Visitor parking at the Green View building', ll: [23.8768, 90.3973], rate: 60, per: 'hour', capacity: 4, host: 'h3', rating: 4.9, reviews: 112,
    hourly: { opens: 8, closes: 22 },
    desc: 'Covered visitor parking under an apartment block. Show your booking at the ramp and park in any free bay.',
    specs: [['Clearance', '2.1 m'], ['Spaces', '4'], ['Hours', '08–22'], ['Surface', 'Covered']], amenities: ['Covered', 'Guard on duty', 'Lift access'] }),
  s({ id: 11, type: 'Loading Bay', name: 'Tongi Garments Loading Dock', area: 'Tongi, Gazipur', address: 'Plot 27, Station Road, Tongi, Gazipur 1710', landmark: 'Tongi Garments main gate, dock 2', ll: [23.8987, 90.4092], rate: 850, per: 'hour', capacity: 2, host: 'you', rating: 4.8, reviews: 37,
    hourly: { opens: 6, closes: 23 },
    desc: 'Two idle docks at a working garment factory, rented by the hour. Report to the security office at Gate 1 before driving to your bay.',
    specs: [['Bookable docks', '2 of 3'], ['Leveller', 'Hydraulic'], ['Max truck', '10 t'], ['Hours', '06–23']], amenities: ['Dock leveller', 'Forklift on call', 'Security office'] }),
  s({ id: 12, type: 'Shop Space', name: 'Sector 7 Retail Unit', area: 'Sector 7, Uttara', address: 'Shop 4, House 10, Road 13, Sector 7, Uttara, Dhaka 1230', landmark: 'Street-facing unit on Road 13', ll: [23.8775, 90.3981], rate: 24000, per: 'month', capacity: 1, host: 'h3', rating: 4.5, reviews: 6,
    desc: 'A 220 sq ft ground-floor shop with street frontage and a rolling shutter. Bookable for weekly or monthly terms.',
    specs: [['Floor area', '220 sq ft'], ['Frontage', '12 ft'], ['Shutter', 'Rolling'], ['Floor', 'Ground']], amenities: ['Street frontage', 'Rolling shutter', 'Water line'] }),
  s({ id: 101, type: 'Warehouse', name: 'Airport Road Storage Centre', area: 'Airport Road, Uttara', address: 'Plot 3, Airport Road, Uttara, Dhaka 1230', landmark: 'Service lane off Airport Road', ll: [23.8714, 90.4004], rate: 52, per: 'month', capacity: 4000, host: 'you', rating: 4.7, reviews: 18,
    desc: 'Ground-floor storage near Airport Road with a covered loading apron and round-the-clock security.',
    specs: [['Clear height', '18 ft'], ['Power', '3-phase'], ['Apron', 'Covered'], ['Access', '24/7']], amenities: ['24/7 guard', 'CCTV', 'Covered apron'] }),
  s({ id: 102, type: 'Parking', name: 'Diabari Fleet Parking', area: 'Diabari, Dhaka', address: 'Plot 18, Diabari Main Road, Turag, Dhaka 1230', landmark: 'Open lot beside the Diabari bridge', ll: [23.8810, 90.3708], rate: 50, per: 'hour', capacity: 16, host: 'you', rating: 4.4, reviews: 11,
    hourly: { opens: 0, closes: 24 },
    desc: 'Gated outdoor parking for vans and small commercial vehicles, with CCTV. Open around the clock and charged by the hour.',
    specs: [['Spaces', '16'], ['Vehicle', 'Up to 3.5 t'], ['Surface', 'Brick'], ['Hours', '24/7']], amenities: ['CCTV', 'Gated', 'Wash point'] }),
  s({ id: 103, type: 'Open Storage', name: 'Tongi Factory Back Yard', area: 'Tongi, Gazipur', address: 'Plot 27, Station Road, Tongi, Gazipur 1710', landmark: 'Rear gate of Tongi Garments', ll: [23.8996, 90.4071], rate: 22, per: 'month', capacity: 9000, host: 'you', rating: null, reviews: 0,
    desc: 'Paved yard behind the sewing floor. Suits palletised fabric rolls, machinery and crates under tarpaulin.',
    specs: [['Surface', 'Paved'], ['Fence', 'Brick wall'], ['Truck access', 'Gate 2'], ['Cover', 'None']], amenities: ['Night guard', 'Forklift on call'] }),
];

export const PLATES = {
  hero: 'ঢাকা মেট্রো-ট ১১-২৩৪৫',
  meghna: 'ঢাকা মেট্রো-ন ১৪-৫৮২১',
  delta: 'গাজীপুর-ড ১২-০৪৪৭',
  rupsha: 'ঢাকা মেট্রো-ট ২০-৭৭১৩',
  car: 'ঢাকা মেট্রো-গ ৩৪-১১০৯',
};

export function openingDay(opens, closes) {
  return Array.from({ length: 48 }, (_, i) => (i >= opens * 2 && i < closes * 2 ? '1' : '0')).join('');
}

const fee = (n) => Math.round(n * 0.02);
const at = (day, minutes) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 0, minutes).getTime(); };

function monthly(o) {
  const subtotal = o.subtotal ?? 0;
  const total = subtotal + fee(subtotal);
  return {
    kind: 'monthly', term: 'month', count: o.months ?? 1, qty: 1, months: 1,
    pay: 'bKash', createdAt: Date.now() - 86400000 * 2,
    ...o, fee: fee(subtotal), total,
    advance: o.advance ?? Math.ceil(total * TERM_PAYMENT_SPLIT),
    balanceDue: o.balanceDue ?? total - (o.advance ?? Math.ceil(total * TERM_PAYMENT_SPLIT)),
  };
}

function hourly(o) {
  const space = SEED_SPACES.find((x) => x.id === o.spaceId) ?? { rate: 50 };
  return { kind: 'hourly', advance: hourlyAdvance(space), pay: 'bKash', createdAt: Date.now() - 3600000 * 3, ...o };
}

/** Bill for an ended session: started 30-minute blocks at the hourly rate, plus the 2% fee. */
export function sessionBill(rate, minutes) {
  const blocks = Math.max(1, Math.ceil(minutes / BILL_STEP));
  const subtotal = Math.round((rate * blocks * BILL_STEP) / 60);
  return { blocks, billedMinutes: blocks * BILL_STEP, subtotal, fee: fee(subtotal), total: subtotal + fee(subtotal) };
}

export function seedState() {
  const today = dayKey();
  const now = Date.now();
  const slot = currentSlot();
  const nextSlot = Math.min(Math.max(slot + 2, 14), 42) * SLOT;
  const minutesAgo = (m) => now - m * 60000;
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const startedAgo = (m) => Math.max(0, nowMin - m);
  const availability = { 11: {} };
  for (let d = -1; d < 14; d++) availability[11][addDays(today, d)] = openingDay(6, 23);

  const bookings = [
    hourly({ ref: 'SP-7K2Q', spaceId: 10, renter: 'you', plate: PLATES.car, date: today, from: Math.floor(startedAgo(50) / SLOT) * SLOT, status: 'active', checkInAt: minutesAgo(48) }),
    hourly({ ref: 'SP-H8DN', spaceId: 11, renter: 'you', plate: PLATES.hero, date: addDays(today, 1), from: 10 * 60, status: 'held', pay: 'Nagad', createdAt: minutesAgo(90) }),
    monthly({ ref: 'SP-M4RV', spaceId: 5, renter: 'you', qty: 600, term: 'day', count: 90, start: addDays(today, 7), subtotal: 86400, status: 'confirmed', pay: 'Card' }),
    { ref: 'SP-R2QT', spaceId: 7, kind: 'request', renter: 'you', start: addDays(today, 10), term: 'day', count: 90, months: 3, goods: 'Machinery and spare parts', size: 'About 40 pallets and two lathes', status: 'quoted', quote: { monthly: 55200, note: 'Corner plot by the gate, about 2,300 sq ft. Forklift on call at no charge.' }, createdAt: now - 86400000 * 1.5 },
    monthly({ ref: 'SP-C2XW', spaceId: 3, renter: 'you', plate: PLATES.hero, start: addDays(today, -65), subtotal: 18000, status: 'completed', pay: 'Nagad', finalPaid: true, finalPaidAt: now - 86400000 * 35, endedAt: now - 86400000 * 35, createdAt: now - 86400000 * 70 }),
    monthly({ ref: 'SP-Q9FA', spaceId: 1, renter: 'you', qty: 1000, term: 'day', count: 30, start: addDays(today, 15), subtotal: 45000, status: 'cancelled', createdAt: now - 86400000 * 5 }),
    ...(nowMin > 9 * 60 + 40 ? [hourly({ ref: 'SP-N3MD', spaceId: 11, renter: 'Meghna Distribution', plate: PLATES.meghna, date: today, from: 8 * 60, status: 'completed', checkInAt: minutesAgo(nowMin - 8 * 60 - 4), endedAt: minutesAgo(nowMin - 9 * 60 - 28), usedMinutes: 84, ...sessionBill(850, 84), duePaid: sessionBill(850, 84).total - 425, createdAt: now - 86400000 })] : []),
    hourly({ ref: 'SP-D7LT', spaceId: 11, renter: 'Delta Delivery', plate: PLATES.delta, date: today, from: Math.floor(startedAgo(40) / SLOT) * SLOT, status: 'active', checkInAt: minutesAgo(37) }),
    hourly({ ref: 'SP-R5UP', spaceId: 11, renter: 'Rupsha Traders', plate: PLATES.rupsha, date: today, from: nextSlot, status: 'held', createdAt: minutesAgo(140) }),
    hourly({ ref: 'SP-T1KB', spaceId: 11, renter: 'Meghna Distribution', plate: PLATES.meghna, date: addDays(today, 1), from: 9 * 60, status: 'held' }),
    monthly({ ref: 'SP-V6EG', spaceId: 101, renter: 'Meghna Distribution', qty: 800, term: 'day', count: 60, start: addDays(today, 12), subtotal: 83200, status: 'confirmed', createdAt: now - 86400000 * 12 }),
    hourly({ ref: 'SP-B2YJ', spaceId: 102, renter: 'Delta Delivery', plate: PLATES.delta, date: addDays(today, -1), from: 14 * 60, status: 'completed', checkInAt: at(addDays(today, -1), 14 * 60 + 5), endedAt: at(addDays(today, -1), 17 * 60 + 40), usedMinutes: 215, ...sessionBill(50, 215), duePaid: sessionBill(50, 215).total - 25, createdAt: now - 86400000 * 2 }),
    { ref: 'SP-K8WE', spaceId: 103, kind: 'request', renter: 'Rupsha Traders', start: addDays(today, 5), term: 'day', count: 60, months: 2, goods: 'Fabric rolls on pallets', size: 'Around 60 pallets, stacked two high', note: 'We need forklift help on delivery day.', status: 'requested', createdAt: minutesAgo(200) },
    // Diabari Fleet Parking (your listing): cameras read these plates at the gate.
    hourly({ ref: 'SP-P6CV', spaceId: 102, renter: 'Sohel Rana', plate: 'ঢাকা মেট্রো-খ ১৫-৮৮২০', date: today, from: Math.floor(startedAgo(66) / SLOT) * SLOT, status: 'active', checkInAt: minutesAgo(64) }),
    hourly({ ref: 'SP-L9BK', spaceId: 102, renter: 'Nabil Ahmed', plate: 'ঢাকা মেট্রো-ল ১৯-৩৩০৮', date: today, from: Math.floor(startedAgo(20) / SLOT) * SLOT, status: 'active', checkInAt: minutesAgo(18) }),
    hourly({ ref: 'SP-W3HR', spaceId: 102, renter: 'Tareq Aziz', plate: 'ঢাকা মেট্রো-হ ৫৪-২২১৭', date: today, from: nowMin % SLOT < 20 ? nowMin - (nowMin % SLOT) : nowMin - (nowMin % SLOT) + SLOT, status: 'held', createdAt: minutesAgo(35) }),
    hourly({ ref: 'SP-G4WS', spaceId: 10, renter: 'Arif Hasan', plate: 'ঢাকা মেট্রো-গ ২৭-৪৪১০', date: today, from: Math.floor(startedAgo(25) / SLOT) * SLOT, status: 'active', checkInAt: minutesAgo(22) }),
  ];

  const cameras = SEED_CAMERAS.map((c) => ({ ...c }));
  return {
    version: DATA_VERSION,
    spaces: SEED_SPACES,
    bookings,
    availability,
    saved: [1, 10],
    cameras,
    sightings: seedSightings(bookings, cameras, now),
    anpr: { paused: false },
    notifications: [
      { id: 'n1', at: minutesAgo(200), to: 'host', title: 'New storage request', body: 'Rupsha Traders · Tongi Factory Back Yard · 2 months', href: '/host/reservations?tab=requests' },
      { id: 'n2', at: minutesAgo(140), to: 'host', title: 'Rupsha Traders booked the dock', body: 'SP-R5UP · arriving today', href: '/host/reservations' },
      { id: 'n3', at: now - 3600000 * 20, to: 'renter', title: 'Quote received', body: 'Diabari Open Storage · ৳55,200 / month', href: '/trips/SP-R2QT' },
      { id: 'ai-1', at: minutesAgo(30), to: 'host', kind: 'ai', title: 'AI spotted idle space', body: 'Gate 1 dock empty for 3 hours · list it to earn ৳1,700 today', href: '/host/cameras' },
    ],
    profile: { ...DEMO_RENTERS[0] },
    host: { ...HOSTS.you, payoutMethod: 'Bank · DBBL ••42' },
  };
}

// Twelve weeks of illustrative host revenue for the earnings chart.
export const EARNINGS_HISTORY = [38200, 41600, 39900, 46300, 52100, 49800, 57400, 61200, 58900, 66400, 71800, 74300];
