import { A, categoryIcons } from "./images.js";
import { sampleCameras } from './vacancy.js';

const paths={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>',saved:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',back:'<path d="m12 5-7 7 7 7M5 12h15"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',filter:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',heart:'<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',warehouse:'<path d="m2 9 10-6 10 6v12H2zM7 21V11h10v10M7 15h10M7 18h10"/>',box:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7 4.5l10 5"/>',size:'<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',height:'<path d="M12 3v18m-5-5 5 5 5-5M7 8l5-5 5 5"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',shield:'<path d="m12 2 9 4v6c0 6-9 10-9 10s-9-4-9-10V6zM8 12l3 3 5-6"/>',truck:'<path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',card:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h5"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3 6 0 1 3 3 1 2 5-2 4-3 1-1 4H9l-1-4-3-1-2-4 2-5 3-1z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3M12 18h.01"/>',logout:'<path d="M10 3H4v18h6M9 12h12m-4-4 4 4-4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',coins:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v5c0 4 16 4 16 0V5M4 10v5c0 4 16 4 16 0v-5M4 15v4c0 4 16 4 16 0v-4"/>',check:'<path d="m5 12 4 4L19 6"/>',share:'<path d="M12 15V3m-4 4 4-4 4 4M5 10H3v11h18V10h-2"/>',edit:'<path d="m4 16 12-12 4 4L8 20H4z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M9 16a5 5 0 0 1 6 0M12 20h.01"/>',signal:'<path d="M4 20v-4M9 20v-8M14 20V8M19 20V3" stroke-width="3"/>',battery:'<rect x="2" y="6" width="18" height="12" rx="2"/><path d="M22 10v4"/><rect x="4" y="8" width="14" height="8" fill="currentColor" stroke="none"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>'};
const I=(n)=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths[n]||paths.box}</svg>`;
const logo=`<svg viewBox="0 0 32 40" aria-hidden="true"><path fill="currentColor" d="M16 1C7 1 1 8 1 16c0 8 8 16 11 19l4-5-5-6C8 20 7 18 7 15a9 9 0 0 1 18 0c0 3-1 5-4 9l-5 6 4 5c3-3 11-11 11-19C31 8 25 1 16 1Z"/><path fill="currentColor" d="m16 29 6 6-6 5-6-5z"/></svg>Spotto`;
Object.assign(paths, {
  camera: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke-width="2"/>',
  center: '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  minus: '<path d="M5 12h14"/>'
});
const categories = {
  'Parking': { unit: 'space', rateUnit: 'space / month', image: 'parking' },
  'Warehouse': { unit: 'sq ft', rateUnit: 'sq ft / month', image: 'warehouse' },
  'Loading Bay': { unit: 'bay', rateUnit: 'bay / month', image: 'loading' },
  'Truck Yard': { unit: 'yard', rateUnit: 'month', image: 'yard' },
  'Cold Storage': { unit: 'sq ft', rateUnit: 'sq ft / month', image: 'warehouseHD' },
  'Open Storage': { unit: 'sq ft', rateUnit: 'sq ft / month', image: 'yard' },
  'Container Storage': { unit: 'container', rateUnit: 'container / month', image: 'yard' },
  'Fulfilment Hub': { unit: 'sq ft', rateUnit: 'sq ft / month', image: 'warehouse' },
  'Shop Space': { unit: 'shop', rateUnit: 'shop / month', image: 'shop' }
};
const spaceTypes = Object.keys(categories);

function sampleSpace(id, type, name, loc, dist, rate, capacity, desc) {
  const { rateUnit: unit, image: img } = categories[type];
  return { id, type, name, loc, dist, rate, capacity, desc, unit, img };
}

const base=[{id:1,type:'Warehouse',name:'North Uttara Warehouse',loc:'Uttara, Dhaka',dist:2.9,rate:42,unit:'sq ft / month',img:'warehouse',capacity:5000,desc:'Spacious and secure warehouse in North Uttara, suitable for storage, distribution and e-commerce operations.'},{id:2,type:'Parking',name:'Sector 12 Parking',loc:'Uttara, Dhaka',dist:1.4,rate:6000,unit:'space / month',img:'parking',capacity:20,desc:'Covered, secure parking with easy access and flexible monthly reservations.'},{id:3,type:'Loading Bay',name:'Uttara Loading Hub',loc:'Uttara, Dhaka',dist:3.1,rate:18000,unit:'bay / month',img:'loading',capacity:3,desc:'Dedicated loading and unloading docks with truck access and scheduled entry.'},{id:4,type:'Truck Yard',name:'Uttara Truck Yard',loc:'Uttara, Dhaka',dist:4.2,rate:95000,unit:'month',img:'yard',capacity:1,desc:'Secure yard for commercial vehicles, fleet parking and logistics operations.'},{id:5,type:'Warehouse',name:'Sector 11 Storage',loc:'Uttara, Dhaka',dist:3.4,rate:45,unit:'sq ft / month',img:'warehouseHD',capacity:3200,desc:'Flexible storage with controlled access and CCTV.'},
  sampleSpace(6, 'Cold Storage', 'Uttara Chilled Storage', 'Uttara, Dhaka', 3.8, 95, 1800,
    'Refrigerated space for food inventory, with temperature monitoring and backup power.'),
  sampleSpace(7, 'Open Storage', 'Diabari Open Storage', 'Diabari, Dhaka', 5.6, 23, 6400,
    'Fenced, uncovered hardstand for palletised goods and equipment, with room to turn a flatbed.'),
  sampleSpace(8, 'Container Storage', 'Tongi Container Depot', 'Tongi, Gazipur', 6.4, 12500, 10,
    'Lockable 20-foot containers for dry stock and equipment, with scheduled truck access.'),
  sampleSpace(9, 'Fulfilment Hub', 'Airport Order Fulfilment Hub', 'Airport Road, Dhaka', 4.6, 58, 2200,
    'Flexible space with packing benches and a dispatch area for ecommerce orders.'),
  {
    ...sampleSpace(10, 'Parking', 'Sector 7 Visitor Parking', 'Sector 7, Uttara, Dhaka', 1.8, 60, 4,
      'Covered apartment visitor parking for cars and SUVs. Show your booking pass at Gate A.'),
    unit: 'space / hour', hourly: { opens: 8, closes: 22, reserve: 1, vehicle: 'Car or SUV' }
  },
  {
    ...sampleSpace(11, 'Loading Bay', 'Tongi Garments Loading Dock', 'Tongi, Gazipur', 6.1, 850, 3,
      'Scheduled loading for commercial trucks. Check in at the security gate before driving to the dock.'),
    unit: 'bay / hour', hourly: { opens: 7, closes: 20, reserve: 1, vehicle: 'Commercial truck' }
  },
  sampleSpace(12, 'Shop Space', 'Uttara Sector 7 Retail Unit', 'Sector 7, Uttara, Dhaka', 2.1, 24000, 1,
    'A 220 sq ft ground-floor shop with street frontage and a rolling shutter. Available for monthly rental.')
];
const CONFIRMED = 'Confirmed (demo)';
const COMPLETED = 'Completed';
const CANCELLED = 'Cancelled';

function demoDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

function roundMoney(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function bookingTotal(subtotal) {
  return roundMoney(subtotal + roundMoney(subtotal * .02));
}

const sampleListings = [
  {
    id: 101, type: 'Warehouse', name: 'Airport Road Fulfilment Centre',
    loc: 'Uttara, Dhaka', dist: 2.2, rate: 48, unit: 'sq ft / month',
    img: 'warehouseHD', capacity: 4000,
    desc: 'Ground-floor storage near Airport Road with a covered loading area and round-the-clock security.'
  },
  {
    id: 102, type: 'Parking', name: 'Diabari Fleet Parking',
    loc: 'Diabari, Dhaka', dist: 5.2, rate: 4200, unit: 'space / month',
    img: 'parking', capacity: 16,
    desc: 'Gated outdoor parking for vans and small commercial vehicles with CCTV and monthly access.'
  }
];

function sampleReservation(ref, listing, qty, months, days, status, pay) {
  return {
    ref, id: listing.id, qty, months, start: demoDate(days),
    rate: listing.rate, total: bookingTotal(listing.rate * qty * months), pay, status
  };
}

const sampleBookings = [
  sampleReservation('SP-DEMO-101', base[1], 2, 1, 7, CONFIRMED, 'bKash'),
  sampleReservation('SP-DEMO-102', base[2], 1, 1, -65, COMPLETED, 'Nagad'),
  sampleReservation('SP-DEMO-103', base[0], 1000, 1, 15, CANCELLED, 'bKash')
];

const sampleIncoming = [
  { ...sampleReservation('SP-HOST-101', sampleListings[0], 800, 2, 12, CONFIRMED, 'bKash'),
    renter: 'Meghna Distribution' },
  { ...sampleReservation('SP-HOST-102', sampleListings[1], 3, 1, -60, COMPLETED, 'Nagad'),
    renter: 'Delta Delivery' }
];

// Approximate positions for the fictional inventory around Uttara and Tongi.
const demoCoordinates = {
  12: [23.8775, 90.3981],
  10: [23.8768, 90.3973], 11: [23.8987, 90.4092],
  1: [23.8813, 90.3956], 2: [23.8756, 90.3826], 3: [23.8663, 90.4074],
  4: [23.8903, 90.3900], 5: [23.8776, 90.3845], 6: [23.8801, 90.4056],
  7: [23.8739, 90.3680], 8: [23.9022, 90.4126], 9: [23.8570, 90.4054],
  101: [23.8714, 90.4004], 102: [23.8810, 90.3708]
};

const providerDemo = { role: 'user', resources: [], appointments: [], linkedCameras: {}, vacancyAlerts: [] };

const state = {
  page: 'rolePicker', workspace: null, category: 'All', query: '', sort: 'Recommended', location: 'Uttara, Dhaka', locationPoint: null,
  selected: 1, qty: 500, months: 1, start: demoDate(7), pay: 'bKash',
  saved: [1, 4], bookings: sampleBookings, own: sampleListings,
  map: false, mapSelection: null, history: [], resultPage: 1,
  profile: { name: 'Samiha Rahman', email: 'samiha@example.com', phone: '+880 1XXXXXXXXX' }
};

try {
  const stored = JSON.parse(localStorage.getItem('spotto-demo') || '{}');
  // Keep activity from the original mockup and seed the new demo once.
  if (Array.isArray(stored.saved)) {
    state.saved = stored.version === 2 ? stored.saved : [...new Set([...stored.saved, ...state.saved])];
  }
  if (Array.isArray(stored.bookings)) {
    state.bookings = stored.version === 2 ? stored.bookings : [...stored.bookings, ...sampleBookings];
  }
  if (Array.isArray(stored.own)) {
    state.own = stored.version === 2 ? stored.own : [...stored.own, ...sampleListings];
  }
  if (stored.profile) state.profile = stored.profile;
  const provider = stored.provider;
  if (Array.isArray(provider?.resources) && Array.isArray(provider?.appointments)) {
    Object.assign(providerDemo, provider);
  }
  if (typeof stored.location === 'string' && stored.location.trim()) state.location = stored.location;
  const point = stored.locationPoint;
  if (Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) &&
      Math.abs(point[0]) <= 85.051129 && Math.abs(point[1]) <= 180) {
    state.locationPoint = point;
    state.sort = 'Nearest';
  }
} catch {}

function persist() {
  const { saved, bookings, own, profile, location, locationPoint } = state;
  const { resources, appointments, ownerFacility, ownerName, linkedCameras, vacancyAlerts } = providerDemo;
  const provider = { resources, appointments, ownerFacility, ownerName, linkedCameras, vacancyAlerts };
  try {
    localStorage.setItem('spotto-demo', JSON.stringify({ version: 2, saved, bookings, own, profile, location, locationPoint, provider }));
  } catch {}
}
persist();

const fmt=n=>'৳'+Number(n).toLocaleString('en-BD', { maximumFractionDigits: 2 });const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const find=id=>Number(id) < 0 ? timedMarketplaceListing(demoResource(-Number(id))) : [...base,...state.own].find(x=>x.id===Number(id));
const all=()=>[...base,...state.own.filter(listing => !listing.archived), ...providerDemo.resources
  .filter(resource => bookableDemoSlots(resource).length).map(timedMarketplaceListing)];
const listingImage = key => /^data:image\/(webp|png|jpeg);base64,/.test(key || '') ? key : A[key] || A.warehouse;
const pic=(key,cls='')=>`<img class="${cls}" src="${esc(listingImage(key))}" alt="">`;
function head(back = false, extra = '') {
  const pending = state.workspace === 'owner' ? pendingVacancyCount() : 0;
  const label = pending ? `Notifications, ${pending} vacancy ${pending === 1 ? 'alert' : 'alerts'} to review` : 'Notifications';
  return `<header class="top"><div class="row">${back ? `<button aria-label="Go back" data-spotto-click="back()">${I('back')}</button>` : ''}
    <button class="brand" data-spotto-click="openWorkspace()" aria-label="Spotto home">${logo}</button></div>
    ${extra || `<button class="circle" aria-label="${label}" data-spotto-click="go('notifications')">${I('bell')}${pending ? '<span class="dot" aria-hidden="true"></span>' : ''}</button>`}
  </header>`;
}
const menu=(ic,title,sub,action)=>`<button class="menu" data-spotto-click="${action}">${I(ic)}<div class="grow"><h3>${title}</h3>${sub?`<p class="muted">${sub}</p>`:''}</div>${I('right')}</button>`;
function timedMarketplaceListing(resource) {
  if (!resource) return undefined;
  return {
    id: -resource.id, resourceId: resource.id, type: resource.type, name: resource.name, loc: resource.facility,
    ratePerHour: hourlyRate(resource),
    img: resource.photo || categories[resource.type].image, dist: Infinity
  };
}

function listingTimeLabel(listing) {
  if (listing.resourceId) {
    const next = bookableDemoSlots(demoResource(listing.resourceId))[0];
    return next ? `${ownerDateLabel(next.date)} · from ${demoSlotTimes[next.slot]}` : 'No open slots';
  }
  return listing.availableFrom ? `From ${ownerDateLabel(listing.availableFrom)} · ${listing.accessTime}` : '';
}

function listingDistance(listing) {
  const origin = searchOrigin();
  if (!origin) return listing.dist;
  const point = demoCoordinates[listing.id];
  if (!point) return Infinity;
  const [lat, lng] = origin.map(degrees => degrees * Math.PI / 180);
  const [targetLat, targetLng] = point.map(degrees => degrees * Math.PI / 180);
  const a = Math.sin((targetLat - lat) / 2) ** 2 +
    Math.cos(lat) * Math.cos(targetLat) * Math.sin((targetLng - lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
}

function nearbyListings() {
  const listings = all();
  return (searchOrigin() ? sortedByDistance(listings) : listings).slice(0, 3);
}

function sortedByDistance(listings) {
  return listings.sort((a, b) => listingDistance(a) - listingDistance(b));
}

function distanceLabel(listing) {
  const km = listingDistance(listing);
  return Number.isFinite(km) ? ` · ${searchOrigin() ? km.toFixed(1) : km} km` : '';
}

function card(d) {
  const time = listingTimeLabel(d);
  return `<article class="card listing" data-listing-id="${d.id}"><button class="listing-open" data-spotto-click="openDetail(${d.id})" aria-label="View ${esc(d.name)}">${pic(d.img,'photo')}<div class="info"><span class="tag">${d.type}</span><h3>${esc(d.name)}</h3><div class="locline">${I('pin')}${esc(d.loc)}<span data-distance-id="${d.id}">${distanceLabel(d)}</span></div><div class="price">${rateLabel(d)} <span>/ ${rateUnit(d)}</span></div>
    ${time ? `<div class="listing-time">${I('calendar')} <span>${esc(time)}</span></div>` : ''}
  </div></button><button class="heart ${state.saved.includes(d.id)?'hearted':''}" aria-label="Save ${esc(d.name)}" aria-pressed="${state.saved.includes(d.id)}" data-spotto-click="save(${d.id})">${I('heart')}</button></article>`;
}
const cats = () => `<div class="categories">${spaceTypes.map(type => `
  <button class="category" data-spotto-click="searchCategory('${type}')">
    <img src="${categoryIcons[type]}" alt=""><span>${type}</span>
  </button>`).join('')}</div>`;
const searchbar=(q='')=>`<form class="search" data-spotto-submit="doSearch(event)">${I('search')}<input aria-label="Search for a space" name="q" placeholder="Search for a space" value="${esc(q)}"><button type="button" class="filter" data-spotto-click="filters()" aria-label="Filters">${I('filter')}</button></form>`;
function home() {
  return `${head()}
    <button class="location" data-spotto-click="locationSheet()">${I('pin')}<span class="location-label" data-location-label>${esc(searchLocationLabel())}</span>${I('down')}</button>
    <div class="hero">${pic('hero')}<h1>Space that<br>moves your<br><span class="mark">business</span></h1><p>Find parking, storage and logistics spaces in one place.</p></div>
    ${searchbar()}${demoEntry()}${cats()}
    <p class="tiny muted category-art-credit">Category icons are AI-generated.</p>
    <div class="card"><button class="menu" data-spotto-click="go('bookings')">
      <span class="tileicon">${I('calendar')}</span><div class="grow"><h3>Manage Your Bookings</h3><p class="muted">View, modify or extend reservations</p></div>${I('right')}
    </button></div>
    <section class="section">
      <div class="section-title nearby-heading"><h2>Nearby Spaces</h2><div class="row nearby-actions">
        <button class="action-button" data-spotto-click="openMap()">${I('map')} Map view</button>
        <button class="action-button accent-action" data-spotto-click="searchCategory('All')">See All ${I('right')}</button>
      </div></div>
      <div class="listing-grid" id="nearby-list">${nearbyListings().map(card).join('')}</div>
    </section>`;
}
function demoEntry() {
  return `<div class="card demo-entry">
    <button class="menu" data-spotto-click="go('demo')">
      <span class="tileicon">${I('map')}</span>
      <div class="grow"><h3>Explore the demo</h3><p class="muted">Preview factory logistics and space booking</p></div>
      ${I('right')}
    </button>
  </div>`;
}

const enterpriseSteps = [
  {
    role: 'Facility manager', title: 'Set dock capacity',
    intro: 'Tongi Garments · Gazipur · Sample shift',
    rows: [['Physical loading bays', '3'], ['Held for company trucks', '1'], ['Available to publish', '2']],
    action: 'Publish 2 bays'
  },
  {
    role: 'Dispatcher', title: 'Choose a truck slot',
    intro: 'A supplier truck needs one bay for one hour.',
    rows: [['Requested arrival', '10:00'], ['10:00–11:00 · Bay 2', 'Available'], ['11:00–12:00 · Bay 3', 'Alternative']],
    note: 'Bay 2 is the first available option at the requested time. The company’s reserved bay stays available for internal work.',
    action: 'Choose Bay 2'
  },
  {
    role: 'Driver', title: 'Review the reservation',
    intro: 'Tongi Garments · Loading Bay 2',
    rows: [['Arrival window', '10:00–11:00'], ['Vehicle registration', 'ঢাকা মেট্রো-ট ১১-২৩৪৫'], ['Bay rate', '৳850 / hour']],
    action: 'Confirm sample reservation'
  },
  {
    role: 'Gate guard', title: 'Scan the truck at arrival',
    intro: 'Preview how a phone scan would read the plate at the gate.',
    rows: [['Booking reference', 'SP-DOCK-102'], ['Gate time', '10:04']],
    scan: true, action: 'Scan sample plate'
  },
  {
    role: 'Gate guard', title: 'Review the plate match',
    intro: 'Sample OCR output. The guard reviews the result before recording entry.',
    rows: [['Read from plate', 'ঢাকা মেট্রো-ট ১১-২৩৪৫'], ['Booking and vehicle', 'Match found'], ['Arrival window', 'Valid · 10:04']],
    action: 'Confirm check-in'
  },
  {
    role: 'Gate guard', title: 'Record the truck’s departure',
    intro: 'The truck has unloaded at Bay 2.',
    rows: [['Check-in', '10:04'], ['Departure', '10:47'], ['Booking reference', 'SP-DOCK-102']],
    action: 'Confirm check-out'
  },
  {
    role: 'Facility manager', title: 'Review the completed visit',
    intro: 'SP-DOCK-102 · Bay 2 · Completed',
    rows: [['Operation', 'Recorded entry and exit'], ['Facility subscription', 'Recurring revenue'], ['Completed external rental', 'Commission revenue']],
    note: 'SDG Target 9.4 · Compare queue wait, engine-on idle minutes per visit, and dock use across comparable shifts. Track manual and scan-assisted verification time separately.',
    action: 'Restart walkthrough'
  }
];

function enterpriseDemo() {
  const index = state.enterpriseStep ?? 0;
  const step = enterpriseSteps[index];
  const unclear = step.scan && state.enterpriseUnclear;
  return `${head(true)}
    <div class="pagehead">
      <p class="small muted">Factory logistics · Simulated walkthrough</p>
      <h1 style="margin-top:8px">${step.title}</h1>
      <p class="muted">${state.enterpriseManual && index === 4 ? 'The guard matched the plate to the booking manually.' : step.intro}</p>
    </div>
    <div class="card pad">
      <div class="row between"><span class="tag">${step.role}</span><span class="small muted">Step ${index + 1} of ${enterpriseSteps.length}</span></div>
      ${step.rows.map(([label, value]) => `<div class="amountrow"><span>${state.enterpriseManual && index === 4 && label === 'Read from plate' ? 'Plate entered by staff' : label}</span><b>${value}</b></div>`).join('')}
      ${step.scan ? `<div class="enterprise-scan">
        <span class="small">Sample camera preview</span>
        <strong class="sample-plate ${unclear ? 'sample-plate-unclear' : ''}">ঢাকা মেট্রো-ট ১১-২৩৪৫</strong>
      </div>
      <p class="small muted" style="margin-top:8px">${unclear ? 'Plate unclear. Entry stays pending until a guard reviews the plate.' : 'The preview uses an illustrated plate.'}</p>` : ''}
      ${step.note ? `<p class="small muted" style="margin-top:10px">${step.note}</p>` : ''}
      <div class="spacer"></div>
      ${unclear ? `<form data-spotto-submit="reviewEnterprisePlate(event)">
        <label class="fieldlabel" for="enterprise-observed">Plate observed at the gate</label>
        <input class="field" id="enterprise-observed" name="plate" required maxlength="32" aria-describedby="enterprise-plate-error">
        <p class="small muted" id="enterprise-plate-error" role="status">Use sample plate ঢাকা মেট্রো-ট ১১-২৩৪৫.</p>
        <div class="spacer"></div><button class="cta">Review manually ${I('right')}</button>
      </form>` : `<button class="cta" data-spotto-click="setEnterpriseStep(${(index + 1) % enterpriseSteps.length})">${step.action} ${I('right')}</button>`}
      <div class="journey-links">
        ${step.scan && !unclear ? '<button class="action-button accent-action" data-spotto-click="showUnclearPlate()">Try an unreadable plate</button>' : ''}
        ${unclear ? '<button class="action-button" data-spotto-click="retryEnterpriseScan()">Retry with clear sample</button>' : ''}
        ${index > 0 ? `<button class="action-button" data-spotto-click="setEnterpriseStep(${index - 1})">${I('back')} Previous step</button>` : ''}
      </div>
    </div>`;
}

function startEnterpriseDemo() {
  state.enterpriseStep = 0;
  state.enterpriseUnclear = false;
  state.enterpriseManual = false;
  go('enterpriseDemo');
}

function setEnterpriseStep(index) {
  state.enterpriseStep = index;
  state.enterpriseUnclear = false;
  if (index < 4) state.enterpriseManual = false;
  render(true);
  const title = document.querySelector('#screen h1');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
}

function showUnclearPlate() {
  state.enterpriseUnclear = true;
  render();
  document.getElementById('enterprise-observed')?.focus();
}

function retryEnterpriseScan() {
  state.enterpriseManual = false;
  setEnterpriseStep(4);
}

function reviewEnterprisePlate(event) {
  event.preventDefault();
  const plate = new FormData(event.target).get('plate');
  if (normalizePlate(plate) !== normalizePlate('ঢাকা মেট্রো-ট ১১-২৩৪৫')) {
    document.getElementById('enterprise-plate-error').textContent = 'Plate mismatch. Entry remains pending.';
    return;
  }
  state.enterpriseManual = true;
  setEnterpriseStep(4);
}

const demoFacilities = ['Green View · Uttara', 'Tongi Logistics Centre'];
const demoLinkCodes = ["SPOTTO-GREEN-VIEW", "SPOTTO-TONGI"];
const demoGateQr = ['/images/gate-1.svg', '/images/gate-2.svg'];

function ownerLinkedFacility() {
  return demoFacilities[providerDemo.ownerFacility ?? -1];
}

function activeGateFacility() {
  return demoFacilities[providerDemo.gateFacility ?? 0];
}
const demoSlotTimes = Array.from({length: 49}, (_, halfHour) =>
  `${String(Math.floor(halfHour / 2)).padStart(2, '0')}:${halfHour % 2 ? '30' : '00'}`);

function demoSlotLabel(slot) {
  return `${demoSlotTimes[slot]}–${demoSlotTimes[slot + 1]}`;
}

function enterDemoRole(role) {
  providerDemo.role = role;
  state.workspace = role;
  state.history = ['rolePicker'];
  providerDemo.ownerTab = 'home';
  state.page = role === 'owner' ? 'roleDashboard' : 'home';
  render(true);
}

function openWorkspace() {
  if (state.workspace === 'owner') {
    providerDemo.ownerTab = 'home';
    if (state.page === 'roleDashboard') render(true);
    else go('roleDashboard');
    return;
  }
  go(state.workspace ? 'home' : 'rolePicker');
}

function openRenterSlots() {
  if (state.workspace !== 'user') enterDemoRole('user');
  go('roleDashboard');
}

const ownerTabs = [
  ['home', 'Home', 'home', ownerDemo],
  ['manage', 'Management', 'calendar', ownerManagement],
  ['profile', 'Profile', 'user', ownerProfile]
];

function setOwnerTab(tab) {
  providerDemo.ownerTab = tab;
  if (state.page === 'ownerSetup' || state.page === 'ownerAvailability') back();
  else if (state.page !== 'roleDashboard') go('roleDashboard');
  else render(true);
}

function roleDashboard() {
  if (providerDemo.role === 'owner') {
    const [, title, , body] = ownerTabs.find(([id]) => id === (providerDemo.ownerTab || 'home'));
    return `${head(true)}${title === 'Home' ? '' : `<div class="pagehead owner-pagehead"><h1>${title}</h1></div>`}${body()}`;
  }
  return `${head(true)}
    <div class="pagehead"><h1>Normal user</h1><p class="muted">Choose from the slots owners have approved.</p></div>
    <div class="journey-links"><button class="action-button" data-spotto-click="go('rolePicker')">${I('user')} Switch demo profile</button></div>
    <div class="spacer"></div>${renterDemo()}`;
}

function ownerProfile() {
  const facility = ownerLinkedFacility();
  return `<div class="card pad owner-profile-summary">
    <div class="row"><span class="tileicon">${I('user')}</span><div class="grow">
      <h2>${esc(providerDemo.ownerName || 'Demo slot owner')}</h2>
      <p class="muted small">Slot owner</p>
    </div></div>
    <form data-spotto-submit="saveOwnerName(event)">
      <label class="fieldlabel" for="owner-profile-name">Display name</label>
      <input class="field" id="owner-profile-name" name="name" required maxlength="60" value="${esc(providerDemo.ownerName || '')}">
      <div class="journey-links"><button class="action-button">${I('check')} Save name</button></div>
    </form>
  </div>
  <div class="section card">
    ${menu('shield', facility ? esc(facility) : 'Link your facility', facility ? 'Change the linked gate sticker' : 'Link the gate sticker for short bookings', 'linkGateSheet()')}
  </div>
  <div class="section card">${menu('user', 'Switch demo profile', 'Try the renter view or open a gate display', "go('rolePicker')")}</div>`;
}

function saveOwnerName(event) {
  event.preventDefault();
  const name = new FormData(event.target).get('name').trim();
  if (!name) return showToast('Enter a display name');
  providerDemo.ownerName = name;
  persist();
  render();
  showToast('Owner name saved');
}

function linkGateSheet() {
  sheet('Link gate by sticker', `<form data-spotto-submit="linkDemoGate(event)">
    <p class="muted small">Enter the code from the facility sticker or use a sample scan.</p>
    <label class="fieldlabel" for="gate-link-code">Gate sticker code</label>
    <input class="field" id="gate-link-code" name="code" required autocomplete="off">
    <div class="journey-links">${demoFacilities.map((facility, index) =>
      `<button class="action-button" type="button" data-spotto-click="sampleGateCode(${index})">${I('pin')} Sample scan · ${facility}</button>`).join('')}</div>
    <div class="spacer"></div><button class="cta">Confirm gate link</button>
  </form>`);
}

function sampleGateCode(index) {
  document.getElementById('gate-link-code').value = demoLinkCodes[index];
}

function linkDemoGate(event) {
  event.preventDefault();
  if (providerDemo.role !== 'owner') return;
  const code = new FormData(event.target).get('code').trim().toUpperCase();
  const index = demoLinkCodes.indexOf(code);
  if (index === -1) return showToast('This gate sticker code was not recognised');
  providerDemo.ownerFacility = index;
  persist();
  closeSheet();
  const facilityLabel = document.getElementById('owner-linked-facility');
  if (facilityLabel) {
    facilityLabel.textContent = 'Linked facility · ' + ownerLinkedFacility();
    document.querySelector('#owner-gate-link span').textContent = 'Change link';
  } else render();
  showToast('Gate linked for new listings');
}

function ownerManagement() {
  const monthly = ownerMonthlyListings();
  const timed = providerDemo.resources;
  return `<div class="card">
    ${cameraManagementEntry()}
    ${menu('shield', 'Facility operations', 'Verify check-in, check-out and recent visits', "go('operations')")}
    ${menu('warehouse', 'Host dashboard', 'Manage listings and incoming reservations', "go('host')")}
    </div><section class="section">
    <div class="owner-section-title row between"><h2>Timed rentals &amp; appointments</h2><button class="action-button" data-spotto-click="setOwnerTab('home')">${I('plus')} Add a space</button></div>
    ${timed.map(ownerResourceCard).join('') ||
      '<div class="card pad"><p class="muted">Add a timed rental or appointment listing to set your available slots.</p></div>'}
  </section>
  <section class="section"><div class="owner-section-title"><h2>Flexible leases</h2></div>
    ${monthly.map(monthlyOwnerCard).join('') || '<div class="card pad"><p class="muted">No flexible leases yet.</p></div>'}
  </section>`;
}

function demoResource(id) {
  return providerDemo.resources.find(resource => resource.id === id);
}

function pendingVacancyCount() {
  return providerDemo.vacancyAlerts.filter(alert => alert.status === 'pending').length;
}

function cameraManagementEntry() {
  const pending = pendingVacancyCount();
  const detail = pending ? `${pending} ${pending === 1 ? 'alert' : 'alerts'} to review` : 'Link a sample CCTV camera and preview a vacancy alert';
  return menu('bell', 'Camera vacancy alerts', detail, "go('ownerCameras')");
}

function ownerCameras() {
  return `${head(true)}
    <div class="pagehead"><h1>Camera vacancy alerts</h1>
      <p class="muted">Round 1 simulation · Preview how a facility CCTV camera could flag a vacant space for review.</p>
    </div>
    <div class="camera-grid">${sampleCameras.map(camera => {
      const linked = providerDemo.linkedCameras[camera.id];
      const pending = providerDemo.vacancyAlerts.find(alert => alert.cameraId === camera.id && alert.status === 'pending');
      return `<article class="card pad camera-card">
        <div class="row between">
          <span class="tileicon">${I('camera')}</span>
          ${statusPill(linked ? 'Linked in demo' : 'Link available')}
        </div>
        <h2>${camera.name}</h2><p class="muted small">${demoFacilities[camera.facilityIndex]} · ${camera.camera}</p>
        <div class="journey-links">${!linked
          ? `<button class="cta" data-spotto-click="linkSampleCamera(${camera.id})">Link sample camera</button>`
          : pending
            ? `<button class="cta" data-spotto-click="openVacancyAlert(${pending.id})">Review vacancy alert</button>`
            : `<button class="cta" data-spotto-click="simulateVacancy(${camera.id})">Simulate vacancy</button>`}</div>
      </article>`;
    }).join('')}</div>
    <div class="journey-links"><button class="action-button" data-spotto-click="go('notifications')">${I('bell')} View notifications${pendingVacancyCount() ? ` (${pendingVacancyCount()})` : ''}</button></div>`;
}

function linkSampleCamera(id) {
  if (state.workspace !== 'owner' || !sampleCameras.some(camera => camera.id === id) || providerDemo.linkedCameras[id]) return;
  providerDemo.linkedCameras[id] = {};
  persist();
  render();
  showToast('Sample camera linked');
}

function simulateVacancy(id) {
  if (state.workspace !== 'owner' || !providerDemo.linkedCameras[id] ||
      providerDemo.vacancyAlerts.some(alert => alert.cameraId === id && alert.status === 'pending')) return;
  const nextId = (providerDemo.vacancyAlerts[0]?.id ?? 0) + 1;
  providerDemo.vacancyAlerts.unshift({ id: nextId, cameraId: id, time: dhakaTime(Date.now()), status: 'pending' });
  persist();
  go('notifications');
  showToast('Sample vacancy alert received');
}

function vacancyAlertStatus(alert) {
  if (alert.status === 'published') return 'Availability published';
  if (alert.status === 'dismissed') return 'Dismissed';
  return 'Review needed';
}

function vacancyAlertList() {
  return `<section class="section" aria-labelledby="vacancy-alert-heading">
    <div class="section-title"><h2 id="vacancy-alert-heading">Camera vacancy alerts</h2></div>
    <div class="card">${providerDemo.vacancyAlerts.length ? providerDemo.vacancyAlerts.map(alert => {
      const camera = sampleCameras.find(item => item.id === alert.cameraId);
      return menu('bell', camera.name + ' may be vacant', vacancyAlertStatus(alert) + ' · ' + alert.time.replace('T', ' · ') + ' Dhaka time', `openVacancyAlert(${alert.id})`);
    }).join('') : '<p class="pad muted">No vacancy alerts yet. Link a sample camera to try the flow.</p>'}</div>
    <div class="journey-links"><button class="action-button" data-spotto-click="go('ownerCameras')">Manage sample cameras</button></div>
  </section>`;
}

function openVacancyAlert(id) {
  if (state.workspace !== 'owner' || !providerDemo.vacancyAlerts.some(alert => alert.id === id)) return;
  state.vacancyAlertId = id;
  go('ownerVacancy');
}

function ownerVacancy() {
  const alert = providerDemo.vacancyAlerts.find(item => item.id === state.vacancyAlertId);
  if (!alert) return ownerCameras();
  const camera = sampleCameras.find(item => item.id === alert.cameraId);
  const resource = demoResource(providerDemo.linkedCameras[camera.id]?.resourceId);
  return `${head(true)}
    <div class="pagehead"><h1>Review vacancy alert</h1><p class="muted">${camera.name} · ${demoFacilities[camera.facilityIndex]}</p></div>
    <div class="card pad vacancy-review">
      <div class="vacancy-preview">
        <div class="vacancy-frame" role="img" aria-label="Illustration of an empty monitored area">
          <span class="vacancy-space" aria-hidden="true"></span>
        </div>
        <span class="tag">Illustrated camera preview</span>
      </div>
      <div>
        ${statusPill(vacancyAlertStatus(alert))}
        <h2>Possible vacancy</h2>
        <p class="small muted">${camera.camera} · ${alert.time.replace('T', ' · ')} Dhaka time · Simulated</p>
        <p>Check the space and any internal reservations before offering it to renters.</p>
        <div class="amountrow"><span>Sample hourly rate</span><b>${fmt(resource ? hourlyRate(resource) : camera.ratePerHour)}</b></div>
        ${alert.status === 'pending' ? `<div class="journey-links">
          <button class="cta" data-spotto-click="chooseVacancyTimes(${alert.id})">Choose times to list</button>
          <button class="action-button" data-spotto-click="dismissVacancy(${alert.id})">${resource ? 'Dismiss alert' : 'Keep space private'}</button>
        </div>` : `<div class="journey-links"><button class="action-button" data-spotto-click="go('notifications')">Back to notifications</button></div>`}
      </div>
    </div>`;
}

function chooseVacancyTimes(id) {
  if (state.workspace !== 'owner') return;
  const alert = providerDemo.vacancyAlerts.find(item => item.id === id && item.status === 'pending');
  if (!alert) return;
  const resource = demoResource(providerDemo.linkedCameras[alert.cameraId]?.resourceId);
  if (resource?.archived) return showToast('Restore the listing in Management before adding times');
  providerDemo.availability = { ...newAvailabilityDraft(resource), vacancyAlertId: id };
  go('ownerAvailability');
}

function dismissVacancy(id) {
  if (state.workspace !== 'owner') return;
  const alert = providerDemo.vacancyAlerts.find(item => item.id === id && item.status === 'pending');
  if (!alert) return;
  alert.status = 'dismissed';
  persist();
  render();
  showToast('Vacancy alert dismissed');
}

const lendingKinds = {
  hourly: { title: 'Timed rental', icon: 'clock', image: 'Parking',
    summary: 'Parking and yards with flexible availability',
    cadence: '30-minute availability blocks', rate: 'Hourly rate (৳)',
    types: ['Parking', 'Truck Yard', 'Open Storage'] },
  appointment: { title: 'Scheduled appointment', icon: 'calendar', image: 'Loading Bay',
    summary: 'Reserve a dock, dispatch area or service window',
    cadence: '30-minute availability blocks', rate: 'Hourly rate (৳)',
    types: ['Loading Bay', 'Fulfilment Hub', 'Truck Yard', 'Cold Storage'] },
  monthly: { title: 'Flexible lease', icon: 'warehouse', image: 'Shop Space',
    summary: 'Shops, warehouses and longer-term storage',
    cadence: 'Flexible duration', rate: 'Hourly rate per unit (৳)',
    types: ['Shop Space', 'Warehouse', 'Cold Storage', 'Open Storage', 'Container Storage', 'Fulfilment Hub', 'Parking', 'Truck Yard', 'Loading Bay'] }
};

const ownerSpaceFields = {
  'Parking': ['Vehicle fit', 'e.g. Sedan or SUV, 2 m clearance'],
  'Warehouse': ['Storage setup', 'e.g. Pallet racks, forklift access'],
  'Loading Bay': ['Dock equipment', 'e.g. Dock leveller, accepts 10-ton trucks'],
  'Truck Yard': ['Truck access', 'e.g. Trailers up to 40 ft'],
  'Cold Storage': ['Temperature range', 'e.g. 2–8 °C chilled storage'],
  'Open Storage': ['Surface and cover', 'e.g. Fenced concrete, uncovered'],
  'Container Storage': ['Container sizes', 'e.g. 20 ft and 40 ft'],
  'Fulfilment Hub': ['Services included', 'e.g. Packing, labelling and dispatch'],
  'Shop Space': ['Floor area and frontage', 'e.g. 220 sq ft, street-facing']
};

function ownerMonthlyListings() {
  return state.own.filter(listing => !listing.hourly);
}

function ownerDemo() {
  const firstName = providerDemo.ownerName?.trim().split(/\s+/)[0];
  const open = providerDemo.resources.reduce((total, resource) => total + bookableDemoSlots(resource).length, 0);
  const listings = providerDemo.resources.filter(resource => !resource.archived).length +
    ownerMonthlyListings().filter(listing => !listing.archived).length;
  return `<div class="owner-home">
    <section class="hero owner-hero">
      <div class="owner-hero-copy">
        <p class="muted">Owner workspace</p>
        <h1>Welcome, <span class="mark">${esc(firstName || 'owner')}</span></h1>
        <p>List your spaces and decide when to lend them.</p>
      </div>
      <img src="${categoryIcons.Warehouse}" alt="">
    </section>
    <button class="owner-summary card" data-spotto-click="setOwnerTab('manage')">
      <span><strong>${listings}</strong> Active listings</span><span><strong>${open}</strong> Open time slots</span>
      <span class="owner-arrow">${I('right')}</span>
    </button>
    <section aria-labelledby="lending-title">
      <div class="owner-section-title"><h2 id="lending-title">List a space</h2><p class="muted">Choose how you want to rent it out.</p></div>
      <div class="lending-list">${Object.entries(lendingKinds).map(([id, kind]) => `
        <button class="card lending-card" data-spotto-click="openOwnerSetup('${id}')">
          <span class="lending-copy"><span class="lending-frequency">${I(kind.icon)} ${kind.cadence}</span>
            <strong>${kind.title}</strong><span class="lending-desc">${kind.summary}</span></span>
          <img src="${categoryIcons[kind.image]}" alt="">
          <span class="owner-arrow">${I('right')}</span>
        </button>`).join('')}</div>
    <p class="tiny muted art-note">Category illustrations are AI-generated.</p>
    </section>
    <div class="card section">${cameraManagementEntry()}</div>
    ${demoEntry()}
  </div>`;
}

function openOwnerSetup(mode, id = null) {
  if (state.workspace !== 'owner') return;
  providerDemo.setupMode = mode;
  providerDemo.availability = mode === 'monthly' ? null : newAvailabilityDraft();
  providerDemo.setupListingId = id;
  providerDemo.setupType = id ? find(id)?.type : null;
  go('ownerSetup');
}

function chooseOwnerCategory(type) {
  providerDemo.setupType = type;
  render(true);
  const title = document.querySelector('#screen h1');
  title.tabIndex = -1;
  title.focus({preventScroll:true});
}

function ownerSetup() {
  const mode = providerDemo.setupMode;
  const kind = lendingKinds[mode];
  if (!kind) return ownerDemo();
  const current = providerDemo.setupType;
  const editing = providerDemo.setupListingId ? find(providerDemo.setupListingId) : null;
  return `${head(true)}
    <div class="card owner-setup-head">
      <div class="grow"><span class="lending-frequency">${I(kind.icon)} ${kind.cadence}</span>
        <h1>${editing ? 'Edit ' + esc(current) : kind.title}</h1>
        <p>${current ? 'Add the details renters need to see.' : 'Select the type of space you’re listing.'}</p>
      </div>
      <img src="${categoryIcons[current || kind.image]}" alt="AI-generated category illustration">
    </div>
    ${!current ? `<div class="owner-section-title"><h2>Space category</h2></div>
      <div class="owner-type-grid">${kind.types.map(type => `<button class="card owner-type" data-spotto-click="chooseOwnerCategory('${type}')">
        <img src="${categoryIcons[type]}" alt=""><strong>${type}</strong>${I('right')}</button>`).join('')}</div>`
    : `<div class="row between owner-category-line">
      <span class="tag category-label"><img src="${categoryIcons[current]}" alt="">${current}</span>
      ${editing ? '' : `<button class="action-button accent-action" data-spotto-click="chooseOwnerCategory(null)">${I('edit')} Change category</button>`}</div>
      ${ownerSetupForm(current, mode, kind, editing)}`}`;
}

function ownerSetupForm(type, mode, kind, listing) {
  const monthly = mode === 'monthly';
  const [detailLabel, example] = ownerSpaceFields[type];
  const countLabel = capacityUnit(type, 2);
  return `<form class="owner-form" data-spotto-submit="saveOwnerListing(event)">
    <section class="card pad">
      <h2 class="owner-field-heading">${I('warehouse')} Space details</h2>
      <label class="fieldlabel" for="owner-listing-name">Listing name</label>
      <input class="field" id="owner-listing-name" name="name" required maxlength="60" value="${esc(listing?.name || '')}" placeholder="e.g. ${esc(type)} at Gate A">
      <label class="fieldlabel" for="owner-listing-detail">${detailLabel}</label>
      <input class="field" id="owner-listing-detail" name="detail" maxlength="100" value="${esc(listing?.ownerDetail || '')}" placeholder="${esc(example)}">
      ${monthly ? `
        <label class="fieldlabel" for="owner-listing-location">Location</label>
        <input class="field" id="owner-listing-location" name="location" required maxlength="90" value="${esc(listing?.loc || (state.locationPoint ? '' : state.location))}">
        <label class="fieldlabel" for="owner-listing-capacity">Capacity (${countLabel})</label>
        <input class="field" id="owner-listing-capacity" name="capacity" type="number" min="1" max="1000000" required value="${listing?.capacity || ''}">`
      : `<label class="fieldlabel" for="owner-listing-size">Space or capacity</label>
        <input class="field" id="owner-listing-size" name="size" required maxlength="80" placeholder="e.g. 1 bay or 4 pallets">
        <div class="owner-gate-line"><div>${I('pin')} <span id="owner-linked-facility">${ownerLinkedFacility() ? 'Linked facility · ' + esc(ownerLinkedFacility()) : 'Link the facility where renters arrive.'}</span></div>
          <button type="button" class="action-button" id="owner-gate-link" data-spotto-click="linkGateSheet()">${I('pin')} <span>${ownerLinkedFacility() ? 'Change link' : 'Link gate by sticker'}</span></button></div>`}
    </section>
    <section class="card pad">
      <h2 class="owner-field-heading">${I('plus')} Listing photo</h2>
      <div class="owner-photo">
        <img id="owner-photo-preview" alt="Listing photo preview" ${listing?.img?.startsWith('data:image/') ? `src="${esc(listing.img)}"` : 'hidden'}>
        <div class="owner-photo-actions">
          <label class="cta outline photo-button">Choose photo<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" data-spotto-change="previewOwnerPhoto(this)"></label>

        </div>
      </div>
    </section>
    <section class="card pad">
      <h2 class="owner-field-heading">${I(kind.icon)} ${monthly ? 'Lease terms' : 'Booking terms'}</h2>
      <label class="fieldlabel" for="owner-listing-rate">${monthly ? 'Rate (৳ / ' + capacityUnit(type, 1) + ' / hour)' : kind.rate}</label>
      <input class="field" id="owner-listing-rate" name="rate" type="number" min="1" step="1" max="1000000" value="${listing ? hourlyRate(listing) : ''}" required>
      ${monthly ? `<label class="fieldlabel" for="owner-listing-description">Description</label>
        <textarea class="field" id="owner-listing-description" name="description" rows="3" maxlength="300" required placeholder="Access, condition and rental terms">${esc(listing?.desc || '')}</textarea>`
      : `<p class="owner-form-hint muted small">Set availability in 30-minute blocks. Renters pay for their selected minutes.</p>`}
    </section>
    ${monthly ? `<section class="card pad">
      <h2 class="owner-field-heading">${I('calendar')} Move-in availability</h2>
      <div class="grid2">
        <div><label class="fieldlabel" for="owner-move-in-date">Available from</label>
          <input class="field" type="date" id="owner-move-in-date" name="available-from" min="${listing?.availableFrom < ownerDay() ? listing.availableFrom : ownerDay()}" value="${listing?.availableFrom || ownerDay()}" required></div>
        <div><label class="fieldlabel" for="owner-move-in-time">Move-in time (Dhaka)</label>
          <input class="field" type="time" id="owner-move-in-time" name="access-time" value="${listing?.accessTime || '09:00'}" required></div>
      </div>
      <p class="small muted owner-form-hint">Renters will see this time before booking a move-in date.</p>
    </section>` : `<section class="section owner-timing">
      <div class="section-title"><h2>${I('calendar')} Available times</h2></div>
      <p class="small muted owner-timing-note">The times you select become bookable when you publish. Saving without times keeps the listing private.</p>
      <div id="availability-picker">${availabilityPicker(providerDemo.availability)}</div>
    </section>`}
    <button class="cta" type="submit"><span id="owner-submit-label">${monthly ? listing ? 'Save lease listing' : 'Publish lease listing' : ownerSetupSubmitLabel()}</span> ${I('right')}</button>
  </form>`;
}

function previewOwnerPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  if (!validOwnerPhoto(file)) {
    input.value = '';
    return showToast('Choose a JPEG, PNG or WebP under 10 MB');
  }
  const preview = document.getElementById('owner-photo-preview');
  if (preview.src.startsWith('blob:')) URL.revokeObjectURL(preview.src);
  const url = URL.createObjectURL(file);
  preview.onload = preview.onerror = () => URL.revokeObjectURL(url);
  preview.src = url;
  preview.hidden = false;
}

function validOwnerPhoto(file) {
  return ['image/jpeg','image/png','image/webp'].includes(file.type) && file.size <= 10 * 1024 * 1024;
}

async function ownerPhotoData(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', .75);
  } finally {
    bitmap.close();
  }
}

async function saveOwnerListing(event) {
  event.preventDefault();
  if (providerDemo.role !== 'owner') return;
  const form = event.target;
  const fields = new FormData(form);
  const mode = providerDemo.setupMode;
  const type = providerDemo.setupType;
  const existing = providerDemo.setupListingId ? find(providerDemo.setupListingId) : null;
  const name = fields.get('name').trim();
  const detail = fields.get('detail').trim();
  const rate = Number(fields.get('rate'));
  const facility = ownerLinkedFacility();
  const monthly = mode === 'monthly';
  const location = monthly ? fields.get('location').trim() : '';
  const description = monthly ? fields.get('description').trim() : '';
  const availableFrom = monthly ? fields.get('available-from') : '';
  const accessTime = monthly ? fields.get('access-time') : '';
  const schedule = monthly ? null : setupSchedule();
  const size = monthly ? '' : fields.get('size').trim();
  if (!validHourlyRate(rate)) return showToast('Enter a whole-taka hourly rate from 1 to 1,000,000');
  if (!name || (monthly ? !location || !description : !size)) return showToast('Complete the required details');
  if (monthly && (!availableFrom || (availableFrom < ownerDay() && availableFrom !== existing?.availableFrom) || !accessTime)) return showToast('Choose a future start date and move-in time');
  if (!monthly && !facility) return showToast('Link your facility before saving');
  const capacity = monthly ? Number(fields.get('capacity')) : null;
  if (existing && capacity !== existing.capacity && state.bookings.some(booking => booking.id === existing.id && booking.status === CONFIRMED)) {
    return showToast('Manage active bookings before changing capacity');
  }
  const file = fields.get('photo');
  if (file.size && !validOwnerPhoto(file)) return showToast('Choose a JPEG, PNG or WebP under 10 MB');
  const button = form.querySelector('button[type=submit], :scope > button');
  button.disabled = true;
  let image;
  try {
    image = file.size ? await ownerPhotoData(file) : null;
  } catch {
    button.disabled = false;
    return showToast('This photo could not be opened');
  }
  if (!form.isConnected) return;
  if (monthly) {
    const listing = {
      ...existing, id: existing?.id ?? Date.now(), name, type, ownerDetail: detail,
      loc: location, capacity, ratePerHour: rate, desc: description, availableFrom, accessTime, img: image || existing?.img || categories[type].image,
      dist: existing?.dist ?? 0
    };
    if (existing) state.own = state.own.map(item => item.id === existing.id ? listing : item);
    else state.own.push(listing);
    persist();
  } else {
    providerDemo.resources.push({
      id: providerDemo.resources.length + 1, name, size, type, facility, detail, mode,
      ratePerHour: rate, photo: image, schedule
    });
  }
  persist();
  setOwnerTab('manage');
  showToast(monthly ? 'Lease listing saved' : Object.keys(schedule).length ? 'Listing and selected times published' : 'Private listing saved');
}

function monthlyOwnerCard(listing) {
  return `<article class="card pad owner-management-card">
    <div class="row">${pic(listing.img, 'summary-img')}
      <div class="grow"><span class="tag">${esc(listing.type)}</span><h3 class="booking-meta">${esc(listing.name)}</h3>
        <p class="small muted">${esc(listing.loc)}</p><p class="small">${rateLabel(listing)} / ${rateUnit(listing)}</p>
        ${listing.availableFrom ? `<p class="small muted">From ${ownerDateLabel(listing.availableFrom)} · ${esc(listing.accessTime)}</p>` : ''}
      </div>
    </div>
    <div class="journey-links">${statusPill(listing.archived ? 'Paused' : 'Published')}
      <button class="action-button" data-spotto-click="openOwnerSetup('monthly', ${listing.id})">${I('edit')} Edit listing</button>
      <button class="action-button" data-spotto-click="toggleMonthlyListing(${listing.id})">${I(listing.archived ? 'right' : 'clock')} ${listing.archived ? 'Resume' : 'Pause listing'}</button>
    </div>
  </article>`;
}

function toggleMonthlyListing(id) {
  const listing = ownerMonthlyListings().find(item => item.id === id);
  if (!listing || providerDemo.role !== 'owner') return;
  listing.archived = !listing.archived;
  persist();
  render();
}

function demoResourceRate(resource) {
  return rateLabel(resource) + ' / hour';
}

function demoResourceHeading(resource) {
  return `<div class="row">
    ${resource.photo ? `<img class="summary-img" src="${esc(resource.photo)}" alt="Space photo">` : ''}
    <div class="grow"><span class="tag">${esc(resource.type)}</span><h3 class="booking-meta">${esc(resource.name)}</h3>
    <p class="small muted">${esc(resource.facility)} · ${demoResourceRate(resource)}</p><p class="small muted">${esc(resource.size)}${resource.detail ? ' · ' + esc(resource.detail) : ''}</p></div>
  </div>`;
}

function ownerResourceCard(resource) {
  const open = bookableDemoSlots(resource);
  return `<article class="card pad owner-management-card">
    ${demoResourceHeading(resource)}
    <div class="spacer"></div>
    ${statusPill(resource.archived ? 'Archived' : open.length ? 'Bookable' : 'Private')}
    <div class="journey-links">
      ${resource.archived ? `<button class="action-button" data-spotto-click="toggleDemoArchive(${resource.id})">${I('back')} Restore listing</button>` : `
        <button class="action-button" data-spotto-click="editDemoRate(${resource.id})">${I('edit')} Edit rate</button>
        <button class="action-button" data-spotto-click="toggleDemoArchive(${resource.id})">${I('saved')} Archive listing</button>`}
    </div>
    ${resource.archived ? '' : `
      ${open.length ? `<p class="small muted">Next · ${ownerDateLabel(open[0].date)} · ${demoSlotLabel(open[0].slot)} · ${open.length} open</p>` : ''}
      <div class="owner-availability-action">
        <button class="cta" data-spotto-click="openAvailability(${resource.id})">${I('calendar')} Set availability</button>
      </div>`}
  </article>`;
}

function editDemoRate(id) {
  const resource = demoResource(id);
  sheet('Edit rate', `<form data-spotto-submit="saveDemoRate(event,${id})">
    <label class="fieldlabel" for="owner-slot-rate">Hourly rate (৳)</label>
    <input class="field" id="owner-slot-rate" name="rate" type="number" min="1" step="1" max="1000000" required value="${hourlyRate(resource)}">
    <div class="spacer"></div><button class="cta">Save rate</button>
  </form>`);
}

function saveDemoRate(event, id) {
  event.preventDefault();
  if (providerDemo.role !== 'owner') return;
  const resource = demoResource(id);
  const rate = Number(new FormData(event.target).get('rate'));
  if (!validHourlyRate(rate)) return showToast('Enter a whole-taka hourly rate from 1 to 1,000,000');
  resource.ratePerHour = rate;
  persist();
  closeSheet();
  render();
}

function toggleDemoArchive(id) {
  if (providerDemo.role !== 'owner') return;
  const resource = demoResource(id);
  resource.archived = !resource.archived;
  resource.schedule = {};
  persist();
  render();
  showToast(resource.archived ? 'Listing archived. Confirmed arrivals remain scheduled.' : 'Listing restored as private');
}

function ownerDay(offset = 0) {
  return dhakaTime(Date.now() + offset * 24 * hourMs).slice(0, 10);
}

function ownerDateLabel(day) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka'
  }).format(new Date(day + 'T12:00:00+06:00'));
}

function slotRangeLabel(start, end) {
  return `${demoSlotTimes[start]}–${demoSlotTimes[end]}`;
}

function bookedDemoSlots(id, date) {
  const dayStart = bookingStart(date, '00:00');
  const occupied = new Set();
  for (const booking of providerDemo.appointments) {
    if (booking.resourceId !== id || booking.status === CANCELLED || booking.status === COMPLETED) continue;
    const offset = (reservationStart(booking) - dayStart) / minuteMs;
    const end = Math.min(48, Math.ceil((offset + reservationMinutes(booking)) / 30));
    for (let slot = Math.max(0, Math.floor(offset / 30)); slot < end; slot++) occupied.add(slot);
  }
  return [...occupied];
}

function firstAvailableHalfHour(date) {
  if (date !== ownerDay()) return 0;
  return Math.ceil((Date.now() - bookingStart(date, '00:00')) / (30 * minuteMs));
}

function openDemoSlots(resource, date) {
  if (resource.archived || date < ownerDay()) return [];
  const booked = bookedDemoSlots(resource.id, date);
  const firstSlot = firstAvailableHalfHour(date);
  return (resource.schedule[date] || []).filter(slot => slot >= firstSlot && !booked.includes(slot));
}

function bookableDemoSlots(resource) {
  return Object.keys(resource.schedule).sort().flatMap(date =>
    openDemoSlots(resource, date).map(slot => ({ date, slot })));
}

function newAvailabilityDraft(resource) {
  const date = firstAvailableHalfHour(ownerDay()) < 48 ? ownerDay() : ownerDay(1);
  const slots = new Set(resource ? openDemoSlots(resource, date) : []);
  return { id: resource?.id, date, slots, edits: new Map([[date, slots]]), mode: 'range', range: defaultAvailabilityRange(date) };
}

function setupSchedule() {
  const draft = providerDemo.availability;
  const schedule = {};
  if (!draft) return schedule;
  for (const [date, selected] of draft.edits) {
    if (date < ownerDay()) continue;
    const slots = approvedDraftSlots(draft.id, date, selected);
    if (slots.length) schedule[date] = slots;
  }
  return schedule;
}

function approvedDraftSlots(id, date, selected) {
  const booked = bookedDemoSlots(id, date);
  const firstSlot = firstAvailableHalfHour(date);
  return [...selected].filter(slot => slot >= firstSlot && !booked.includes(slot)).sort((a, b) => a - b);
}

function ownerSetupSubmitLabel() {
  return Object.keys(setupSchedule()).length ? 'Publish selected times' : 'Save private listing';
}

function openAvailability(id) {
  if (providerDemo.role !== 'owner') return;
  const resource = demoResource(id);
  if (!resource || resource.archived) return;
  providerDemo.availability = newAvailabilityDraft(resource);
  go('ownerAvailability');
}

function availabilityDay(date, focusId = 'availability-date') {
  if (!date || date < ownerDay()) return;
  const draft = providerDemo.availability;
  if (!draft || date === draft.date) return;
  draft.date = date;
  draft.range = defaultAvailabilityRange(date);
  const resource = demoResource(draft.id);
  draft.slots = draft.edits.get(date) || new Set(resource ? openDemoSlots(resource, date) : []);
  draft.edits.set(date, draft.slots);
  document.getElementById('availability-picker').innerHTML = availabilityPicker(draft);
  document.getElementById(focusId)?.focus({preventScroll:true});
}

function availabilityRanges(slots) {
  const ranges = [];
  for (const slot of [...slots].sort((a, b) => a - b)) {
    if (ranges.at(-1)?.[1] === slot) ranges.at(-1)[1]++;
    else ranges.push([slot, slot + 1]);
  }
  return ranges.map(([start,end]) => slotRangeLabel(start,end));
}

function ownerAvailability() {
  const draft = providerDemo.availability;
  if (!draft) return ownerManagement();
  const resource = demoResource(draft.id);
  const alert = providerDemo.vacancyAlerts.find(item => item.id === draft.vacancyAlertId);
  const camera = sampleCameras.find(item => item.id === alert?.cameraId);
  if (!resource && !camera) return ownerManagement();
  const name = resource?.name ?? camera.name;
  const facility = resource?.facility ?? demoFacilities[camera.facilityIndex];
  return `${head(true)}
    <div class="pagehead owner-pagehead"><h1>Set availability</h1>
      <p class="muted">${esc(name)} · ${esc(facility)} · Dhaka time</p></div>
    ${alert ? '<div class="card availability-alert"><b>Sample camera alert</b><p>Check internal reservations and select only the times you can offer.</p></div>' : ''}
    <div id="availability-picker">${availabilityPicker(draft)}</div>
    <button class="cta" data-spotto-click="saveAvailability()">${alert ? 'Publish selected times' : 'Confirm availability'} ${I('right')}</button>`;
}

const availabilityPeriods = [
  { name: 'Early', first: 0, last: 12 },
  { name: 'Morning', first: 12, last: 24 },
  { name: 'Afternoon', first: 24, last: 36 },
  { name: 'Evening', first: 36, last: 48 }
];

function timePeriodFor(slot) {
  return Math.min(3, Math.floor(slot / 12));
}

function defaultAvailabilityRange(date) {
  const start = Math.min(47, Math.max(18, firstAvailableHalfHour(date)));
  return { start, end: Math.min(48, Math.max(24, start + 2)), field: null, period: timePeriodFor(start) };
}

function availabilityPicker(draft) {
  const resource = demoResource(draft.id);
  return `<section class="card availability-step availability-date-card">
      <div class="availability-heading">
        <span class="availability-icon">${I('calendar')}</span>
        <div><h2>Pick a date</h2><p class="small muted">${ownerDateLabel(draft.date)} · Dhaka time</p></div>
      </div>
      <div class="availability-dates">
        <button type="button" class="availability-pill" id="availability-today" aria-pressed="${draft.date === ownerDay()}" data-spotto-click="availabilityDay('${ownerDay()}', 'availability-today')">Today</button>
        <button type="button" class="availability-pill" id="availability-tomorrow" aria-pressed="${draft.date === ownerDay(1)}" data-spotto-click="availabilityDay('${ownerDay(1)}', 'availability-tomorrow')">Tomorrow</button>
        <label class="sr-only" for="availability-date">Availability date</label>
        <input class="field" id="availability-date" type="date" min="${ownerDay()}" value="${draft.date}" data-spotto-change="availabilityDay(this.value)">
      </div>
    </section>
    <section class="card availability-step availability-time-card">
      <div class="availability-heading">
        <span class="availability-icon">${I('clock')}</span>
        <div><h2>Choose hours</h2><p class="small muted">Availability is split into 30-minute slots.</p></div>
      </div>
      <div id="availability-time-controls">${availabilityTimeControls(draft)}</div>
      <p class="small muted" id="availability-message" role="status"></p>
    </section>
    <section class="card availability-review">
      <div class="availability-review-top">
        <div class="availability-heading"><span class="availability-icon">${I('check')}</span><h2>Selected times</h2></div>
        <button type="button" class="action-button availability-clear" data-spotto-click="clearAvailabilityDraft()">${I('close')} Clear</button>
      </div>
      <div id="availability-summary" aria-live="polite">${availabilitySummary(draft)}</div>
      ${resource ? `<p class="small" id="availability-estimate">Potential gross · ${fmt(quoteSubtotal(hourlyRate(resource), 1, draft.slots.size * 30))}</p>` : `<p class="small" id="availability-publish-summary">${setupAvailabilitySummary()}</p>`}
    </section>`;
}

function availabilityTimeControls(draft) {
  const individual = draft.mode === 'individual';
  const firstSlot = firstAvailableHalfHour(draft.date);
  const range = draft.range;
  return `<div class="availability-segmented" role="group" aria-label="Availability selection mode">
      <button type="button" id="availability-mode-range" aria-pressed="${!individual}" data-spotto-click="setAvailabilityMode('range')">Time range</button>
      <button type="button" id="availability-mode-individual" aria-pressed="${individual}" data-spotto-click="setAvailabilityMode('individual')">Individual slots</button>
    </div>
    ${individual ? `
      ${availabilityPeriodControls(range.period)}
      <div class="availability-individual" id="availability-individual">${availabilityIndividual(draft)}</div>`
    : `<div class="availability-presets" aria-label="Quick ranges">
        ${[[18,24],[24,30],[30,36],[36,42]].filter(([,end]) => end > firstSlot).map(([start,end]) => `
          <button type="button" class="availability-pill" data-spotto-click="addAvailabilityRange(${start},${end})">${slotRangeLabel(start,end)}</button>`).join('')}
      </div>
      <div class="availability-boundaries">
        ${['start','end'].map(field => `<button type="button" class="availability-boundary" id="availability-${field}"
          aria-expanded="${range.field === field}" aria-controls="availability-boundary-picker" data-spotto-click="openAvailabilityBoundary('${field}')">
          <span><span class="small muted">${field === 'start' ? 'Start' : 'End'}</span><b>${demoSlotTimes[range[field]]}</b></span>
          ${I('down')}
        </button>`).join('')}
      </div>
      <div id="availability-boundary-picker" class="availability-boundary-picker" ${range.field ? '' : 'hidden'}>
        ${range.field ? availabilityBoundaryChoices(draft) : ''}
      </div>
      <button type="button" class="action-button accent-action availability-add" id="availability-add-range" data-spotto-click="addCustomAvailability()" ${firstSlot >= 48 ? 'disabled' : ''}>${I('plus')} Add range</button>`}`;
}

function availabilityPeriodControls(current) {
  const { date, range } = providerDemo.availability;
  const isEnd = range.field === 'end';
  const first = Math.max(firstAvailableHalfHour(date), isEnd ? range.start + 1 : 0);
  return `<div class="availability-periods" role="group" aria-label="Time of day">
    ${availabilityPeriods.map((period, index) => `<button type="button" id="availability-period-${index}" aria-pressed="${index === current}" ${first >= period.last + (isEnd && period.last === 48 ? 1 : 0) ? 'disabled' : ''} data-spotto-click="setAvailabilityPeriod(${index})">${period.name}</button>`).join('')}
  </div>`;
}

function availabilityBoundaryChoices(draft) {
  const { field, period, start } = draft.range;
  const { first, last } = availabilityPeriods[period];
  const from = Math.max(first, firstAvailableHalfHour(draft.date), field === 'end' ? start + 1 : 0);
  const to = last + (field === 'end' && last === 48 ? 1 : 0);
  const options = [];
  for (let slot = from; slot < to; slot++) {
    options.push(`<button type="button" class="availability-time-option" aria-pressed="${slot === draft.range[field]}" data-spotto-click="selectAvailabilityBoundary(${slot})">${demoSlotTimes[slot]}</button>`);
  }
  return `<p class="small bold">Choose ${field} time</p>
      ${availabilityPeriodControls(period)}
      ${options.length ? `<div class="availability-clock-grid" role="group" aria-label="${field === 'start' ? 'Start times' : 'End times'}">${options.join('')}</div>`
        : '<p class="small muted availability-empty">No eligible times here. Try another part of the day.</p>'}`;
}

function availabilityIndividual(draft) {
  const booked = bookedDemoSlots(draft.id, draft.date);
  const { first, last } = availabilityPeriods[draft.range.period];
  const start = Math.max(first, firstAvailableHalfHour(draft.date));
  if (start >= last) return '<p class="small muted availability-empty">No upcoming slots in this part of the day.</p>';
  return demoSlotTimes.slice(start, last).map((_, index) => {
    const slot = start + index;
    const reserved = booked.includes(slot);
    return `<label class="availability-slot">
      <input type="checkbox" ${draft.slots.has(slot) ? 'checked' : ''} ${reserved ? 'disabled' : ''}
        data-spotto-change="toggleAvailabilitySlot(${slot}, this.checked)">
      <span>${demoSlotLabel(slot)}${reserved ? '<small> · booked</small>' : ''}</span>
    </label>`;
  }).join('');
}

function repaintAvailabilityControls(focusId) {
  const draft = providerDemo.availability;
  document.getElementById('availability-time-controls').innerHTML = availabilityTimeControls(draft);
  if (focusId) document.getElementById(focusId)?.focus({preventScroll:true});
}

function setAvailabilityMode(mode) {
  const draft = providerDemo.availability;
  if (draft.mode === mode) return;
  draft.mode = mode;
  draft.range.field = null;
  if (mode === 'individual') draft.range.period = timePeriodFor(draft.range.start);
  repaintAvailabilityControls('availability-mode-' + mode);
}

function openAvailabilityBoundary(field) {
  const range = providerDemo.availability.range;
  range.field = range.field === field ? null : field;
  if (range.field) range.period = timePeriodFor(range[field]);
  repaintAvailabilityControls('availability-' + field);
}

function setAvailabilityPeriod(period) {
  providerDemo.availability.range.period = period;
  repaintAvailabilityControls('availability-period-' + period);
}

function selectAvailabilityBoundary(slot) {
  const range = providerDemo.availability.range;
  if (range.field === 'start') {
    range.start = slot;
    if (range.end <= slot) range.end = Math.min(48, slot + 2);
    range.field = 'end';
    range.period = timePeriodFor(range.end);
    repaintAvailabilityControls('availability-end');
  } else if (range.field === 'end' && slot > range.start) {
    range.end = slot;
    range.field = null;
    repaintAvailabilityControls('availability-add-range');
  }
}

function availabilitySummary(draft) {
  const ranges = availabilityRanges(draft.slots);
  const booked = bookedDemoSlots(draft.id, draft.date).length;
  return `<p class="small muted availability-count">${ownerDateLabel(draft.date)} · <strong>${draft.slots.size} open ${draft.slots.size === 1 ? 'slot' : 'slots'}</strong>${booked ? ` · ${booked} booked` : ''}</p>
    ${ranges.length ? `<div class="availability-selected">${ranges.map(range => `<span>${range}</span>`).join('')}</div>`
    : '<p class="small muted">Add a time range or select individual slots.</p>'}`;
}

function setupAvailabilitySummary() {
  const days = Object.keys(setupSchedule()).length;
  return days ? `Selected times across ${days} ${days === 1 ? 'date' : 'dates'} will be published.` : 'No dates selected for publishing.';
}

function refreshAvailability(updateGrid = false) {
  const draft = providerDemo.availability;
  const resource = demoResource(draft.id);
  document.getElementById('availability-summary').innerHTML = availabilitySummary(draft);
  if (resource) document.getElementById('availability-estimate').textContent = 'Potential gross · ' + fmt(quoteSubtotal(hourlyRate(resource), 1, draft.slots.size * 30));
  else {
    document.getElementById('availability-publish-summary').textContent = setupAvailabilitySummary();
    const submitLabel = document.getElementById('owner-submit-label');
    if (submitLabel) submitLabel.textContent = ownerSetupSubmitLabel();
  }
  const grid = document.getElementById('availability-individual');
  if (updateGrid && grid) grid.innerHTML = availabilityIndividual(draft);
}

function addCustomAvailability() {
  const { start, end } = providerDemo.availability.range;
  addAvailabilityRange(start, end);
}

function addAvailabilityRange(start, end) {
  const draft = providerDemo.availability;
  const status = document.getElementById('availability-message');
  if (start >= end) {
    status.textContent = 'End time must be after start time.';
    return;
  }
  const booked = bookedDemoSlots(draft.id, draft.date);
  const firstSlot = firstAvailableHalfHour(draft.date);
  let unavailable = 0;
  for (let slot = start; slot < end; slot++) {
    if (booked.includes(slot) || slot < firstSlot) unavailable++;
    else draft.slots.add(slot);
  }
  status.textContent = unavailable
    ? `Skipped ${unavailable} past or already booked ${unavailable === 1 ? 'slot' : 'slots'}.`
    : `Added ${slotRangeLabel(start, end)}.`;
  refreshAvailability(true);
}

function toggleAvailabilitySlot(slot, selected) {
  const draft = providerDemo.availability;
  if (selected) draft.slots.add(slot);
  else draft.slots.delete(slot);
  refreshAvailability();
}

function clearAvailabilityDraft() {
  providerDemo.availability.slots.clear();
  document.getElementById('availability-message').textContent = 'Selected slots cleared. Booked arrivals stay reserved.';
  refreshAvailability(true);
}

function saveAvailability() {
  if (providerDemo.role !== 'owner') return;
  const draft = providerDemo.availability;
  if (!draft) return;
  if (draft.vacancyAlertId) return publishVacancy(draft.vacancyAlertId);
  const resource = demoResource(draft.id);
  if (!resource || resource.archived) return;
  resource.schedule[draft.date] = approvedDraftSlots(draft.id, draft.date, draft.slots);
  persist();
  setOwnerTab('manage');
  showToast(resource.schedule[draft.date].length ? 'Availability saved' : 'No new slots are offered for this day');
}

function publishVacancy(id) {
  const alert = providerDemo.vacancyAlerts.find(item => item.id === id && item.status === 'pending');
  if (!alert) return;
  const schedule = setupSchedule();
  if (!Object.keys(schedule).length) return showToast('Select at least one available time to publish');
  const camera = sampleCameras.find(item => item.id === alert.cameraId);
  const link = providerDemo.linkedCameras[camera.id];
  const resource = demoResource(link.resourceId);
  if (resource?.archived) return;
  if (resource) Object.assign(resource.schedule, schedule);
  else {
    const resourceId = providerDemo.resources.length + 1;
    providerDemo.resources.push({
      id: resourceId, name: camera.name, size: camera.size, type: camera.type, facility: demoFacilities[camera.facilityIndex],
      mode: camera.mode, ratePerHour: camera.ratePerHour, schedule,
    });
    link.resourceId = resourceId;
  }
  alert.status = 'published';
  persist();
  back();
  showToast('Selected times published');
}

function approvedSlotMinutes(resource, date, slot) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= 48) return 0;
  let minutes = 0;
  let midnight = bookingStart(date, '00:00');
  let next = slot;
  while (minutes < maxBookingMinutes) {
    const approved = new Set(openDemoSlots(resource, dhakaTime(midnight).slice(0, 10)));
    while (approved.has(next) && minutes < maxBookingMinutes) {
      next++;
      minutes += 30;
    }
    if (next < 48) break;
    midnight += 24 * hourMs;
    next = 0;
  }
  return minutes;
}

function demoSlotForm(resource) {
  const slots = bookableDemoSlots(resource);
  if (!slots.length) return '<p class="muted small">There are no open times for this listing.</p>';
  return `<form data-spotto-submit="bookDemoResource(event, ${resource.id})" data-spotto-input="updateSlotQuote(this, ${resource.id})">
    <label class="fieldlabel">Start time (Dhaka)<select class="field" name="slot" required>
      <option value="">Choose an approved start</option>${slots.map(({date, slot}) => `<option value="${date}|${slot}">${ownerDateLabel(date)} · ${demoSlotTimes[slot]}</option>`).join('')}</select></label>
    ${durationFields(30, 'minutes', maxBookingMinutes, 'slot-' + resource.id)}
    <label class="fieldlabel">Vehicle registration<input class="field" name="plate" required maxlength="32" placeholder="DHAKA METRO 12-3456"></label>
    <div class="section" data-slot-quote aria-live="polite"><p class="small muted">Choose a start to see the available duration and total.</p></div>
    <div class="spacer"></div><button class="cta">Confirm and pay (demo)</button>
  </form>`;
}

function slotSelection(form, resource) {
  const [date, index] = form.elements.slot.value.split('|');
  const slot = Number(index);
  const max = date ? approvedSlotMinutes(resource, date, slot) : 0;
  const unit = form.elements.durationUnit.value;
  return { date, slot, max, unit, minutes: durationMinutes(form.elements.duration.valueAsNumber, unit, max) };
}

function updateSlotQuote(form, id) {
  const resource = demoResource(id);
  const { date, slot, max, unit, minutes } = slotSelection(form, resource);
  form.elements.duration.max = Math.max(1, Math.floor(max / durationUnits[unit]));
  const quote = form.querySelector('[data-slot-quote]');
  if (!max) {
    quote.innerHTML = '<p class="small muted">Choose an available start to see the total.</p>';
    return;
  }
  const end = minutes ? dhakaTime(bookingStart(date, demoSlotTimes[slot]) + minutes * minuteMs).replace('T', ' · ') : '';
  quote.innerHTML = `<p class="small muted">Up to ${max.toLocaleString()} consecutive minutes available.${end ? ' Ends ' + end + ' Dhaka time.' : ''}</p>
    ${minutes ? priceRows(timedMarketplaceListing(resource), 1, minutes) : '<p class="small muted">Choose a duration that fits the published time.</p>'}`;
}

function timedListingDetails(listing) {
  const resource = demoResource(listing.resourceId);
  return `${head(true)}
    <div class="gallery"><img class="detail-photo" src="${esc(listingImage(listing.img))}" alt="${esc(listing.name)}"></div>
    <span class="tag">${esc(listing.type)}</span><h1 class="detail-title">${esc(listing.name)}</h1>
    <div class="locline">${I('pin')}${esc(listing.loc)}</div>
    <section class="card pad section">
      <h2>Available times</h2>
      <p class="small muted">Dhaka time · ${demoResourceRate(resource)}</p>
      <p class="small">${esc(resource.size)}${resource.detail ? ' · ' + esc(resource.detail) : ''}</p>
      ${demoSlotForm(resource)}
    </section>`;
}

function renterDemo() {
  const bookable = providerDemo.resources.filter(resource => bookableDemoSlots(resource).length);
  return `<div class="card">
    ${menu('user', 'My Spotto profile', 'Open your existing account view', "go('profile')")}
  </div><div class="section-title section"><h2>Book an approved slot</h2></div>
  ${bookable.map(resource => `<article class="card pad bookingcard">
    ${demoResourceHeading(resource)}
    ${demoSlotForm(resource)}
  </article>`).join('') || '<div class="card pad"><p class="muted">No approved slots yet. Switch to the owner profile to list a space and approve a time.</p></div>'}
  ${providerDemo.appointments.length ? `<div class="section-title section"><h2>Your demo bookings</h2></div>
    ${providerDemo.appointments.map(booking => {
      const resource = demoResource(booking.resourceId);
      return `<article class="card pad bookingcard"><h3>${esc(resource.name)}</h3>
        <p class="small muted">${esc(resource.facility)} · ${reservationWindow(booking)} · ${bookingDuration(booking)}</p>
        <p class="small muted">${esc(booking.ref)} · ${fmt(booking.total)}</p>
        ${statusPill(gateStatus(booking))}
        <div class="journey-links"><button class="action-button" data-spotto-click="showStickerPass('${booking.ref}')">${I('shield')} View gate pass</button></div>
      </article>`;
    }).join('')}` : ''}`;
}

function bookDemoResource(event, id) {
  event.preventDefault();
  if (state.page !== 'details' && providerDemo.role !== 'user') return;
  if (!event.target.isConnected) return;
  const resource = demoResource(id);
  const { date, slot, unit, minutes } = slotSelection(event.target, resource);
  const plate = event.target.elements.plate.value.trim().toUpperCase();
  if (!normalizePlate(plate)) return showToast('Enter a valid vehicle registration');
  if (!minutes || bookingStart(date, demoSlotTimes[slot]) < Date.now()) {
    return showToast('Choose a future start and a duration within the approved time');
  }
  const ratePerHour = hourlyRate(resource);
  const subtotal = quoteSubtotal(ratePerHour, 1, minutes);
  const booking = {
    ref: newBookingReference(), resourceId: id, date, slot, plate, renter: state.profile.name,
    minutes, durationUnit: unit, ratePerHour, subtotal, total: bookingTotal(subtotal), status: CONFIRMED
  };
  booking.pay = 'Demo payment';
  providerDemo.appointments.unshift(booking);
  persist();
  if (state.page === 'details') go('bookings');
  else render();
  showStickerPass(booking.ref);
  showToast('Booking confirmed. Demo payment complete.');
}

function normalizePlate(plate = '') {
  return [...plate.toUpperCase().normalize('NFC')].map(char =>
    '০১২৩৪৫৬৭৮৯'.includes(char) ? String('০১২৩৪৫৬৭৮৯'.indexOf(char)) : char
  ).join('').replace(/[^\p{L}\p{M}\p{N}]/gu, '');
}

function gateBooking(ref) {
  return state.bookings.find(item => item.ref === ref) || providerDemo.appointments.find(item => item.ref === ref);
}

function reservationListing(booking) {
  return find(booking.resourceId ? -booking.resourceId : booking.id);
}

function gateLocation(booking) {
  const listing = reservationListing(booking);
  return booking.resourceId ? listing.loc : listing.name;
}

function gateLocationKey(booking) {
  return booking.resourceId ? 'facility:' + demoFacilities.indexOf(gateLocation(booking)) : 'listing:' + booking.id;
}

function gateStatus(booking) {
  if (booking.status === CANCELLED || booking.status === COMPLETED) return booking.status;
  if (booking.checkedInAt) return booking.departureRequested ? 'Departure requested' : 'Checked in';
  if (booking.arrivalRequested) return 'Awaiting gate check';
  return booking.status;
}

function openGateDisplay(index) {
  providerDemo.gateFacility = index;
  if (state.page === 'gateDisplay') render(true);
  else go('gateDisplay');
}

function gateEvents(booking) {
  return `${booking.checkedInAt ? `<p class="small muted">Checked in · ${booking.checkedInAt.replace('T', ' · ')} Dhaka time</p>` : ''}
    ${booking.checkedOutAt ? `<p class="small muted">Checked out · ${booking.checkedOutAt.replace('T', ' · ')} Dhaka time</p>` : ''}`;
}

function gateQueue(bookings, key) {
  const priority = booking => booking.status === COMPLETED ? 4 : booking.departureRequested ? 0 :
    booking.arrivalRequested && !booking.checkedInAt ? 1 : booking.checkedInAt ? 2 : 3;
  return bookings.filter(booking => booking.plate && booking.status !== CANCELLED && gateLocationKey(booking) === key)
    .sort((a, b) => priority(a) - priority(b) || reservationStart(a) - reservationStart(b))
    .map(booking => `<article class="card pad bookingcard ${booking.checkedInAt && !booking.checkedOutAt ? 'gate-approved' : ''}">
      ${statusPill(gateStatus(booking))}
      <h3 class="booking-meta">${esc(booking.plate)}</h3>
      <p class="small">${esc(reservationListing(booking).name)} · ${esc(booking.ref)}</p>
      <p class="small muted">${reservationWindow(booking)} · ${bookingDuration(booking)} · Dhaka time</p>
      ${gateEvents(booking)}
      ${booking.status === COMPLETED ? '' : `<div class="spacer"></div><button class="cta" data-spotto-click="reviewGate('${booking.ref}')">${booking.checkedInAt ? 'Verify check-out' : 'Verify check-in'}</button>`}
    </article>`).join('') || '<div class="card pad"><p class="muted">No reservations at this gate.</p></div>';
}

function gateDisplay() {
  const index = providerDemo.gateFacility ?? 0;
  const facility = activeGateFacility();
  return `<header class="top"><span class="brand">${logo}</span></header>
    <div class="pagehead"><h1>Gate display</h1><p class="small muted">${esc(facility)} · Demo</p></div>
    ${gateQueue(providerDemo.appointments, 'facility:' + index)}
    <details class="location-manual"><summary>View gate sticker</summary>
      <img class="guard-qr" src="${demoGateQr[index]}" alt="Demo QR sticker for ${esc(facility)}" width="160" height="160">
      <p class="small muted">Gate ID · <b>${demoLinkCodes[index]}</b></p>
    </details>
    <div class="journey-links"><button class="action-button" data-spotto-click="back()">${I('back')} Exit gate display</button></div>`;
}

function showStickerPass(ref) {
  const booking = gateBooking(ref);
  if (!booking?.plate) return;
  const active = booking.status === CONFIRMED;
  const facility = gateLocation(booking);
  sheet('Gate pass', `<div class="card pad">
    ${statusPill(gateStatus(booking))}
    <h2 class="booking-meta">${esc(booking.plate)}</h2>
    <p class="booking-meta">${esc(facility)}${booking.resourceId ? ' · ' + esc(demoResource(booking.resourceId).name) : ''}</p>
    <p class="small">${reservationWindow(booking)} · ${bookingDuration(booking)} · Dhaka time</p>
    <div class="amountrow"><span>Reference</span><b>${esc(ref)}</b></div>
    <div class="amountrow"><span>Booking total</span><b>${fmt(booking.total)}</b></div>
    ${gateEvents(booking)}
    ${active && !booking.checkedInAt && !booking.arrivalRequested ? `<form class="gate-form" data-spotto-submit="requestGateAction(event, '${ref}', 'arrival')">
      ${booking.resourceId ? `<label class="fieldlabel">Gate sticker (demo)
        <select class="field" name="gate" required><option value="">Choose the sticker at your gate</option>
        ${demoFacilities.map((name, index) => `<option value="${index}">${esc(name)}</option>`).join('')}</select></label>` : ''}
      <label class="fieldlabel">Demo arrival time (Dhaka)
        <input class="field" name="time" type="datetime-local" value="${dhakaTime(reservationStart(booking))}" required></label>
      <p class="small muted" role="status"></p>
      <div class="spacer"></div><button class="cta">Request check-in</button>
    </form>` : ''}
    ${active && !booking.checkedInAt && booking.arrivalRequested ? '<p class="small">Show this pass at the gate. Staff will compare your vehicle plate and record entry.</p>' : ''}
    ${active && booking.checkedInAt && !booking.departureRequested ? `<form class="gate-form" data-spotto-submit="requestGateAction(event, '${ref}', 'departure')">
      <label class="fieldlabel">Demo departure time (Dhaka)
        <input class="field" name="time" type="datetime-local" value="${defaultDepartureTime(booking)}" required></label>
      <p class="small muted" role="status"></p>
      <div class="spacer"></div><button class="cta">Request check-out</button>
    </form>` : ''}
    ${active && booking.departureRequested ? '<p class="small">Staff will verify the vehicle at the gate and record departure.</p>' : ''}
    ${active && booking.resourceId && !booking.checkedInAt ? `<div class="journey-links"><button class="action-button" data-spotto-click="manageBooking('${ref}')">Manage booking</button></div>` : ''}
  </div>`);
}

function gateTimestamp(time) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time || '')) return NaN;
  const timestamp = bookingStart(...time.split('T'));
  return Number.isFinite(timestamp) && dhakaTime(timestamp) === time ? timestamp : NaN;
}

function defaultDepartureTime(booking) {
  return dhakaTime(Math.max(Date.now(), gateTimestamp(booking.checkedInAt) + minuteMs));
}

function gateTimeProblem(booking, time, action) {
  const timestamp = gateTimestamp(time);
  if (!Number.isFinite(timestamp)) return 'Choose a valid gate date and time.';
  if (action === 'departure') {
    if (!booking.checkedInAt) return 'Record check-in before checking out.';
    return timestamp < gateTimestamp(booking.checkedInAt) ? 'Check-out must follow check-in.' : '';
  }
  const start = reservationStart(booking);
  return timestamp < start || timestamp >= start + reservationMinutes(booking) * minuteMs
    ? 'Arrival is outside the reserved time window.' : '';
}

function requestGateAction(event, ref, action) {
  event.preventDefault();
  const booking = gateBooking(ref);
  if (booking?.status !== CONFIRMED || booking.arrivalRequested && action === 'arrival' ||
      booking.departureRequested && action === 'departure') return;
  const form = new FormData(event.target);
  const message = event.target.querySelector('[role="status"]');
  if (action === 'arrival' && booking.resourceId && 'facility:' + form.get('gate') !== gateLocationKey(booking)) {
    message.textContent = 'This sticker belongs to a different facility.';
    return;
  }
  const time = form.get('time');
  const problem = gateTimeProblem(booking, time, action);
  if (problem) {
    message.textContent = problem;
    return;
  }
  if (action === 'arrival' && booking.checkedInAt) return;
  if (action === 'arrival') booking.arrivalRequested = time;
  if (action === 'departure' && booking.checkedInAt) booking.departureRequested = time;
  persist();
  render();
  showStickerPass(ref);
}

function currentGateKey() {
  if (state.page === 'gateDisplay') return 'facility:' + (providerDemo.gateFacility ?? 0);
  if (state.page === 'operations') return state.operationsGate;
  return '';
}

function reviewGate(ref) {
  const booking = gateBooking(ref);
  const key = currentGateKey();
  if (booking?.status !== CONFIRMED || gateLocationKey(booking) !== key) return;
  const action = booking.checkedInAt ? 'departure' : 'arrival';
  const time = action === 'departure' ? booking.departureRequested || defaultDepartureTime(booking)
    : booking.arrivalRequested || dhakaTime(reservationStart(booking));
  sheet(action === 'arrival' ? 'Verify check-in' : 'Verify check-out', `<form class="card pad gate-form" data-spotto-submit="recordGate(event, '${ref}', '${action}')">
    <p class="small muted">${esc(gateLocation(booking))} · ${esc(ref)}</p>
    <p class="booking-meta">Booked plate · <b>${esc(booking.plate)}</b></p>
    <p class="small muted">${reservationWindow(booking)} · Dhaka time</p>
    <label class="fieldlabel">Plate observed at the gate
      <input class="field" name="plate" required maxlength="32" autocomplete="off" placeholder="Enter the plate you see"></label>
    <label class="fieldlabel">Demo gate time (Dhaka)
      <input class="field" type="datetime-local" name="time" required value="${time}"></label>
    <p class="small muted" role="status">If the plate is unclear, ask the driver for a readable view and enter it manually.</p>
    <div class="spacer"></div><button class="cta">${action === 'arrival' ? 'Record check-in' : 'Record check-out'}</button>
  </form>`);
}

function recordGate(event, ref, action) {
  event.preventDefault();
  const booking = gateBooking(ref);
  const message = event.target.querySelector('[role="status"]');
  if (booking?.status !== CONFIRMED || gateLocationKey(booking) !== currentGateKey() ||
      action !== (booking.checkedInAt ? 'departure' : 'arrival')) {
    message.textContent = 'This gate action is no longer available. Reopen the booking to see its status.';
    return;
  }
  const form = new FormData(event.target);
  const observed = normalizePlate(form.get('plate'));
  if (!observed || observed !== normalizePlate(booking.plate)) {
    message.textContent = 'Plate mismatch. Recheck the physical plate and the booking reference before proceeding.';
    return;
  }
  const time = form.get('time');
  const problem = gateTimeProblem(booking, time, action);
  if (problem) {
    message.textContent = problem;
    return;
  }
  if (action === 'arrival') {
    booking.checkedInAt = time;
    delete booking.arrivalRequested;
  } else {
    booking.checkedOutAt = time;
    booking.status = COMPLETED;
    delete booking.departureRequested;
  }
  persist();
  closeSheet();
  render();
  showToast(action === 'arrival' ? 'Check-in recorded' : 'Check-out recorded');
}

function demo() {
  return `${head(true)}
    <div class="pagehead">
      <h1>Explore Spotto</h1>
      <p class="muted">Round 1 prototype. Listings, camera results and payments are simulated.</p>
    </div>
    <article class="card pad journey round1-feature">
      <div class="row"><span class="tileicon">${I('warehouse')}</span><div class="grow">
        <h2>Factory logistics</h2>
        <p class="muted">Reserve a dock, review a sample plate scan, and follow the visit through check-out.</p>
      </div></div>
      <button class="cta" data-spotto-click="startEnterpriseDemo()">Start enterprise walkthrough ${I('right')}</button>
    </article>
    <article class="card pad journey">
      <div class="row"><span class="tileicon">${I('user')}</span><div class="grow">
        <h2>Owner, renter and gate access</h2><p class="muted">Book a slot, try the sticker scan and see the gate display.</p>
      </div></div>
      <button class="cta" data-spotto-click="go('rolePicker')">Choose a demo profile ${I('right')}</button>
      <div class="journey-links">
        <button class="action-button" data-spotto-click="openRenterSlots()">Book an approved slot</button>
        ${demoFacilities.map((facility, index) => `<button class="action-button" data-spotto-click="openGateDisplay(${index})">${esc(facility)} gate</button>`).join('')}
      </div>
    </article>
    <article class="card pad journey">
      <div class="row"><span class="tileicon">${I('search')}</span><div class="grow">
        <h2>First-time visitor</h2>
        <p class="muted">Compare nearby spaces by type, price and distance. Open a listing, save it or try checkout.</p>
      </div></div>
      <button class="cta" data-spotto-click="searchCategory('All')">Browse spaces ${I('right')}</button>
      <div class="journey-links"><button class="action-button" data-spotto-click="findHourlyParking()">${I('search')} Find timed parking</button></div>
    </article>
    <article class="card pad journey">
      <div class="row"><span class="tileicon">${I('calendar')}</span><div class="grow">
        <h2>Returning renter</h2>
        <p class="muted">Find a saved space or open your upcoming parking reservation to extend or cancel it.</p>
      </div></div>
      <button class="cta" data-spotto-click="go('bookings')">View my bookings ${I('right')}</button>
      <div class="journey-links">
        <button class="action-button" data-spotto-click="go('saved')">${I('saved')} Saved spaces</button>
        <button class="action-button" data-spotto-click="go('payments')">${I('card')} Payment history</button>
        <button class="action-button" data-spotto-click="go('profile')">${I('user')} My profile</button>
      </div>
    </article>
    ${state.workspace === 'owner' ? `<article class="card pad journey">
      <div class="row"><span class="tileicon">${I('warehouse')}</span><div class="grow">
        <h2>Space host</h2>
        <p class="muted">Publish a space, edit its listing and review incoming reservations and completed earnings.</p>
      </div></div>
      <button class="cta" data-spotto-click="go('host')">Open host dashboard ${I('right')}</button>
      <div class="journey-links">
        <button class="action-button" data-spotto-click="go('add')">${I('plus')} List a space</button>
        <button class="action-button" data-spotto-click="go('operations')">${I('warehouse')} Try facility operations</button>
      </div>
    </article>` : ''}`;
}

function findHourlyParking() {
  state.resultPage = 1;
  state.hourlyOnly = true;
  state.category = 'Parking';
  state.query = '';
  state.map = false;
  state.mapSelection = null;
  go('results');
}

function filteredSpaces() {
  const query = state.query.toLowerCase();
  const matches = all().filter(listing =>
    (state.category === 'All' || listing.type === state.category) &&
    (!state.hourlyOnly || listing.hourly || (listing.resourceId && demoResource(listing.resourceId).mode === 'hourly')) &&
    `${listing.name} ${listing.loc} ${listing.type}`.toLowerCase().includes(query)
  );
  if (state.sort === 'Nearest') sortedByDistance(matches);
  if (state.sort === 'Price: low to high') matches.sort((a, b) => hourlyRate(a) - hourlyRate(b));
  return matches;
}

function categoryChips() {
  return `<div class="chips" aria-label="Space types">${['All', ...spaceTypes].map(type =>
    `<button class="chip ${state.category === type ? 'selected' : ''}" aria-pressed="${state.category === type}" data-spotto-click="filterResultsCategory('${type}')">${type}</button>`
  ).join('')}${state.hourlyOnly ? '<button class="chip selected" data-spotto-click="showAllResultHours()">Timed only ×</button>' : ''}</div>`;
}

function results() {
  const matches = filteredSpaces();
  if (state.map) return mapResults(matches);
  const pageSize = 5;
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  state.resultPage = Math.min(state.resultPage, pages);
  const page = state.resultPage;
  const offset = (page - 1) * pageSize;
  const visible = matches.slice(offset, offset + pageSize);
  return `${head(true)}
    <div class="pagehead">
      <h1>${state.category === 'All' ? 'Find a space' : state.category === 'Warehouse' ? 'Warehouses' : state.category} <span class="mark">nearby</span></h1>
      <button class="action-button result-location" data-spotto-click="locationSheet()">${I('pin')} <span data-location-label>${esc(searchLocationLabel())}</span> ${I('down')}</button>
    </div>
    ${searchbar(state.query)}
    <div class="row">
      <button class="field row grow" data-spotto-click="filters()">${I('calendar')}<span class="grow" style="text-align:left">${state.start || 'Select date'}</span>${I('down')}</button>
      <button class="chip row view-toggle" data-spotto-click="setMapView(true)">${I('map')} Map view</button>
    </div>
    ${categoryChips()}
    <div class="section-title">
      <div><h2>${matches.length} ${matches.length === 1 ? 'space' : 'spaces'} found</h2><p class="small muted"><span data-results-location>${esc(resultsLocationLabel())}</span></p></div>
      <select class="chip" aria-label="Sort results" data-spotto-change="sortResults(this.value)">
        ${['Recommended', 'Nearest', 'Price: low to high'].map(sort => `<option ${sort === state.sort ? 'selected' : ''}>${sort}</option>`).join('')}
      </select>
    </div>
    ${matches.length ? `<div class="listing-grid" id="search-list" tabindex="-1" aria-label="Search results, page ${page}">${visible.map(card).join('')}</div>
      ${pages > 1 ? `<nav class="row between search-pagination" aria-label="Search results pages">
        <button class="action-button" ${page === 1 ? 'disabled' : ''} data-spotto-click="pageResults(${page - 1}, true)">Previous</button>
        <span class="small muted" role="status">Page ${page} of ${pages} · ${offset + 1}–${offset + visible.length} of ${matches.length}</span>
        <button class="action-button" ${page === pages ? 'disabled' : ''} data-spotto-click="pageResults(${page + 1}, true)">Next</button>
      </nav>` : ''}` : `<div class="empty">${I('search')}
      <h2>No spaces found</h2><p class="muted">Try another search or category.</p>
      <button class="cta" data-spotto-click="searchCategory('All')">Reset search</button>
    </div>`}`;
}

function spacesOnMap(matches) {
  return matches.filter(listing => Object.hasOwn(demoCoordinates, listing.id));
}

function mapResults(matches) {
  const listings = spacesOnMap(matches);
  const index = Math.max(0, listings.findIndex(listing => listing.id === state.mapSelection));
  const selected = listings[index];
  const markers = listings.slice(Math.max(0, index - 2), Math.max(0, index - 2) + 6);
  const missing = matches.length - listings.length;
  return `${head(true)}
    <div class="pagehead row between map-heading">
      <div class="grow"><h1>Explore the map</h1><p class="small muted">Dhaka area · Sample listings</p>
        <button class="action-button result-location" data-spotto-click="locationSheet()">${I('pin')} ${esc(state.location)} ${I('down')}</button>
      </div>
      <button class="chip row view-toggle" data-spotto-click="setMapView(false)">${I('list')} List view</button>
    </div>
    ${searchbar(state.query)}
    ${categoryChips()}
    <section class="card map-panel" aria-label="Illustrative map of sample spaces">
      <div class="demo-map-background" aria-hidden="true">
        <span class="demo-map-water"></span><span class="demo-map-road"></span>
        <span class="demo-map-place" style="top:10%;left:70%">Tongi</span>
        <span class="demo-map-place" style="top:52%;left:34%">Uttara</span>
        <span class="demo-map-place" style="top:85%;left:70%">Airport Road</span>
      </div>
      ${markers.map((listing, pin) => {
        const x = [21, 50, 79][pin % 3];
        const y = pin < 3 ? 31 : 69;
        return `<button class="map-price ${listing === selected ? 'selected' : ''}" style="left:${x}%;top:${y}%"
          aria-label="Select ${esc(listing.name)}" aria-pressed="${listing === selected}" data-spotto-click="selectMapSpace(${listing.id})">${rateLabel(listing)}</button>`;
      }).join('')}
      <span class="demo-map-caption">Illustrative map</span>
    </section>
    <div class="map-preview">
      ${selected ? `<div class="row between map-preview-top">
        <span class="small bold" aria-live="polite">Space ${index + 1} of ${listings.length}</span>
        <div class="row">
          <button class="circle" aria-label="Previous space" data-spotto-click="selectMapSpace(${listings[index - 1]?.id})" ${index === 0 ? 'disabled' : ''}><span class="prev-icon">${I('right')}</span></button>
          <button class="circle" aria-label="Next space" data-spotto-click="selectMapSpace(${listings[index + 1]?.id})" ${index === listings.length - 1 ? 'disabled' : ''}>${I('right')}</button>
        </div>
      </div><div id="map-listing">${card(selected)}</div>`
      : '<div class="card pad"><h2>No spaces on this map</h2><p class="small muted">Try another category or search.</p></div>'}
    </div>
    ${missing ? `<p class="map-caption small muted">${missing} ${missing === 1 ? 'space has' : 'spaces have'} no map location. <button class="action-button" data-spotto-click="setMapView(false)">${I('list')} Open list view</button></p>` : ''}`;
}

function openMap() {
  state.hourlyOnly = false;
  state.category = 'All';
  state.query = '';
  state.map = true;
  state.mapSelection = null;
  go('results');
}

function setMapView(enabled) {
  state.map = enabled;
  render(true);
}

function selectMapSpace(id) {
  state.mapSelection = id;
  render();
}

const minuteMs = 60_000;
const hourMs = 60 * minuteMs;
const durationUnits = { minutes: 1, hours: 60, days: 1440, months: 43200 };
const maxBookingMinutes = 24 * durationUnits.months;
const dhakaTime = (timestamp = Date.now()) => new Date(timestamp + 6 * hourMs).toISOString().slice(0, 16);
const formatHour = hour => `${String(hour).padStart(2, '0')}:00`;
const bookingStart = (date, time) => Date.parse(`${date}T${time}:00+06:00`);
const timeOfDay = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function hourlyRate(listing) {
  if (listing.ratePerHour !== undefined) return listing.ratePerHour;
  // The original fixtures used hourly, half-hour or 30-day prices.
  const legacyHourly = listing.ratePerMinute !== undefined ? listing.ratePerMinute * 60
    : listing.rate / (listing.hourly ? 1 : listing.mode ? 0.5 : 720);
  return Math.max(1, Math.round(legacyHourly));
}

function validHourlyRate(rate) {
  return Number.isInteger(rate) && rate >= 1 && rate <= 1_000_000;
}

function rateLabel(listing) {
  return fmt(hourlyRate(listing));
}

function rateUnit(listing) {
  return listing.resourceId ? 'hour' : capacityUnit(listing.type, 1) + ' / hour';
}

function durationMinutes(value, unit, max = maxBookingMinutes) {
  const minutes = value * durationUnits[unit];
  return Number.isInteger(value) && Number.isSafeInteger(minutes) && minutes >= 1 && minutes <= max ? minutes : 0;
}

function durationFields(value, unit, max, prefix, update = '') {
  return `<div class="grid2">
    <div><label class="fieldlabel" for="${prefix}-duration">Duration</label>
      <input class="field" id="${prefix}-duration" name="duration" type="number" required min="1" max="${Math.floor(max / durationUnits[unit])}" value="${value}" ${update}></div>
    <div><label class="fieldlabel" for="${prefix}-unit">Duration unit</label>
      <select class="field" id="${prefix}-unit" name="durationUnit" ${update}>${Object.entries(durationUnits).map(([key, factor]) =>
        `<option value="${key}" ${key === unit ? 'selected' : ''} ${factor > max ? 'disabled' : ''}>${key[0].toUpperCase() + key.slice(1)}</option>`).join('')}</select></div>
  </div>${max >= durationUnits.months ? '<p class="small muted">One month equals 30 days for booking and billing.</p>' : ''}`;
}

function reservationMinutes(booking) {
  return booking.minutes ?? (booking.hours ? booking.hours * 60 : booking.months ? booking.months * 43200 : 30);
}

function reservationStart(booking) {
  return bookingStart(booking.start || booking.date, booking.time || booking.moveInTime || (booking.date ? demoSlotTimes[booking.slot] : '00:00'));
}

function bookingDuration(booking) {
  const minutes = reservationMinutes(booking);
  const unit = booking.durationUnit;
  return unit && unit !== 'minutes' ? `${minutes / durationUnits[unit]} ${unit} · ${minutes.toLocaleString()} min` : `${minutes.toLocaleString()} min`;
}

function reservationWindow(booking) {
  const start = reservationStart(booking);
  const end = dhakaTime(start + reservationMinutes(booking) * minuteMs);
  const local = dhakaTime(start);
  return `${ownerDateLabel(local.slice(0, 10))}, ${local.slice(11)}–${local.slice(0, 10) === end.slice(0, 10) ? '' : ownerDateLabel(end.slice(0, 10)) + ', '}${end.slice(11)}`;
}

function reservationSubtotal(booking) {
  if (booking.subtotal !== undefined) return booking.subtotal;
  return booking.rate * (booking.qty ?? 1) * (booking.hours || booking.months || 1);
}

function details(){const d=find(state.selected);if(d.resourceId)return timedListingDetails(d);let features=d.type==='Shop Space'?[['box',d.capacity,capacityUnit(d.type,d.capacity)],['calendar','Hourly','Rate basis']]:d.type==='Warehouse'?[['size',d.capacity.toLocaleString(),'sq ft'],['height','22 ft','Height'],['bolt','3 Phase','Power'],['shield','24/7','Security']]:[['size',d.capacity.toLocaleString(),capacityUnit(d.type,d.capacity)],['clock','24/7','Access'],['shield','CCTV','Security'],['truck','Easy','Access']];return `${head(true,`<div class="row"><button class="circle ${state.saved.includes(d.id)?'hearted':''}" data-spotto-click="save(${d.id})" aria-label="Save" aria-pressed="${state.saved.includes(d.id)}">${I('heart')}</button><button class="circle" data-spotto-click="shareSpace()" aria-label="Share">${I('share')}</button></div>`)}<div class="gallery"><img class="detail-photo" src="${esc(listingImage(d.img))}" alt="${esc(d.name)}">${d.img === 'shop' ? '<span class="gallery-art-note">AI-generated illustration</span>' : ''}<button class="gallery-count" data-spotto-click="gallery()">1 / ${d.type==='Warehouse'?2:1}</button></div><span class="tag">${d.type}</span><h1 class="detail-title">${esc(d.name)}</h1><div class="locline" style="font-size:13px">${I('pin')}${esc(d.loc)}<span data-distance-id="${d.id}">${distanceLabel(d)}</span></div><div class="features">${features.map(x=>`<div class="feature">${I(x[0])}<strong>${x[1]}</strong><span>${x[2]}</span></div>`).join('')}</div><h2>About this space</h2><p class="detailcopy">${esc(d.desc)}</p>${d.ownerDetail ? `<p class="detailcopy"><b>${ownerSpaceFields[d.type][0]}</b> · ${esc(d.ownerDetail)}</p>` : ""}${d.type==='Shop Space'?'':`<section class="section"><h2>Facilities</h2><div class="chips">${['24/7 Security','CCTV','Truck Access','Power Backup'].map(x=>`<span class="chip">${x}</span>`).join('')}</div></section>`}<section class="section"><h2>Hourly rate</h2>
  ${d.availableFrom ? `<p class="listing-time">${I('calendar')} ${esc(listingTimeLabel(d))} Dhaka time</p>` : ''}<h1 style="margin:9px 0">${rateLabel(d)} <span style="font-size:15px;letter-spacing:0">/ ${rateUnit(d)}</span></h1><p class="small muted">${d.hourly ? `${formatHour(d.hourly.opens)}–${formatHour(d.hourly.closes)} Dhaka time · ${esc(d.hourly.vehicle)}` : 'Choose your required capacity and duration at checkout.'}</p></section><div class="bottom-action"><div><strong style="font-size:21px">${rateLabel(d)}</strong><div class="tiny muted">/ ${rateUnit(d)}</div></div><button class="cta" data-spotto-click="beginBooking()">Book This Space ${I('right')}</button></div>`}
function availableCapacity(listing, start, minutes, excludeRef) {
  if (!Number.isFinite(start) || !minutes) return 0;
  const end = start + minutes * minuteMs;
  if (listing.hourly) {
    const date = dhakaTime(start).slice(0, 10);
    const midnight = bookingStart(date, '00:00');
    if (start < midnight + listing.hourly.opens * hourMs || end > midnight + listing.hourly.closes * hourMs) return 0;
  }
  const changes = [];
  for (const booking of state.bookings) {
    if (booking.id !== listing.id || (excludeRef && booking.ref === excludeRef) || booking.status !== CONFIRMED) continue;
    const from = reservationStart(booking);
    const to = from + reservationMinutes(booking) * minuteMs;
    if (from < end && to > start) {
      changes.push([Math.max(start, from), booking.qty], [Math.min(end, to), -booking.qty]);
    }
  }
  changes.sort(([a, deltaA], [b, deltaB]) => a - b || deltaA - deltaB);
  let used = 0;
  let peak = 0;
  for (const [, delta] of changes) {
    used += delta;
    peak = Math.max(used, peak);
  }
  return Math.max(0, listing.capacity - (listing.hourly?.reserve || 0) - peak);
}

function bookingFields(listing) {
  const max = maxBookingMinutesFor(listing);
  const earliest = listing.availableFrom > ownerDay() ? listing.availableFrom : ownerDay();
  const capacity = listing.capacity - (listing.hourly?.reserve || 0);
  return `<div id="booking-fields">
    <label class="fieldlabel" for="booking-start">Start date (Dhaka)</label>
    <input class="field" id="booking-start" type="date" required min="${earliest}" value="${esc(state.start)}" data-spotto-change="updateBookingQuote()">
    <label class="fieldlabel" for="booking-time">Start time (Dhaka)</label>
    <input class="field" id="booking-time" type="time" required value="${esc(state.time)}" data-spotto-change="updateBookingQuote()">
    ${listing.hourly ? `<p class="small muted">Open ${formatHour(listing.hourly.opens)}–${formatHour(listing.hourly.closes)} Dhaka time.</p>
      <div class="journey-links"><button class="action-button" data-spotto-click="suggestHourlySlot()">${I('calendar')} Find next available start</button></div>` : ''}
    ${durationFields(state.duration, state.durationUnit, max, 'booking', 'data-spotto-input="updateBookingQuote()"')}
    <label class="fieldlabel" for="booking-qty">Capacity (${capacityUnit(listing.type, 2)})</label>
    <input class="field" id="booking-qty" type="number" min="1" max="${capacity}" required value="${state.qty}" data-spotto-input="updateBookingQuote()">
    <label class="fieldlabel" for="booking-plate">Vehicle registration</label>
    <input class="field" id="booking-plate" required maxlength="32" value="${esc(state.plate)}" placeholder="e.g. DHAKA METRO 12-3456">
  </div>`;
}

function updateBookingQuote() {
  state.start = document.getElementById('booking-start').value;
  state.time = document.getElementById('booking-time').value;
  state.duration = document.getElementById('booking-duration').valueAsNumber;
  state.durationUnit = document.getElementById('booking-unit').value;
  document.getElementById('booking-duration').max = Math.floor(maxBookingMinutesFor(find(state.selected)) / durationUnits[state.durationUnit]);
  state.qty = document.getElementById('booking-qty').valueAsNumber;
  state.plate = document.getElementById('booking-plate').value;
  const listing = find(state.selected);
  document.getElementById('booking-price').innerHTML = bookingPrice(listing);
  document.getElementById('booking-pay').textContent = payLabel(listing);
}

function maxBookingMinutesFor(listing) {
  return listing.hourly ? (listing.hourly.closes - listing.hourly.opens) * 60 : maxBookingMinutes;
}

function suggestHourlySlot() {
  updateBookingQuote();
  const listing = find(state.selected);
  const minutes = durationMinutes(state.duration, state.durationUnit, maxBookingMinutesFor(listing));
  if (!minutes || !Number.isInteger(state.qty) || state.qty < 1) return showToast('Enter a valid duration and capacity first');
  const first = Math.max(Date.now(), bookingStart(state.start, '00:00') || 0);
  for (let day = 0; day < 7; day++) {
    const date = dhakaTime(first + day * 24 * hourMs).slice(0, 10);
    const midnight = bookingStart(date, '00:00');
    const from = Math.max(listing.hourly.opens * 60, Math.ceil((first - midnight) / minuteMs));
    const to = listing.hourly.closes * 60 - minutes;
    for (let minute = from; minute <= to; minute++) {
      if (availableCapacity(listing, midnight + minute * minuteMs, minutes) < state.qty) continue;
      state.start = date;
      state.time = timeOfDay(minute);
      render();
      return showToast(`Next available: ${date} at ${state.time}`);
    }
  }
  showToast('No slot found in the next seven days for this request');
}

function checkout() {
  const listing = find(state.selected);
  return `${head(true)}
    <div class="pagehead">
      <h1>Confirm Your Booking</h1>
      <p class="muted">Review your space, duration and payment.</p>
    </div>
    <div class="card pad row">
      ${pic(listing.img, 'summary-img')}
      <div class="grow">
        <span class="tag">${listing.type}</span>
        <h3 class="booking-meta">${esc(listing.name)}</h3>
        <div class="locline">${I('pin')}${esc(listing.loc)}</div>
      </div>
    </div>
    <section class="section">
      <h2>Booking Details</h2>
      <div class="card pad" style="margin-top:10px">
        ${bookingFields(listing)}
      </div>
    </section>
    <section class="section">
      <h2>Price Details</h2>
      <div id="booking-price" aria-live="polite">${bookingPrice(listing)}</div>
    </section>
    <section class="section">
      <h2 style="margin-bottom:10px">Payment Method</h2>
      <div class="card">
        ${[['bKash', 'payment-bkash'], ['Nagad', 'payment-nagad'], ['Card (Visa / Mastercard)', '']].map(([method, color]) => `<label class="radio">
          <input type="radio" name="pay" ${state.pay === method ? 'checked' : ''} data-spotto-change="choosePayment('${method}')">
          <span class="${color}">${I('card')} ${method}</span>
        </label>`).join('')}
      </div>
      <p class="subtle" style="margin-top:10px">Demo only. No real payment will be processed.</p>
    </section>
    <div class="bottom-action">
      <button class="cta" data-spotto-click="confirmBooking()">${I('shield')} <span id="booking-pay">${payLabel(listing)}</span></button>
    </div>`;
}

function capacityUnit(type, quantity) {
  const { unit } = categories[type];
  return unit === 'sq ft' || quantity === 1 ? unit : unit + 's';
}

function quoteSubtotal(rate, qty, minutes) {
  return roundMoney(rate * qty * minutes / 60);
}

function priceRows(listing, qty, minutes) {
  const subtotal = quoteSubtotal(hourlyRate(listing), qty, minutes);
  const total = bookingTotal(subtotal);
  return `<div class="amountrow"><span>${rateLabel(listing)}/hr × ${qty.toLocaleString()} × ${minutes.toLocaleString()} min ÷ 60</span><b>${fmt(subtotal)}</b></div>
    <div class="amountrow"><span>Service fee (2%)</span><b>${fmt(roundMoney(total - subtotal))}</b></div>
    <div class="amountrow total"><span>Total payable</span><span>${fmt(total)}</span></div>`;
}

function payLabel(listing) {
  const minutes = durationMinutes(state.duration, state.durationUnit, maxBookingMinutesFor(listing));
  if (!minutes || !Number.isInteger(state.qty) || state.qty < 1) return 'Confirm booking';
  return `Pay ${fmt(bookingTotal(quoteSubtotal(hourlyRate(listing), state.qty, minutes)))} (demo)`;
}

function bookingPrice(listing) {
  const minutes = durationMinutes(state.duration, state.durationUnit, maxBookingMinutesFor(listing));
  if (!minutes || !Number.isInteger(state.qty) || state.qty < 1) return '<p class="muted">Enter a valid duration and capacity to see the total.</p>';
  const starts = bookingStart(state.start, state.time);
  const end = Number.isFinite(starts) ? `<p class="small muted">Ends ${dhakaTime(starts + minutes * minuteMs).replace('T', ' · ')} Dhaka time</p>` : '';
  return end + priceRows(listing, state.qty, minutes);
}

function statusPill(status) {
  const style = status === CANCELLED ? 'cancelled' : status === COMPLETED ? 'completed' : '';
  const confirmed = [CONFIRMED, COMPLETED, 'Confirmed', 'Bookable', 'Published', 'Entry approved', 'Checked in', 'Entered'].includes(status);
  return `<span class="statuspill ${style}">${confirmed ? I('check') : ''}${esc(status)}</span>`;
}

function profileBookingTimes(includeStandard = true) {
  const timed = providerDemo.appointments;
  const standard = includeStandard ? state.bookings
    .filter(booking => (booking.moveInTime || booking.time || booking.hours) && booking.status !== CANCELLED) : [];
  if (!timed.length && !standard.length) return '';
  return `<section class="section profile-booking-times">
    <div class="section-title"><h2>Booking schedule</h2></div>
    ${timed.map(booking => {
      const resource = demoResource(booking.resourceId);
      return `<article class="card pad bookingcard">
        <h3>${esc(resource.name)}</h3>
        <p class="listing-time">${I('calendar')} ${reservationWindow(booking)} · ${bookingDuration(booking)} · Dhaka time</p>
        <div class="journey-links">${statusPill(gateStatus(booking))}<button class="action-button" data-spotto-click="showStickerPass('${booking.ref}')">${I('shield')} Show gate pass</button></div>
      </article>`;
    }).join('')}
    ${standard.map(booking => `<article class="card pad bookingcard">
      <h3>${esc(reservationListing(booking).name)}</h3>
      <p class="listing-time">${I('calendar')} ${reservationWindow(booking)} · ${bookingDuration(booking)} · Dhaka time</p>
      <div class="journey-links"><button class="action-button" data-spotto-click="bookingInfo('${booking.ref}')">Booking details</button></div>
    </article>`).join('')}
  </section>`;
}

function bookings() {
  const cards = state.bookings.map(booking => {
    const listing = find(booking.id);
    return `<article class="card bookingcard">
      <div class="row">
        ${pic(listing.img, 'photo')}
        <div class="grow">
          ${statusPill(gateStatus(booking))}
          <h3 class="booking-meta">${esc(listing.name)}</h3>
          <p class="small muted">${reservationWindow(booking)} · ${bookingDuration(booking)}</p>
          <b>${fmt(booking.total)}</b>
        </div>
      </div>
      <div class="listing-actions ${booking.status === CONFIRMED && !booking.checkedInAt ? 'grid2' : ''}">
        <button class="cta outline" data-spotto-click="${booking.plate ? 'showStickerPass' : 'bookingInfo'}('${booking.ref}')">${booking.plate ? 'Gate pass' : 'Details'}</button>
        ${booking.status === CONFIRMED && !booking.checkedInAt ? `<button class="cta" data-spotto-click="manageBooking('${booking.ref}')">Manage</button>` : ''}
      </div>
    </article>`;
  }).join('');
  return `${head(true)}
    <div class="pagehead"><h1>My Bookings</h1><p class="muted">Manage your space reservations.</p></div>
    ${profileBookingTimes(false)}
    ${cards || (providerDemo.appointments.length ? '' : `<div class="empty card">${I('calendar')}<h2>No bookings yet</h2>
      <p class="muted">Your confirmed reservations will appear here.</p>
      <button class="cta" data-spotto-click="searchCategory('All')">Find a space</button></div>`)}`;
}
function saved(){const a=all().filter(d=>state.saved.includes(d.id));return `${head()}<div class="pagehead"><h1>Saved Spaces</h1><p class="muted">Keep your favorite spaces in one place.</p></div>${a.length?`<div class="listing-grid">${a.map(card).join('')}</div>`:`<div class="empty card">${I('saved')}<h2>Save your favorites</h2><p class="muted">Tap the heart on any listing to save it here.</p><button class="cta" data-spotto-click="searchCategory('All')">Explore spaces</button></div>`}`}
function profile() {
  return `${head()}
    <div class="profiletop">${pic('avatar', 'avatar')}
      <div class="grow"><h2>${esc(state.profile.name)}</h2><p class="muted small" style="margin-top:5px">${esc(state.profile.email)}<br>${esc(state.profile.phone)}</p></div>
      <button class="circle" data-spotto-click="editProfile()" aria-label="Edit profile">${I('edit')}</button>
    </div>
    <div class="card">
      ${menu('calendar', 'My Bookings', '', "go('bookings')")}
      ${menu('saved', 'Saved Spaces', '', "go('saved')")}
      ${menu('card', 'My Payments', '', "go('payments')")}
    </div>
    <div class="spacer"></div>
    <div class="card">
      ${menu('user', 'Switch demo profile', '', "go('rolePicker')")}
      ${menu('map', 'Explore the demo', '', "go('demo')")}
      ${menu('settings', 'Account Settings', '', 'editProfile()')}
      ${menu('help', 'Help & FAQ', '', "go('help')")}
      ${menu('logout', 'Log Out', '', "showToast('Demo profile — no login required')")}
    </div>${profileBookingTimes()}`;
}
function hostBookings() {
  const fromThisBrowser = state.bookings
    .filter(booking => state.own.some(listing => listing.id === booking.id))
    .map(booking => ({ ...booking, renter: booking.renter || state.profile.name }));
  const demoFacilityIds = [10, 11];
  const appointments = state.bookings.filter(booking => demoFacilityIds.includes(booking.id));
  return [...providerDemo.appointments, ...fromThisBrowser, ...appointments, ...sampleIncoming];
}

function host() {
  const incoming = hostBookings();
  const confirmed = incoming.filter(booking => booking.status === CONFIRMED).length;
  const earned = incoming.filter(booking => booking.status === COMPLETED)
    .reduce((total, booking) => total + reservationSubtotal(booking), 0);
  const stats = [
    ['box', state.own.length + providerDemo.resources.length, 'Listed'],
    ['calendar', confirmed, 'Confirmed'],
    ['coins', fmt(earned), 'Completed earnings']
  ];
  return `${head(true)}
    <div class="hosthero">${pic('host')}
      <h1>Host Dashboard</h1>
      <p>List your spaces and track incoming reservations.</p>
      <button data-spotto-click="go('add')">Add a Space ${I('plus')}</button>
    </div>
    <div class="card" style="margin-top:14px">${menu('shield', 'Facility operations', 'Capacity, arrivals and gate check-in', "go('operations')")}</div>
    <div class="stats">${stats.map(([icon, value, label]) => `<div class="card stat">
      ${I(icon)}<strong>${value}</strong><small>${label}</small></div>`).join('')}</div>
    <section class="section">
      <div class="section-title"><h2>My Listings</h2></div>
      ${state.own.map(listing => `<article class="card bookingcard">
        <div class="row">
          ${pic(listing.img, 'photo')}
          <div class="grow">
            <h3>${esc(listing.name)}</h3>
            <p class="small muted booking-meta">${esc(listing.loc)} · ${listing.capacity.toLocaleString()} ${capacityUnit(listing.type, listing.capacity)}</p>
            <b>${rateLabel(listing)} / ${rateUnit(listing)}</b>
          </div>
        </div>
        <div class="grid2 listing-actions">
          <button class="cta outline" data-spotto-click="openDetail(${listing.id})">View listing</button>
          <button class="cta" data-spotto-click="editListing(${listing.id})">${I('edit')} Edit listing</button>
        </div>
      </article>`).join('')}
    </section>
    <section class="section">
      <div class="section-title"><h2>Incoming Bookings</h2></div>
      <div class="card">${incoming.map(booking => `
        <div class="activity-row">
          <button class="menu" data-spotto-click="hostBookingInfo('${booking.ref}')">${I('calendar')}
            <div class="grow">
              <h3>${esc(reservationListing(booking).name)}</h3>
              <p class="muted">${esc(booking.renter)} · ${esc(booking.start || booking.date)}</p>
              ${statusPill(gateStatus(booking))}
            </div>${I('right')}
          </button>
        </div>`).join('')}</div>
    </section>`;
}

function operations() {
  const options = new Map(demoFacilities.map((facility, index) => ['facility:' + index, facility]));
  for (const listing of all().filter(listing => listing.hourly)) options.set('listing:' + listing.id, listing.name);
  for (const booking of state.bookings) {
    if (booking.plate && booking.status !== CANCELLED) options.set(gateLocationKey(booking), gateLocation(booking));
  }
  if (!options.has(state.operationsGate)) state.operationsGate = options.keys().next().value;
  const appointments = [...state.bookings, ...providerDemo.appointments];
  const listingId = state.operationsGate.startsWith('listing:') ? Number(state.operationsGate.split(':')[1]) : null;
  const listing = listingId ? find(listingId) : null;
  return `${head(true)}
    <div class="pagehead"><h1>Facility Operations</h1><p class="muted">Choose a demo gate to verify arrivals and departures.</p></div>
    <div class="card pad"><label class="fieldlabel">Facility gate
      <select class="field" data-spotto-change="selectOperationsGate(this.value)">${[...options].map(([key, label]) =>
        `<option value="${key}" ${key === state.operationsGate ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select></label>
    </div>
    ${listing?.hourly ? `<p class="small muted section">Open ${formatHour(listing.hourly.opens)}–${formatHour(listing.hourly.closes)} Dhaka time · ${listing.hourly.reserve} held internally · ${listing.capacity - listing.hourly.reserve} bookable</p>` : ''}
    <section class="section"><div class="section-title"><h2>Reservations</h2></div>
      ${gateQueue(appointments, state.operationsGate)}
    </section>`;
}

function hostBookingInfo(ref) {
  const booking = hostBookings().find(item => item.ref === ref);
  reservationDetails(booking, booking.renter);
}
function add(){const d=state.editId?find(state.editId):null;return `${head(true)}<div class="pagehead"><h1>${d?'Edit your space':'List your space'}</h1><p class="muted">Turn unused capacity into an opportunity.</p></div><form data-spotto-submit="submitListing(event)"><label class="fieldlabel" for="listing-type">Space type</label><select class="field" id="listing-type" name="type" data-spotto-change="updateListingUnits(this.value)">${spaceTypes.map(c=>`<option ${(d?.type)===c?'selected':''}>${c}</option>`).join('')}</select><label class="fieldlabel" for="listing-name">Listing name</label><input class="field" id="listing-name" name="name" required value="${esc(d?.name||'')}" placeholder="e.g. Uttara Storage Hub"><label class="fieldlabel" for="listing-loc">Location</label><input class="field" id="listing-loc" name="loc" required value="${esc(d?.loc || (state.locationPoint ? '' : state.location))}"><div class="grid2"><div><label class="fieldlabel" for="listing-capacity">Capacity (${capacityUnit(d?.type || spaceTypes[0], 2)})</label><input class="field" id="listing-capacity" name="capacity" type="number" min="1" required value="${d?.capacity||''}"></div><div><label class="fieldlabel" for="listing-rate">Rate (৳ / ${capacityUnit(d?.type || spaceTypes[0], 1)} / hour)</label><input class="field" id="listing-rate" name="rate" type="number" min="1" max="1000000" step="1" required value="${d ? hourlyRate(d) : ''}"></div></div><label class="fieldlabel" for="listing-desc">Description</label><textarea class="field" id="listing-desc" name="desc" rows="4" required placeholder="Access, facilities and rules">${esc(d?.desc||'')}</textarea>${hourlyHostFields(d)}<div class="spacer"></div><button class="cta">${d?'Save changes':'Publish demo listing'} ${I('right')}</button></form>`}
function simple() {
  if (state.page === 'help') {
    return `${head(true)}<div class="pagehead"><h1>Help &amp; FAQ</h1></div>
      <div class="card pad"><p>Choose a space, review its details and confirm a simulated payment. To rent out your own space, open the Host Dashboard.</p></div>
      ${demoEntry()}`;
  }

  const payments = state.page === 'payments';
  const title = payments ? 'My Payments' : 'Notifications';
  const bookings = [...state.bookings, ...providerDemo.appointments];
  const activity = payments ? bookings.filter(booking => booking.status !== CANCELLED) : bookings;
  return `${head(true)}
    <div class="pagehead"><h1>${title}</h1>
      <p class="muted">${payments ? 'Simulated payments for your reservations.' : 'Updates on your demo reservations.'}</p></div>
    ${!payments && state.workspace === 'owner' ? vacancyAlertList() + '<div class="section-title section"><h2>Reservation updates</h2></div>' : ''}
    <div class="card">
      ${activity.map(booking => `<div class="activity-row">
        <button class="menu" data-spotto-click="bookingInfo('${booking.ref}')">${I(payments ? 'card' : 'bell')}
          <div class="grow">
            <h3>${esc(reservationListing(booking).name)}</h3>
            <p class="muted">${payments ? `${esc(booking.pay)} · ${fmt(booking.total)}` : `${esc(booking.ref)} · ${esc(booking.status)}`}</p>
          </div>${I('right')}
        </button>
      </div>`).join('') || '<p class="pad muted">No activity yet.</p>'}
    </div>`;
}
let publishView;
let revision = 0;

function render(scroll = false) {
  const pages = { home, demo, enterpriseDemo, roleDashboard, ownerSetup, ownerAvailability, ownerCameras, ownerVacancy, gateDisplay, operations, results, details, checkout, bookings, saved, profile, host, add, notifications: simple, payments: simple, help: simple };
  const picker = state.page === 'rolePicker';
  const owner = state.workspace === 'owner';
  const ownerScreen = owner && ['roleDashboard', 'ownerSetup', 'ownerAvailability'].includes(state.page);
  const gate = state.page === 'gateDisplay';
  const active = ['results', 'details', 'checkout'].includes(state.page)
    ? 'find' : ['demo', 'enterpriseDemo'].includes(state.page)
    ? 'home'
    : ['host', 'add', 'operations', 'rolePicker', 'roleDashboard', 'notifications', 'payments', 'help'].includes(state.page)
      ? 'profile' : state.page;
  const tabs = owner ? ownerTabs : [['home', 'Home', 'home'], ['find', 'Find', 'search'], ['bookings', 'Bookings', 'calendar'], ['saved', 'Saved', 'saved'], ['profile', 'Profile', 'user']];
  const current = owner
    ? (['operations', 'host', 'add', 'ownerCameras', 'ownerVacancy'].includes(state.page) ? 'manage' : providerDemo.ownerTab || 'home')
    : active;
  publishView({
    picker, owner, ownerScreen, gate, current, page: state.page, revision: ++revision,
    workspace: state.workspace,
    markup: picker ? '' : (pages[state.page] || home)(),
    tabs: tabs.map(([id, label, icon]) => ({ id, label, icon: I(icon) })),
    hideNav: picker || gate || ['details', 'checkout'].includes(state.page),
  });
  if (scroll) window.scrollTo(0, 0);
}
function openFind() {
  if (state.page !== 'results') searchCategory('All');
}

function go(page) {
  if (page === state.page || (['host', 'add', 'ownerCameras', 'ownerVacancy'].includes(page) && state.workspace !== 'owner')) return;
  if (page === 'add') state.editId = null;
  state.history.push(state.page);
  state.page = page;
  render(true);
}
function back() {
  state.page = state.history.pop() || 'rolePicker';
  render(true);
}function searchCategory(c){state.resultPage=1;state.hourlyOnly=false;state.category=c;state.query='';state.map=false;state.mapSelection=null;go('results');render(true)}function doSearch(e){state.resultPage=1;e.preventDefault();state.query=new FormData(e.target).get('q').trim();state.category='All';go('results');render(true)}function openDetail(id){state.selected=id;go('details')}
function save(id) {
  const index = state.saved.indexOf(id);
  if (index < 0) {
    state.saved.push(id);
    showToast('Saved to your favorites');
  } else {
    state.saved.splice(index, 1);
    showToast('Removed from saved spaces');
  }
  persist();
  render();
  if (state.page === 'results' && state.map) {
    document.querySelector('#map-listing .heart')?.focus({preventScroll:true});
  }
}
let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  publishView({ toast: message });
  toastTimer = setTimeout(() => publishView({ toast: '' }), 2400);
}
function sheet(title, body) {
  publishView({ modal: { title, body } });
}
function closeSheet() {
  publishView({ modal: null });
}
function closeBackdrop(event, backdrop) {
  if (event.target === backdrop) closeSheet();
}

