import { addDays, currentSlot, dayKey, keyToDate, SLOT } from './time.js';

// Fictional inventory for North Dhaka. People, plates, prices and bookings are illustrative.

export const CATEGORIES = {
  'Parking': { code: 'PK', unit: 'space', blurb: 'Cars, vans and fleet vehicles' },
  'Warehouse': { code: 'WH', unit: 'sq ft', blurb: 'Racked and floor storage' },
  'Loading Bay': { code: 'LB', unit: 'bay', blurb: 'Scheduled dock time for trucks' },
  'Truck Yard': { code: 'TY', unit: 'yard', blurb: 'Secure overnight fleet yards' },
  'Cold Storage': { code: 'CS', unit: 'sq ft', blurb: 'Chilled and frozen rooms' },
  'Open Storage': { code: 'OS', unit: 'sq ft', blurb: 'Fenced hardstand' },
  'Container Storage': { code: 'CT', unit: 'container', blurb: 'Lockable 20 ft units' },
  'Fulfilment Hub': { code: 'FH', unit: 'sq ft', blurb: 'Pack, label and dispatch' },
  'Shop Space': { code: 'SH', unit: 'shop', blurb: 'Street-front retail units' },
};
export const CATEGORY_NAMES = Object.keys(CATEGORIES);

export const DETAIL_FIELDS = {
  'Parking': ['Vehicle fit', 'Sedan or SUV, 2 m clearance'],
  'Warehouse': ['Storage setup', 'Pallet racks, forklift access'],
  'Loading Bay': ['Dock equipment', 'Dock leveller, accepts 10-ton trucks'],
  'Truck Yard': ['Truck access', 'Trailers up to 40 ft'],
  'Cold Storage': ['Temperature range', '2–8 °C chilled storage'],
  'Open Storage': ['Surface and cover', 'Fenced concrete, uncovered'],
  'Container Storage': ['Container sizes', '20 ft and 40 ft'],
  'Fulfilment Hub': ['Services included', 'Packing, labelling and dispatch'],
  'Shop Space': ['Floor area and frontage', '220 sq ft, street-facing'],
};

export const HOSTS = {
  you: { name: 'Tanvir Ahmed', org: 'Tongi Garments Ltd.', since: 2024, response: '9 min' },
  h1: { name: 'Nusrat Jahan', org: 'Uttara Realty Partners', since: 2023, response: '14 min' },
  h2: { name: 'Kamal Uddin', org: 'Turag Logistics', since: 2022, response: '22 min' },
  h3: { name: 'Farzana Akter', org: 'Green View Residences', since: 2025, response: '6 min' },
  h4: { name: 'Shafiq Rahman', org: 'Airport Road Holdings', since: 2023, response: '31 min' },
};

export const FACILITIES = {
  tongi: { id: 'tongi', name: 'Tongi Garments', gate: 'Gate 1 · Dock entrance', code: 'SPOTTO-TONGI', area: 'Tongi, Gazipur' },
  greenview: { id: 'greenview', name: 'Green View Residences', gate: 'Gate A · Visitor ramp', code: 'SPOTTO-GREEN-VIEW', area: 'Sector 7, Uttara' },
};

const s = (o) => ({ status: 'live', rating: 4.7, reviews: 12, amenities: [], ...o });

