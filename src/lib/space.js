import { CATEGORIES } from './data.js';
import { num } from './format.js';

// The renter's sample location: Sector 7, Uttara.
export const HOME_POINT = [790, 600];
const KM_PER_UNIT = 2 / 160;

export function distanceKm(space, from = HOME_POINT) {
  return Math.hypot(space.at[0] - from[0], space.at[1] - from[1]) * KM_PER_UNIT + 0.3;
}

export function unitOf(space) {
  return CATEGORIES[space.type]?.unit ?? 'unit';
}

export function priceParts(space) {
  const unit = unitOf(space);
  if (space.per === 'hour') return { amount: `৳${num(space.rate)}`, unit: unit === 'space' ? 'per hour' : `per ${unit} · hour` };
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