const demoLocations = [
  { name: 'Uttara, Dhaka', point: [23.878, 90.392] },
  { name: 'Diabari, Dhaka', point: [23.875, 90.370] },
  { name: 'Tongi, Gazipur', point: [23.899, 90.409] }
];

function searchOrigin() {
  return state.locationPoint;
}

function searchLocationLabel() {
  return state.location;
}

function resultsLocationLabel() {
  return `in ${state.location}`;
}

function locationSheet() {
  sheet('Choose a search area', `
    <p class="muted small">Choose a sample area to preview nearby listings.</p>
    <div class="card section">${demoLocations.map((place, index) =>
      menu('pin', place.name, '', `chooseDemoLocation(${index})`)).join('')}</div>
    <details class="location-manual"><summary>Enter a city or neighborhood</summary>
      <form data-spotto-submit="changeLocation(event)">
        <label class="fieldlabel" for="location-name">City or neighborhood</label>
        <input class="field" required name="loc" id="location-name" value="${esc(state.location)}">
        <div class="spacer"></div><button class="cta outline">Set location by name</button>
      </form>
    </details>`);
}

function chooseDemoLocation(index) {
  const place = demoLocations[index];
  state.location = place.name;
  state.locationPoint = place.point;
  state.sort = 'Nearest';
  saveLocation();
}