export const SEED_SPACES = [
  s({ id: 1, type: 'Warehouse', name: 'North Uttara Warehouse', area: 'Sector 10, Uttara', at: [700, 372], rate: 42, per: 'month', capacity: 5000, host: 'h1', rating: 4.8, reviews: 31,
    desc: 'Clear-span warehouse a short run from Abdullahpur. Suited to e-commerce stock, distribution and seasonal overflow.',
    specs: [['Clear height', '22 ft'], ['Power', '3-phase'], ['Floor load', '5 t/m²'], ['Dock doors', '2']], amenities: ['24/7 guard', 'CCTV', 'Forklift', 'Generator backup'], photo: 'warehouse' }),
  s({ id: 2, type: 'Parking', name: 'Sector 12 Parking', area: 'Sector 12, Uttara', at: [560, 560], rate: 6000, per: 'month', capacity: 20, host: 'h1', rating: 4.6, reviews: 58,
    desc: 'Covered basement parking with a staffed ramp. Monthly passes for cars and small vans.',
    specs: [['Clearance', '2.2 m'], ['Access', '24/7'], ['Spaces', '20'], ['Surface', 'Covered']], amenities: ['Staffed ramp', 'CCTV', 'EV socket'] }),
  s({ id: 3, type: 'Loading Bay', name: 'Uttara Loading Hub', area: 'Sector 3, Uttara', at: [936, 560], rate: 18000, per: 'month', capacity: 3, host: 'h4', rating: 4.5, reviews: 19,
    desc: 'Three raised docks off Airport Road with scheduled entry. Monthly contracts for regular carriers.',
    specs: [['Docks', '3'], ['Leveller', 'Hydraulic'], ['Max truck', '10 t'], ['Hours', '06–22']], amenities: ['Dock leveller', 'Weighbridge', 'Driver rest area'] }),
  s({ id: 4, type: 'Truck Yard', name: 'Abdullahpur Truck Yard', area: 'Abdullahpur, Uttara', at: [872, 300], rate: 95000, per: 'month', capacity: 1, host: 'h2', rating: 4.4, reviews: 9,
    desc: 'Walled yard beside the Ashulia link road. Room for 14 rigid trucks or 8 trailers overnight.',
    specs: [['Area', '38,000 sq ft'], ['Bays', '14 rigid'], ['Gate', 'Guarded'], ['Lighting', 'Flood']], amenities: ['Night guard', 'Wash bay', 'Fuel nearby'] }),
  s({ id: 5, type: 'Warehouse', name: 'Sector 11 Storage', area: 'Sector 11, Uttara', at: [646, 450], rate: 45, per: 'month', capacity: 3200, host: 'h1', rating: 4.9, reviews: 22,
    desc: 'Ground-floor storage with controlled access and CCTV. Flexible terms from 500 sq ft.',
    specs: [['Clear height', '16 ft'], ['Power', 'Single-phase'], ['Min. area', '500 sq ft'], ['Access', '07–23']], amenities: ['CCTV', 'Pallet jack', 'Office corner'], photo: 'warehouseHD' }),
  s({ id: 6, type: 'Cold Storage', name: 'Uttara Chilled Storage', area: 'Sector 4, Uttara', at: [884, 468], rate: 95, per: 'month', capacity: 1800, host: 'h4', rating: 4.7, reviews: 14,
    desc: 'Refrigerated rooms for food inventory with temperature logging and backup power.',
    specs: [['Range', '2–8 °C'], ['Rooms', '3'], ['Logging', '5 min'], ['Backup', 'Diesel']], amenities: ['Temp alerts', 'Generator backup', 'Food-safe floor'] }),
  s({ id: 7, type: 'Open Storage', name: 'Diabari Open Storage', area: 'Diabari, Dhaka', at: [372, 526], rate: 23, per: 'month', capacity: 6400, host: 'h2', rating: 4.3, reviews: 7,
    desc: 'Fenced, uncovered hardstand for palletised goods and equipment, with room to turn a flatbed.',
    specs: [['Surface', 'Concrete'], ['Fence', '2.4 m'], ['Turning', 'Flatbed'], ['Cover', 'None']], amenities: ['Night guard', 'Flood lights'] }),
  s({ id: 8, type: 'Container Storage', name: 'Tongi Container Depot', area: 'Tongi, Gazipur', at: [1060, 168], rate: 12500, per: 'month', capacity: 10, host: 'h2', rating: 4.6, reviews: 26,
    desc: 'Lockable 20-foot containers for dry stock and equipment, with scheduled truck access.',
    specs: [['Unit', '20 ft'], ['Lock', 'Your padlock'], ['Truck access', 'Scheduled'], ['Units', '10']], amenities: ['CCTV', 'Reach stacker', 'Gate log'] }),
  s({ id: 9, type: 'Fulfilment Hub', name: 'Airport Order Fulfilment Hub', area: 'Airport Road, Khilkhet', at: [994, 884], rate: 58, per: 'month', capacity: 2200, host: 'h4', rating: 4.8, reviews: 41,
    desc: 'Flexible space with packing benches and a dispatch area for e-commerce orders.',
    specs: [['Benches', '12'], ['Dispatch', '2 vans'], ['Internet', 'Fibre'], ['Hours', '24/7']], amenities: ['Packing benches', 'Fibre internet', 'Courier pickup'] }),
  s({ id: 10, type: 'Parking', name: 'Green View Visitor Parking', area: 'Sector 7, Uttara', at: [800, 606], rate: 60, per: 'hour', capacity: 4, host: 'h3', rating: 4.9, reviews: 112, gate: 'greenview', instant: true,
    hourly: { opens: 8, closes: 22, vehicle: 'Car or SUV' },
    desc: 'Covered visitor parking under an apartment block. Show your pass at Gate A and the guard waves you through.',
    specs: [['Clearance', '2.1 m'], ['Spaces', '4'], ['Hours', '08–22'], ['Gate', 'Gate A']], amenities: ['Gate pass', 'Covered', 'Guard on duty'] }),
  s({ id: 11, type: 'Loading Bay', name: 'Tongi Garments Loading Dock', area: 'Tongi, Gazipur', at: [1196, 118], rate: 850, per: 'hour', capacity: 2, host: 'you', rating: 4.8, reviews: 37, gate: 'tongi', instant: true,
    hourly: { opens: 6, closes: 23, vehicle: 'Commercial truck', held: 1 },
    desc: 'Two idle docks at a working garment factory, published by the hour. Check in at Gate 1 before driving to your bay. One more dock stays reserved for company trucks.',
    specs: [['Bookable docks', '2 of 3'], ['Leveller', 'Hydraulic'], ['Max truck', '10 t'], ['Hours', '06–23']], amenities: ['Plate check at gate', 'Dock leveller', 'Forklift on call'], photo: 'warehouse' }),
  s({ id: 12, type: 'Shop Space', name: 'Sector 7 Retail Unit', area: 'Sector 7, Uttara', at: [764, 660], rate: 24000, per: 'month', capacity: 1, host: 'h3', rating: 4.5, reviews: 6,
    desc: 'A 220 sq ft ground-floor shop with street frontage and a rolling shutter.',
    specs: [['Floor area', '220 sq ft'], ['Frontage', '12 ft'], ['Shutter', 'Rolling'], ['Floor', 'Ground']], amenities: ['Street frontage', 'Rolling shutter', 'Water line'] }),
  s({ id: 101, type: 'Warehouse', name: 'Airport Road Fulfilment Centre', area: 'Airport Road, Uttara', at: [962, 716], rate: 48, per: 'month', capacity: 4000, host: 'you', rating: 4.7, reviews: 18,
    desc: 'Ground-floor storage near Airport Road with a covered loading apron and round-the-clock security.',
    specs: [['Clear height', '18 ft'], ['Power', '3-phase'], ['Apron', 'Covered'], ['Access', '24/7']], amenities: ['24/7 guard', 'CCTV', 'Covered apron'], photo: 'warehouseHD' }),
  s({ id: 102, type: 'Parking', name: 'Diabari Fleet Parking', area: 'Diabari, Dhaka', at: [420, 424], rate: 4200, per: 'month', capacity: 16, host: 'you', rating: 4.4, reviews: 11,
    desc: 'Gated outdoor parking for vans and small commercial vehicles, with CCTV and monthly access.',
    specs: [['Spaces', '16'], ['Vehicle', 'Up to 3.5 t'], ['Surface', 'Brick'], ['Access', '24/7']], amenities: ['CCTV', 'Gated', 'Wash point'] }),
];

