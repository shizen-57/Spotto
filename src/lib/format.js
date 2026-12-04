// Bangladesh uses lakh grouping (1,00,000), which en-IN reproduces.
const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const groupedFine = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export const taka = (n) => `৳${grouped.format(Math.round(n))}`;
export const takaFine = (n) => `৳${groupedFine.format(n)}`;
export const num = (n) => grouped.format(n);

export function compactTaka(n) {
  if (n >= 1e7) return `৳${(n / 1e7).toFixed(2)} cr`;
  if (n >= 1e5) return `৳${(n / 1e5).toFixed(1)} lakh`;
  if (n >= 1e3) return `৳${(n / 1e3).toFixed(1)}k`;
  return taka(n);
}

const BN = '০১২৩৪৫৬৭৮৯';
export const toBangla = (s) => String(s).replace(/\d/g, (d) => BN[d]);
export const fromBangla = (s) => String(s).replace(/[০-৯]/g, (d) => BN.indexOf(d));

export function normalizePlate(plate = '') {
  return fromBangla(String(plate).toUpperCase().normalize('NFC')).replace(/[^\p{L}\p{M}\p{N}]/gu, '');
}

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newRef(prefix = 'SP') {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${prefix}-${out}`;
}

export const plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;

export const cx = (...parts) => parts.filter(Boolean).join(' ');