function changeLocation(event) {
  event.preventDefault();
  const name = new FormData(event.target).get('loc').trim();
  if (!name) return;
  state.location = name;
  state.locationPoint = null;
  state.sort = 'Recommended';
  saveLocation();
}

function saveLocation() {
  state.resultPage = 1;
  state.mapSelection = null;
  persist();
  closeSheet();
  render();
  showToast('Search area updated');
}
function filters(){sheet('Filter spaces',`<form data-spotto-submit="applyFilters(event)"><label class="fieldlabel">Space type</label><select class="field" name="cat">${['All', ...spaceTypes].map(c=>`<option ${state.category===c?'selected':''}>${c}</option>`).join('')}</select><label class="fieldlabel">Start date</label><input class="field" type="date" name="start" value="${state.start}"><label class="fieldlabel">Sort by</label><select class="field" name="sort">${['Recommended','Nearest','Price: low to high'].map(x=>`<option ${state.sort===x?'selected':''}>${x}</option>`).join('')}</select><p class="subtle" style="margin-top:12px">Dates are for demo reservations; live availability is not connected.</p><div class="spacer"></div><button class="cta">Show spaces</button></form>`)}function applyFilters(e){state.resultPage=1;e.preventDefault();let f=new FormData(e.target);state.category=f.get('cat');state.start=f.get('start')||state.start;state.sort=f.get('sort');state.query='';closeSheet();go('results');render(true)}
function shareSpace() {
  const listing = find(state.selected);
  sheet('Share preview', `<div class="card pad"><h3>${esc(listing.name)}</h3><p>${esc(listing.loc)} · ${rateLabel(listing)} / ${esc(rateUnit(listing))}</p></div>`);
}
function gallery(){let d=find(state.selected);sheet('Space photos',`${pic(d.img,'detail-photo')}${d.type==='Warehouse'?`<div class="spacer"></div>${pic('warehouseHD','detail-photo')}`:''}`)}
function pageResults(page, focus) {
  state.resultPage = page;
  render();
  if (focus) {
    const target = document.getElementById('search-list');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }
}