export const SAMPLE_CAMERAS = [
  { id: 'cam-dock', name: 'Dock camera 02', watches: 'Bay 2', kind: 'dock' },
  { id: 'cam-garage', name: 'Garage camera 01', watches: 'Visitor row', kind: 'garage' },
  { id: 'cam-hub', name: 'Hub camera 03', watches: 'Dispatch area', kind: 'hub' },
];

export const PLATES = {
  hero: 'ঢাকা মেট্রো-ট ১১-২৩৪৫',
  meghna: 'ঢাকা মেট্রো-ন ১৪-৫৮২১',
  delta: 'গাজীপুর-ড ১২-০৪৪৭',
  rupsha: 'ঢাকা মেট্রো-ট ২০-৭৭১৩',
  car: 'ঢাকা মেট্রো-গ ৩৪-১১০৯',
  stranger: 'চট্ট মেট্রো-ট ১১-৯০২৬',
};

export function photoUrl(name) {
  if (!name) return null;
  return name.startsWith('data:') ? name : `/images/${name}.webp`;
}

function emptyDay() {
  return '0'.repeat(48);
}

export function openingDay(opens, closes) {
  return Array.from({ length: 48 }, (_, i) => (i >= opens * 2 && i < closes * 2 ? '1' : '0')).join('');
}

