export const facility = 'Tongi Garments';
export const samplePlate = 'ঢাকা মেট্রো-ট ১১-২৩৪৫';
export const storageKey = 'spotto-factory-demo-v1';

export const windows = [
  { id: 'bay2-10', bay: 'Bay 2', start: '10:00', end: '11:00', arrival: '10:04', departure: '10:47' },
  { id: 'bay3-11', bay: 'Bay 3', start: '11:00', end: '12:00', arrival: '11:04', departure: '11:47' },
  { id: 'bay2-12', bay: 'Bay 2', start: '12:00', end: '13:00', arrival: '12:04', departure: '12:47' },
];

export const windowLabel = (slot) => slot.start + '–' + slot.end;

export function initialDemo() {
  return { published: [], ownerPublished: false, booking: null };
}

export function readDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.published)) return saved;
  } catch {
    // The prototype can still run in memory when storage is unavailable.
  }
  return initialDemo();
}

export function normalizePlate(plate) {
  return plate
    .normalize('NFC')
    .toUpperCase()
    .replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)))
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '');
}