function newBookingReference() {
  return 'SP-' + crypto.getRandomValues(new Uint32Array(2)).join('-');
}

function beginBooking() {
  const listing = find(state.selected);
  if (listing.archived) return showToast('This listing is paused');
  state.qty = listing.type === 'Warehouse' ? Math.min(5000, listing.capacity) : 1;
  state.start = [state.start, listing.availableFrom, ownerDay()].filter(Boolean).sort().at(-1);
  state.duration = listing.hourly ? 30 : 1;
  state.durationUnit = listing.hourly ? 'minutes' : 'days';
  state.time = listing.hourly ? '' : listing.accessTime || '09:00';
  state.plate = '';
  go('checkout');
}

function confirmBooking() {
  if (state.page !== 'checkout') return;
  const listing = find(state.selected);
  if (listing.archived) return showToast('This listing is paused');
  updateBookingQuote();
  const invalid = [...document.querySelectorAll('#booking-fields input')].find(input => !input.validity.valid);
  if (invalid) return invalid.reportValidity();
  const plate = state.plate.trim().toUpperCase();
  if (!normalizePlate(plate)) return showToast('Enter a valid vehicle registration');
  const starts = bookingStart(state.start, state.time);
  if (!Number.isFinite(starts) || starts < Date.now() || state.start < (listing.availableFrom || ownerDay()) ||
      (state.start === listing.availableFrom && state.time < listing.accessTime)) {
    return showToast('Choose a future start within the available dates and times');
  }
  const minutes = durationMinutes(state.duration, state.durationUnit, maxBookingMinutesFor(listing));
  if (!minutes || !Number.isInteger(state.qty) || state.qty < 1) return showToast('Enter a valid duration and capacity');
  if (availableCapacity(listing, starts, minutes) < state.qty) return showToast('This time or capacity is unavailable. Try another start or duration.');
  const ref = newBookingReference();
  const ratePerHour = hourlyRate(listing);
  const subtotal = quoteSubtotal(ratePerHour, state.qty, minutes);
  state.bookings.unshift({
    ref, id: listing.id, qty: state.qty, minutes, durationUnit: state.durationUnit,
    start: state.start, time: state.time, plate, ratePerHour, subtotal, total: bookingTotal(subtotal),
    pay: state.pay, status: CONFIRMED, renter: state.profile.name
  });
  persist();
  // Return from bookings to the listing with Back, bypassing the completed checkout.
  state.page = 'bookings';
  render(true);
  sheet('Booking confirmed!', `<div class="card pad">
    <h2>${esc(listing.name)}</h2>
    <div class="amountrow"><span>Reference</span><b>${ref}</b></div>
    <p class="muted small">No real payment was made.</p>
    <div class="spacer"></div><button class="cta" data-spotto-click="closeSheet()">View my bookings</button>
    <div class="journey-links"><button class="action-button" data-spotto-click="showStickerPass('${ref}')">${I('shield')} View gate pass</button></div>
  </div>`);
}
function bookingInfo(ref) {
  const booking = gateBooking(ref);
  if (booking) reservationDetails(booking);
}