function booking(o) {
  const subtotal = o.subtotal;
  const fee = Math.round(subtotal * 0.02);
  return { qty: 1, months: 1, pay: 'bKash', createdAt: Date.now() - 86400000 * 2, events: [], ...o, fee, total: subtotal + fee };
}

export function seedState() {
  const today = dayKey();
  const slot = currentSlot();
  // Keep the hero reservation open "now" whenever the demo is loaded, within dock hours (06–23).
  const heroFrom = Math.min(Math.max(slot - 1, 12), 40) * SLOT;
  const close = 23 * 60;
  const availability = { 11: {} };
  for (let d = -1; d < 14; d++) {
    const key = addDays(today, d);
    // Later Fridays stay closed for the factory's weekly day off; today is always open for the demo.
    availability[11][key] = d >= 2 && keyToDate(key).getDay() === 5 ? emptyDay() : openingDay(6, 23);
  }

  const bookings = [
    booking({ ref: 'SP-7K2Q', spaceId: 11, kind: 'hourly', renter: 'you', plate: PLATES.hero, date: today, from: heroFrom, to: heroFrom + 120, bay: 'Bay 2', subtotal: 1700, status: 'confirmed', createdAt: Date.now() - 3600000 * 20 }),
    booking({ ref: 'SP-M4RV', spaceId: 2, kind: 'monthly', renter: 'you', plate: PLATES.car, qty: 2, months: 3, start: addDays(today, 7), subtotal: 36000, status: 'confirmed', pay: 'Card' }),
    booking({ ref: 'SP-H8DN', spaceId: 10, kind: 'hourly', renter: 'you', plate: PLATES.car, date: addDays(today, 2), from: 18 * 60, to: 21 * 60, subtotal: 180, status: 'confirmed', pay: 'Nagad' }),
    booking({ ref: 'SP-C2XW', spaceId: 3, kind: 'monthly', renter: 'you', plate: PLATES.hero, qty: 1, months: 1, start: addDays(today, -65), subtotal: 18000, status: 'completed', pay: 'Nagad', createdAt: Date.now() - 86400000 * 70 }),
    booking({ ref: 'SP-Q9FA', spaceId: 1, kind: 'monthly', renter: 'you', plate: PLATES.hero, qty: 1000, months: 1, start: addDays(today, 15), subtotal: 42000, status: 'cancelled', createdAt: Date.now() - 86400000 * 5 }),
    // Other renters at the host's dock and the residential gate.
    booking({ ref: 'SP-N3MD', spaceId: 11, kind: 'hourly', renter: 'Meghna Distribution', plate: PLATES.meghna, date: today, from: 8 * 60, to: 9 * 60 + 30, bay: 'Bay 3', subtotal: 1275, status: 'completed', checkInAt: Date.now() - 3600000 * 5, checkOutAt: Date.now() - 3600000 * 4 }),
    booking({ ref: 'SP-D7LT', spaceId: 11, kind: 'hourly', renter: 'Delta Delivery', plate: PLATES.delta, date: today, from: heroFrom + 30, to: Math.min(heroFrom + 150, close), bay: 'Bay 3', subtotal: 1700, status: 'arriving' }),
    ...(heroFrom + 150 < close ? [booking({ ref: 'SP-R5UP', spaceId: 11, kind: 'hourly', renter: 'Rupsha Traders', plate: PLATES.rupsha, date: today, from: heroFrom + 120, to: Math.min(heroFrom + 210, close), bay: 'Bay 2', subtotal: 1275, status: 'confirmed' })] : []),
    booking({ ref: 'SP-T1KB', spaceId: 11, kind: 'hourly', renter: 'Meghna Distribution', plate: PLATES.meghna, date: addDays(today, 1), from: 9 * 60, to: 12 * 60, bay: 'Bay 2', subtotal: 2550, status: 'confirmed' }),
    booking({ ref: 'SP-V6EG', spaceId: 101, kind: 'monthly', renter: 'Meghna Distribution', plate: PLATES.meghna, qty: 800, months: 2, start: addDays(today, 12), subtotal: 76800, status: 'confirmed', createdAt: Date.now() - 86400000 * 12 }),
    booking({ ref: 'SP-B2YJ', spaceId: 102, kind: 'monthly', renter: 'Delta Delivery', plate: PLATES.delta, qty: 3, months: 1, start: addDays(today, -60), subtotal: 12600, status: 'completed', createdAt: Date.now() - 86400000 * 62 }),
    booking({ ref: 'SP-G4WS', spaceId: 10, kind: 'hourly', renter: 'Arif Hasan', plate: 'ঢাকা মেট্রো-গ ২৭-৪৪১০', date: today, from: Math.max(slot - 2, 16) * SLOT, to: Math.max(slot - 2, 16) * SLOT + 120, subtotal: 120, status: 'on-site', checkInAt: Date.now() - 1800000 }),
  ];

  const gateEvents = [
    { id: 'e1', at: Date.now() - 3600000 * 5, facility: 'tongi', ref: 'SP-N3MD', plate: PLATES.meghna, kind: 'check-in', method: 'scan', note: 'Plate matched · 98%' },
    { id: 'e2', at: Date.now() - 3600000 * 4, facility: 'tongi', ref: 'SP-N3MD', plate: PLATES.meghna, kind: 'check-out', method: 'scan', note: 'Departed Bay 3' },
    { id: 'e3', at: Date.now() - 3600000 * 2.4, facility: 'tongi', ref: null, plate: PLATES.stranger, kind: 'denied', method: 'scan', note: 'No reservation at this gate' },
    { id: 'e4', at: Date.now() - 1800000, facility: 'greenview', ref: 'SP-G4WS', plate: 'ঢাকা মেট্রো-গ ২৭-৪৪১০', kind: 'check-in', method: 'scan', note: 'Plate matched · 96%' },
    { id: 'e5', at: Date.now() - 600000, facility: 'tongi', ref: 'SP-D7LT', plate: PLATES.delta, kind: 'arrival', method: 'app', note: 'Driver is 6 min away' },
  ];

  return {
    version: 4,
    spaces: SEED_SPACES,
    bookings,
    availability,
    saved: [1, 10],
    gateEvents,
    notifications: [
      { id: 'n1', at: Date.now() - 600000, to: 'host', title: 'Delta Delivery is on the way', body: 'SP-D7LT · Bay 3 · arriving in about 6 minutes', href: '/host/reservations' },
      { id: 'n2', at: Date.now() - 3600000 * 3, to: 'host', title: 'Rupsha Traders booked Bay 2', body: `Today · from ${String(Math.floor((heroFrom + 120) / 60)).padStart(2, '0')}:${(heroFrom + 120) % 60 ? '30' : '00'}`, href: '/host/reservations' },
      { id: 'n3', at: Date.now() - 3600000 * 20, to: 'renter', title: 'Booking confirmed', body: 'SP-7K2Q · Tongi Garments Loading Dock', href: '/trips/SP-7K2Q' },
    ],
    cameras: [],
    alerts: [],
    profile: { name: 'Samiha Rahman', company: 'Rahman Apparel Sourcing', phone: '+880 1711-000000', email: 'samiha@example.com', vehicles: [PLATES.hero, PLATES.car], pay: 'bKash' },
    host: { name: 'Tanvir Ahmed', facility: 'tongi', payoutMethod: 'Bank · DBBL ••42' },
    gate: { facility: 'tongi', guard: 'Abdul Karim' },
    seenTour: false,
  };
}

// Twelve weeks of illustrative host revenue for the earnings chart.
export const EARNINGS_HISTORY = [38200, 41600, 39900, 46300, 52100, 49800, 57400, 61200, 58900, 66400, 71800, 74300];
