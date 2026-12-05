import { HOLD_MINUTES, LONG_HOLD_HOURS } from '../lib/data.js';
import { termDays, termUnitLabel } from '../lib/booking.js';
import { normalizePlate, num, taka } from '../lib/format.js';
import { unitOf } from '../lib/space.js';
import { addDays, clockTime, dayName, hhmm, shortDate } from '../lib/time.js';
import { Plate, QR } from './bits.jsx';
import { Logo } from './Icon.jsx';

const STAMP = {
  held: ['Held', 'amber'],
  active: ['In use', 'go'],
  confirmed: ['Valid', 'go'],
  completed: ['Completed', 'done'],
  cancelled: ['Void', 'stop'],
  expired: ['Expired', 'stop'],
  accepted: ['Quote accepted', 'amber'],
};

function rows(b, space) {
  if (b.kind === 'hourly') {
    const date = ['Date', `${dayName(b.date)} · ${shortDate(b.date)}`];
    const billing = ['Billing', `৳${num(space.rate)}/h, paid on exit`];
    if (b.status === 'active') return [date, ['Checked in', clockTime(b.checkInAt)], billing];
    if (b.status === 'completed') return [date, ['Used', `${clockTime(b.checkInAt)}–${clockTime(b.endedAt)}`], ['Total paid', `৳${num(b.total)}`]];
    return [date, ['Arrive', hhmm(b.from)], ['Held until', hhmm(b.from + HOLD_MINUTES)], billing];
  }
  const unit = unitOf(space);
  const count = b.count ?? b.months ?? 1;
  const what = b.size ?? (unit === 'sq ft' ? `${num(b.qty)} sq ft` : `${b.qty} ${unit}${b.qty > 1 ? 's' : ''}`);
  const arrive = b.arrivalFrom != null ? hhmm(b.arrivalFrom) : null;
  const rowsOut = [
    ['From', `${shortDate(b.start)}${arrive ? ` · ${arrive}` : ''}`],
    ['Until', shortDate(addDays(b.start, termDays(b.term ?? 'month', count)))],
    ['Reserved', what],
    ['Term', termUnitLabel(b.term ?? 'month', count)],
  ];
  if (arrive && ['held', 'confirmed', 'active'].includes(b.status)) rowsOut.push(['Arrival window', `${LONG_HOLD_HOURS} h from ${arrive}`]);
  if (b.advance) rowsOut.push(['First 20% paid', taka(b.advance)]);
  if (b.status === 'completed') rowsOut.push([b.finalPaid ? 'Final bill paid' : 'Final bill due', taka(b.finalPaid ? (b.balanceDue ?? 0) : (b.finalDue ?? b.balanceDue ?? 0))]);
  return rowsOut;
}

/** The pass a renter shows at the entrance. The QR encodes the reference for the host to look up. */
export function GatePass({ booking: b, space }) {
  const [stamp, tone] = STAMP[b.status] ?? STAMP.confirmed;
  const instruction = b.status === 'active'
    ? (b.kind === 'hourly' ? 'Show this when you exit' : 'Show this to check out')
    : b.status === 'completed'
      ? (b.finalPaid || b.kind === 'hourly' ? 'Booking complete' : 'Pay the final bill in Bookings')
      : b.kind === 'hourly' ? 'Show this when you arrive' : 'Show this to check in';
  return (
    <div className="pass">
      <div className="pass-main">
        <div className="pass-top">
          <Logo size={20} />
          <span className={`pass-stamp ${tone}`}>{stamp}</span>
        </div>
        <div>
          <p className="pass-area">{space.area}</p>
          <h2 className="pass-title">{space.name}</h2>
        </div>
        <dl className="pass-grid">
          {rows(b, space).map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {b.plate && <div className="pass-vehicle"><span className="label">Vehicle</span><Plate plate={b.plate} size="sm" /></div>}
      </div>
      <div className="pass-stub">
        <QR value={`SPOTTO|${b.ref}${b.plate ? `|${normalizePlate(b.plate)}` : ''}`} size={116} />
        <div className="center"><span className="label">Reference</span><div className="pass-ref mono">{b.ref}</div></div>
        <p className="tiny center">{instruction}</p>
      </div>
    </div>
  );
}