function reservationDetails(booking, renter) {
  const listing = reservationListing(booking);
  const rows = [
    ['Reference', booking.ref], ['Start date', booking.start || booking.date],
    ['Duration', bookingDuration(booking)]
  ];
  if (booking.qty) rows.push(['Reserved capacity', `${booking.qty.toLocaleString()} ${capacityUnit(listing.type, booking.qty)}`]);
  if (booking.moveInTime) rows.push(['Move-in time (Dhaka)', booking.moveInTime]);
  if (booking.plate) rows.push(['Vehicle registration', booking.plate], ['Reserved window (Dhaka)', reservationWindow(booking)]);
  if (renter) rows.push(['Renter', renter]);
  else rows.push(['Payment method', booking.pay]);
  const amount = renter ? reservationSubtotal(booking) : booking.total;
  sheet(renter ? 'Incoming booking' : 'Booking details', `<div class="card pad">
    ${pic(listing.img, 'detail-photo')}
    <h2 style="margin-top:14px">${esc(listing.name)}</h2>
    ${rows.map(([label, value]) => `<div class="amountrow"><span>${label}</span><b>${esc(value)}</b></div>`).join('')}
    <div class="amountrow"><span>Status</span>${statusPill(gateStatus(booking))}</div>
    <div class="amountrow total"><span>${renter ? 'Booking value' : 'Booking total'}</span><span>${fmt(amount)}</span></div>
    ${gateEvents(booking)}
    ${!renter && booking.plate ? `<div class="journey-links"><button class="action-button" data-spotto-click="showStickerPass('${booking.ref}')">${I('shield')} View gate pass</button></div>` : ''}
  </div>`);
}
function manageBooking(ref) {
  const booking = gateBooking(ref);
  if (booking?.status !== CONFIRMED || booking.checkedInAt) return;
  const listing = booking.id ? find(booking.id) : null;
  const canExtend = listing && !listing.hourly && reservationMinutes(booking) < maxBookingMinutes;
  sheet('Manage reservation', `
    ${canExtend ? `<form data-limit="${maxBookingMinutes - reservationMinutes(booking)}" data-spotto-submit="extendBooking(event, '${ref}')">
      ${durationFields(Math.min(30, maxBookingMinutes - reservationMinutes(booking)), 'minutes',
        maxBookingMinutes - reservationMinutes(booking), 'extend', 'data-spotto-input="updateDurationLimit(this.form)"')}
      <div class="spacer"></div><button class="cta">Extend booking (demo)</button>
    </form>` : ''}
    <div class="spacer"></div><button class="cta outline" data-spotto-click="cancelBooking('${ref}')">Cancel booking</button>`);
}

