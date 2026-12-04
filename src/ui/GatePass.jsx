import { FACILITIES } from '../lib/data.js';
import { normalizePlate, num } from '../lib/format.js';
import { capacityLabel, unitOf } from '../lib/space.js';
import { addDays, dayName, rangeLabel, shortDate } from '../lib/time.js';
import { Plate, QR, Tilt } from './bits.jsx';
import { Logo } from './Icon.jsx';

const STAMP = {
  confirmed: ['Valid', 'go'],
  arriving: ['En route', 'amber'],
  'on-site': ['On site', 'go'],
  completed: ['Used', 'done'],
  cancelled: ['Void', 'stop'],
};

export function bookingWindow(b) {
  if (b.kind === 'hourly') return { when: `${dayName(b.date)} · ${shortDate(b.date)}`, time: rangeLabel(b.from, b.to) };
  return { when: `From ${shortDate(b.start)}`, time: `${b.months} mo · until ${shortDate(addDays(b.start, b.months * 30))}` };
}

export function GatePass({ booking, space }) {
  const facility = space.gate ? FACILITIES[space.gate] : null;
  const w = bookingWindow(booking);
  const [stamp, tone] = STAMP[booking.status] ?? STAMP.confirmed;
  const unit = unitOf(space);
  return (
    <div className="pass-wrap">
      <Tilt className="pass" max={8}>
        <div className="pass-main">
          <div className="pass-top">
            <Logo size={20} />
            <span className="label" style={{ color: 'rgb(237 234 225 / .55)' }}>{facility ? 'Gate pass' : 'Booking pass'}</span>
          </div>
          <h2 className="pass-title"><small>{facility ? `${facility.name} · ${facility.gate}` : space.area}</small>{space.name}</h2>
          <div className="pass-grid">
            <div><span className="label">Date</span><strong>{w.when}</strong></div>
            <div><span className="label">{booking.kind === 'hourly' ? 'Window' : 'Term'}</span><strong className="mono">{w.time}</strong></div>
            <div><span className="label">{booking.bay ? 'Assigned' : 'Reserved'}</span><strong>{booking.bay ?? (unit === 'sq ft' ? `${num(booking.qty)} sq ft` : capacityLabel({ ...space, capacity: booking.qty }))}</strong></div>
            <div><span className="label">Vehicle</span><span className="pass-plate"><Plate plate={booking.plate} size="sm" /></span></div>
          </div>
          <div className="pass-barcode" aria-hidden="true" />
        </div>
        <div className="pass-stub">
          <QR value={`SPOTTO|${booking.ref}|${normalizePlate(booking.plate)}`} size={112} />
          <div className="center">
            <span className="label" style={{ color: 'var(--ink)', opacity: 0.6 }}>Reference</span>
            <div className="pass-ref">{booking.ref}</div>
          </div>
        </div>
        <span className={`pass-stamp ${tone}`}>{stamp}</span>
      </Tilt>
    </div>
  );
}
