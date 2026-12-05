import { HOLD_MINUTES } from './data.js';
import { addDays } from './time.js';
import { termDays } from './booking.js';

const stamp = (day, minutes) => {
  const d = day.replace(/-/g, '');
  if (minutes == null) return d;
  return `${d}T${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`;
};

/** iCalendar text values escape backslashes, commas and semicolons. */
const esc = (text) => text.replace(/[\\,;]/g, (c) => `\\${c}`);

/** Build a calendar file for a booking and hand it to the browser as a download. */
export function downloadIcs(b, space) {
  const timed = b.kind === 'hourly';
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Spotto//Prototype//EN', 'BEGIN:VEVENT',
    `UID:${b.ref}@spotto.demo`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    timed ? `DTSTART:${stamp(b.date, b.from)}` : `DTSTART;VALUE=DATE:${stamp(b.start)}`,
    timed ? `DTEND:${stamp(b.date, b.from + HOLD_MINUTES)}` : `DTEND;VALUE=DATE:${stamp(addDays(b.start, termDays(b.term ?? 'month', b.count ?? b.months ?? 1)))}`,
    `SUMMARY:${timed ? 'Arrive at' : 'Booked at'} ${space.name}`,
    `LOCATION:${esc(space.address || space.area)}`,
    `GEO:${space.ll[0]};${space.ll[1]}`,
    `DESCRIPTION:${esc(`Spotto booking ${b.ref} at ${space.name}. Map: https://www.google.com/maps/search/?api=1&query=${space.ll[0]},${space.ll[1]}.`)}${timed ? ` Check in before ${HOLD_MINUTES} minutes pass or the spot is released.` : ''}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `spotto-${b.ref}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