function updateDurationLimit(form) {
  const limit = Number(form.dataset.limit);
  form.elements.duration.max = Math.floor(limit / durationUnits[form.elements.durationUnit.value]);
}

function extendBooking(event, ref) {
  event.preventDefault();
  const booking = gateBooking(ref);
  if (booking?.status !== CONFIRMED || booking.checkedInAt || !booking.id) return;
  const listing = find(booking.id);
  if (listing.hourly || listing.archived) return showToast('This booking cannot be extended');
  const form = new FormData(event.target);
  const previous = reservationMinutes(booking);
  const extra = durationMinutes(Number(form.get('duration')), form.get('durationUnit'), maxBookingMinutes - previous);
  const end = reservationStart(booking) + previous * minuteMs;
  if (!extra || end <= Date.now()) return showToast('Choose a valid extension for an active reservation');
  if (availableCapacity(listing, end, extra, ref) < booking.qty) return showToast('Capacity is unavailable for that extension');
  const rate = booking.ratePerHour ?? hourlyRate(listing);
  booking.subtotal = roundMoney(reservationSubtotal(booking) + quoteSubtotal(rate, booking.qty, extra));
  booking.ratePerHour = rate;
  booking.minutes = previous + extra;
  booking.durationUnit = 'minutes';
  booking.total = bookingTotal(booking.subtotal);
  persist();
  closeSheet();
  render();
  showToast('Demo booking extended');
}

