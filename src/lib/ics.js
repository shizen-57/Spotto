import { FACILITIES } from './data.js';
import { addDays } from './time.js';

const stamp = (day, minutes) => {
  const d = day.replace(/-/g, '');
  if (minutes == null) return d;
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${d}T${h}${m}00`;
};

/** Build a calendar file for a booking and hand it to the browser as a download. */
export function downloadIcs(b, space) {
  const where = space.gate ? `${FACILITIES[space.gate].name}, ${FACILITIES[space.gate].gate}` : space.area;
  const timed = b.kind === 'hourly';
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Spotto//Prototype//EN', 'BEGIN:VEVENT',
    `UID:${b.ref}@spotto.demo`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    timed ? `DTSTART:${stamp(b.date, b.from)}` : `DTSTART;VALUE=DATE:${stamp(b.start)}`,
    timed ? `DTEND:${stamp(b.date, b.to)}` : `DTEND;VALUE=DATE:${stamp(addDays(b.start, 1))}`,
    `SUMMARY:${timed ? 'Spotto window' : 'Spotto move-in'} · ${space.name}`,
    `LOCATION:${where}`,
    `DESCRIPTION:Booking ${b.ref}. Vehicle ${b.plate}.${b.bay ? ` Assigned ${b.bay}.` : ''}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `spotto-${b.ref}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
