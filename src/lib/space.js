import { CATEGORIES, HOSTS, REQUEST_TYPES, VEHICLE_TYPES } from './data.js';
import { num } from './format.js';

// The renter's sample location: Sector 7, Uttara. Replaced by device location when shared.
export const HOME_POINT = [23.8728, 90.3994];

export function distanceKm(space, from = HOME_POINT) {
  const rad = Math.PI / 180;
  const [a, b] = [space.ll, from];
  const dLat = (b[0] - a[0]) * rad;
  const dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export const isRequestOnly = (space) => REQUEST_TYPES.has(space.type);
export const needsVehicle = (space) => VEHICLE_TYPES.has(space.type);

export function unitOf(space) {
  return CATEGORIES[space.type]?.unit ?? 'unit';
}

export function hostOf(space) {
  return HOSTS[space?.host] ?? HOSTS.h1;
}

export function priceParts(space) {
  const unit = unitOf(space);
  if (space.per === 'hour') return { amount: `৳${num(space.rate)}`, unit: unit === 'space' ? 'per hour' : `per ${unit} · hour` };
  if (isRequestOnly(space)) return { amount: `৳${num(space.rate)}`, unit: unit === 'sq ft' ? 'from, per sq ft · month' : `from, per ${unit} · month` };
  if (unit === 'sq ft') return { amount: `৳${num(space.rate)}`, unit: 'per sq ft · month' };
  if (space.type === 'Truck Yard') return { amount: `৳${num(space.rate)}`, unit: 'per month' };
  return { amount: `৳${num(space.rate)}`, unit: `per ${unit} · month` };
}

export function pinLabel(space) {
  const unit = unitOf(space);
  if (space.per === 'hour') return `৳${num(space.rate)}/h`;
  if (unit === 'sq ft') return `৳${space.rate}/ft²`;
  return `৳${space.rate >= 100000 ? (space.rate / 1000).toFixed(0) + 'k' : num(space.rate)}`;
}

export function capacityLabel(space) {
  const unit = unitOf(space);
  if (unit === 'sq ft') return `${num(space.capacity)} sq ft`;
  return `${num(space.capacity)} ${unit}${space.capacity === 1 ? '' : unit === 'sq ft' ? '' : 's'}`;
}

export function qtyBounds(space) {
  const unit = unitOf(space);
  if (unit === 'sq ft') return { min: Math.min(200, space.capacity), max: space.capacity, step: 100 };
  return { min: 1, max: space.capacity, step: 1 };
}