function cancelBooking(ref) {
  const booking = gateBooking(ref);
  if (booking?.status !== CONFIRMED || booking.checkedInAt) return;
  booking.status = CANCELLED;
  delete booking.arrivalRequested;
  persist();
  closeSheet();
  render();
  showToast('Demo reservation cancelled');
}

function editProfile(){sheet('Edit profile',`<form data-spotto-submit="updateProfile(event)">${['name','email','phone'].map(k=>`<label class="fieldlabel">${k[0].toUpperCase()+k.slice(1)}</label><input class="field" name="${k}" value="${esc(state.profile[k])}" required>`).join('')}<div class="spacer"></div><button class="cta">Save profile</button></form>`)}function updateProfile(e){e.preventDefault();state.profile=Object.fromEntries(new FormData(e.target));persist();closeSheet();render();showToast('Profile updated')}
function editListing(id) {
  go('add');
  state.editId = id;
  render(true);
}

function hourlyHostFields(listing) {
  const supported = ['Parking', 'Loading Bay', 'Truck Yard'].includes(listing?.type || 'Parking');
  const schedule = listing?.hourly;
  return `<details id="listing-hourly" class="location-manual" ${supported ? '' : 'hidden'} ${schedule ? 'open' : ''}>
    <summary>Daily access window</summary>
    <label class="radio"><input type="checkbox" name="hourly" ${schedule ? 'checked' : ''}
      data-spotto-change="updateListingUnits(this.form.elements.type.value)">Limit reservations to these hours</label>
    <div class="grid2"><div>
      <label class="fieldlabel" for="listing-opens">Opens (Dhaka)</label>
      <select class="field" id="listing-opens" name="opens">${Array.from({length: 24}, (_, i) => `<option value="${i}" ${i === (schedule?.opens ?? 8) ? 'selected' : ''}>${formatHour(i)}</option>`).join('')}</select>
    </div><div>
      <label class="fieldlabel" for="listing-closes">Closes (Dhaka)</label>
      <select class="field" id="listing-closes" name="closes">${Array.from({length: 24}, (_, i) => `<option value="${i + 1}" ${i + 1 === (schedule?.closes ?? 20) ? 'selected' : ''}>${formatHour(i + 1)}</option>`).join('')}</select>
    </div></div>
    <label class="fieldlabel" for="listing-reserve">Capacity held for internal use</label>
    <input class="field" id="listing-reserve" name="reserve" type="number" min="0" step="1" value="${schedule?.reserve ?? 0}">
    <label class="radio"><input type="checkbox" name="authorized" ${schedule ? 'checked' : ''}>I’m authorized to offer this space.</label>
  </details>`;
}

function updateListingUnits(type) {
  document.querySelector('label[for="listing-capacity"]').textContent = `Capacity (${capacityUnit(type, 2)})`;
  const settings = document.getElementById('listing-hourly');
  settings.hidden = !['Parking', 'Loading Bay', 'Truck Yard'].includes(type);
  document.querySelector('label[for="listing-rate"]').textContent = `Rate (৳ / ${capacityUnit(type, 1)} / hour)`;
}

function submitListing(event) {
  event.preventDefault();
  if (state.workspace !== 'owner') return;
  const form = Object.fromEntries(new FormData(event.target));
  const id = state.editId || Date.now();
  const { image: img } = categories[form.type];
  const ratePerHour = Number(form.rate);
  if (!validHourlyRate(ratePerHour)) return showToast('Enter a whole-taka hourly rate from 1 to 1,000,000');
  const capacity = Number(form.capacity);
  const previous = find(id);
  let hourly;
  if (form.hourly && ['Parking', 'Loading Bay', 'Truck Yard'].includes(form.type)) {
    const opens = Number(form.opens);
    const closes = Number(form.closes);
    const reserve = Number(form.reserve);
    if (!form.authorized) return showToast('Confirm you are authorized to offer this space');
    if (opens >= closes || !Number.isInteger(reserve) || reserve < 0 || reserve >= capacity) return showToast('Choose valid hours and leave some capacity available to book');
    hourly = { opens, closes, reserve, vehicle: form.type === 'Parking' ? 'Car or SUV' : 'Commercial truck' };
  }
  const scheduleChanged = JSON.stringify(previous?.hourly) !== JSON.stringify(hourly);
  if (previous && state.bookings.some(booking => booking.id === id && booking.status === CONFIRMED) &&
      (scheduleChanged || previous.capacity !== capacity || previous.type !== form.type)) {
    return showToast('Manage active bookings before changing type, capacity or hours');
  }
  const listing = {
    ...previous, id, type: form.type, name: form.name, loc: form.loc,
    ratePerHour, capacity, desc: form.desc, img, hourly, dist: 0
  };
  if (state.editId) state.own = state.own.map(item => item.id === id ? listing : item);
  else state.own.push(listing);
  state.editId = null;
  persist();
  if (state.history.at(-1) === 'host') back();
  else {
    state.page = 'host';
    render(true);
  }
  showToast('Listing saved locally');
}
function selectOperationsGate(value) {
  state.operationsGate = value;
  render();
}

function choosePayment(method) {
  state.pay = method;
}

function sortResults(sort) {
  state.sort = sort;
  pageResults(1);
}

function filterResultsCategory(category) {
  state.category = category;
  pageResults(1);
}

function showAllResultHours() {
  state.hourlyOnly = false;
  pageResults(1);
}

export const actions = {
  addAvailabilityRange, addCustomAvailability, applyFilters, availabilityDay, back, beginBooking,
  bookDemoResource, bookingInfo, cancelBooking, changeLocation, chooseDemoLocation, chooseOwnerCategory,
  choosePayment, chooseVacancyTimes, clearAvailabilityDraft, closeBackdrop, closeSheet, confirmBooking, dismissVacancy, doSearch,
  editDemoRate, editListing, editProfile, enterDemoRole, extendBooking, filterResultsCategory, filters,
  findHourlyParking, gallery, go, hostBookingInfo, linkDemoGate, linkGateSheet, linkSampleCamera, locationSheet, manageBooking,
  openAvailability, openAvailabilityBoundary, openDetail, openFind, openGateDisplay,
  openMap, openOwnerSetup, openRenterSlots, openVacancyAlert, openWorkspace, pageResults, previewOwnerPhoto, recordGate,
  requestGateAction, retryEnterpriseScan, reviewEnterprisePlate, reviewGate, sampleGateCode, save, saveAvailability, saveDemoRate, saveOwnerListing,
  saveOwnerName, searchCategory, selectAvailabilityBoundary, selectMapSpace, selectOperationsGate,
  setAvailabilityMode, setAvailabilityPeriod, setEnterpriseStep, setMapView, setOwnerTab, shareSpace,
  showAllResultHours, showStickerPass, showToast, showUnclearPlate, simulateVacancy, sortResults,
  startEnterpriseDemo, submitListing, suggestHourlySlot, toggleAvailabilitySlot, toggleDemoArchive,
  toggleMonthlyListing, updateBookingQuote, updateDurationLimit, updateListingUnits, updateProfile,
  updateSlotQuote,
};

export { I as icon, logo, demoFacilities };

export function startSpotto(update) {
  publishView = update;
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const pickerField = providerDemo.availability?.range.field;
    if (pickerField && document.getElementById('availability-boundary-picker') &&
        !document.getElementById('modal').childElementCount) {
      openAvailabilityBoundary(pickerField);
    } else closeSheet();
  });
  render();
}
