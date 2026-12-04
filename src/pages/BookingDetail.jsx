import { motion } from 'motion/react';
import { useState } from 'react';
import { FACILITIES, HOSTS } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { downloadIcs } from '../lib/ics.js';
import { navigate } from '../lib/router.js';
import { pinLabel } from '../lib/space.js';
import { actions, bookingByRef, slotStates, spaceById, useApp, useNow } from '../lib/store.js';
import { clockTime, dayKey, durationLabel, nowMinutes, rangeLabel, relativeTime, SLOT, stampTime } from '../lib/time.js';
import { CityMap } from '../map/CityMap.jsx';
import { Status } from '../ui/bits.jsx';
import { GatePass } from '../ui/GatePass.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Confirm, toast } from '../ui/overlay.jsx';
import NotFound from './NotFound.jsx';
import { isLiveNow } from './Trips.jsx';
import './booking.css';

function extendOptions(st, b, sp) {
  if (b.kind !== 'hourly') return [];
  const states = slotStates(st, sp, b.date, b.ref);
  const end = b.to / SLOT;
  let free = 0;
  while (end + free < 48 && states[end + free] === 'open' && free < 4) free += 1;
  return [1, 2, 4].filter((n) => n <= free).map((n) => n * SLOT);
}

function openReceipt(b, sp) {
  const w = window.open('', '_blank', 'width=520,height=720');
  if (!w) return toast('Allow pop-ups to view the receipt', { tone: 'stop', icon: 'alert' });
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const row = (k, v) => `<tr><td>${esc(k)}</td><td style="text-align:right">${esc(v)}</td></tr>`;
  w.document.write(`<!doctype html><title>Receipt ${b.ref}</title><style>body{font:14px/1.5 ui-monospace,monospace;padding:32px;color:#15140f;background:#f6f4ee}h1{font:800 28px system-ui;margin:0 0 4px;letter-spacing:-.02em}table{width:100%;border-collapse:collapse;margin-top:18px}td{padding:8px 0;border-bottom:1px dashed #bbb}tfoot td{font-weight:700;border-top:2px solid #15140f;border-bottom:0}small{color:#6f6b5d}button{margin-top:24px;padding:10px 16px;font:inherit;background:#15140f;color:#ffd21a;border:0;cursor:pointer}@media print{button{display:none}}</style>
  <h1>Spotto receipt</h1><small>Sample receipt · not a tax invoice</small>
  <table>${row('Reference', b.ref)}${row('Space', sp.name)}${row('Issued', new Date(b.createdAt).toLocaleString('en-GB'))}${row('Vehicle', b.plate)}${row('Paid with', b.pay)}${row('Subtotal', taka(b.subtotal))}${row('Service fee (2%)', taka(b.fee))}<tfoot>${row('Total', taka(b.total))}</tfoot></table>
  <button onclick="print()">Print</button>`);
  w.document.close();
}

export default function BookingDetail({ params }) {
  const st = useApp();
  useNow(20000);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const b = bookingByRef(st, params.ref);
  if (!b) return <NotFound />;
  const sp = spaceById(st, b.spaceId);
  const facility = sp.gate ? FACILITIES[sp.gate] : null;
  const host = HOSTS[sp.host];
  const today = b.kind === 'hourly' && b.date === dayKey();
  const live = isLiveNow(b);
  const startsIn = today ? b.from - nowMinutes() : null;
  const extend = b.status !== 'completed' && b.status !== 'cancelled' ? extendOptions(st, b, sp) : [];
  const cancellable = b.status === 'confirmed' && !(today && nowMinutes() >= b.from);
  const events = st.gateEvents.filter((e) => e.ref === b.ref).sort((x, y) => x.at - y.at);

  const steps = [
    { key: 'booked', label: 'Booked', at: b.createdAt, done: true },
    ...(facility ? [
      { key: 'arriving', label: 'Check-in requested', at: b.arrivingAt ?? events.find((e) => e.kind === 'arrival')?.at, done: ['arriving', 'on-site', 'completed'].includes(b.status) },
      { key: 'on-site', label: 'Plate verified · on site', at: b.checkInAt, done: ['on-site', 'completed'].includes(b.status) },
      { key: 'completed', label: 'Departed', at: b.checkOutAt, done: b.status === 'completed' },
    ] : [{ key: 'completed', label: 'Completed', at: b.checkOutAt, done: b.status === 'completed' }]),
  ];
  if (b.status === 'cancelled') steps.push({ key: 'cancelled', label: 'Cancelled', at: b.cancelledAt, done: true, stop: true });
  const current = steps.findLastIndex((s) => s.done);

  return (
    <div className="page booking">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/trips">Bookings</a><Icon name="chevron" size={12} /><span aria-current="page" className="mono">{b.ref}</span>
      </nav>
      <header className="page-head">
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 10 }}><Status status={b.status} />{live && <span className="tag signal">Window open</span>}</div>
          <h1 className="h1">{sp.name}</h1>
        </div>
        <div className="row">
          <button className="btn ghost" onClick={() => { downloadIcs(b, sp); toast('Calendar file downloaded', { icon: 'calendar' }); }}><Icon name="calendar" />Calendar</button>
          <button className="btn ghost" onClick={() => openReceipt(b, sp)}><Icon name="ticket" />Receipt</button>
        </div>
      </header>

      <div className="booking-grid">
        <div className="booking-main">
          <GatePass booking={b} space={sp} />

          <section className="timeline" aria-label="Status">
            {steps.map((s, i) => (
              <div key={s.key} className={cx('tl-step', s.done && 'done', i === current && 'current', s.stop && 'stop')}>
                <span className="tl-dot">{s.done && <Icon name={s.stop ? 'close' : 'check'} size={12} stroke={3} />}</span>
                <span className="tl-label">{s.label}</span>
                <span className="tl-time mono">{s.at ? stampTime(s.at) : '—'}</span>
                {i < steps.length - 1 && <span className="tl-line"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: steps[i + 1].done ? 1 : 0 }} transition={{ duration: 0.6 }} /></span>}
              </div>
            ))}
          </section>

          {events.length > 0 && (
            <section className="gate-log">
              <h2 className="label">Gate log</h2>
              {events.slice().reverse().map((e) => (
                <div key={e.id} className="gate-log-row"><span className="mono small">{clockTime(e.at)}</span><span className={`tag ${e.kind === 'denied' ? 'stop' : e.kind === 'arrival' ? 'amber' : 'go'}`}>{e.kind}</span><span className="small muted grow">{e.note}</span><span className="tiny muted">{relativeTime(e.at)}</span></div>
              ))}
            </section>
          )}
        </div>

        <aside className="booking-side">
          {facility && b.status === 'confirmed' && b.kind === 'hourly' && (
            <div className={cx('action-card', live && 'hot')}>
              <p className="label">{live ? 'You can check in now' : startsIn != null && startsIn > 0 ? `Window opens in ${durationLabel(startsIn)}` : today ? 'Window has passed' : 'Not today'}</p>
              <h3 className="h3">Arriving at {facility.name}?</h3>
              <p className="small muted">Tell the gate you’re close. The guard sees your plate and booking in the queue.</p>
              <button className="btn signal block" disabled={!live} onClick={() => { actions.requestCheckIn(b.ref); toast('Gate notified. Have your plate visible.', { icon: 'shield' }); }}>
                <Icon name="truck" />Request check-in
              </button>
            </div>
          )}
          {b.status === 'arriving' && (
            <div className="action-card hot">
              <p className="label"><span className="dot live" /> Waiting at the gate</p>
              <h3 className="h3">The guard will scan your plate</h3>
              <p className="small muted">Pull up to {facility?.gate}. This updates by itself when you’re checked in, even if the gate runs in another tab.</p>
              <button className="btn block" onClick={() => window.open('#/gate', '_blank')}><Icon name="arrowUpRight" />Play the guard (new tab)</button>
            </div>
          )}
          {b.status === 'on-site' && (
            <div className="action-card go">
              <p className="label">On site</p>
              <h3 className="h3">Proceed to {b.bay ?? 'your space'}</h3>
              <p className="small muted">Window ends {rangeLabel(b.from, b.to).split('–')[1]}. The gate records departure when you leave.</p>
            </div>
          )}

          {extend.length > 0 && (
            <div className="action-card">
              <p className="label">Need longer?</p>
              <h3 className="h3">Extend your window</h3>
              <div className="row wrap" style={{ gap: 6 }}>
                {extend.map((m) => (
                  <button key={m} className="btn ghost sm" onClick={() => { actions.extendBooking(b.ref, m); toast(`Extended by ${durationLabel(m)} · now until ${rangeLabel(b.from, b.to + m).split('–')[1]}`, { icon: 'clock' }); }}>
                    +{durationLabel(m)} · {taka(Math.round(sp.rate * (m / 60) * 1.02))}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="action-card">
            <p className="label">Payment</p>
            <dl>
              <div className="kv"><dt>Subtotal</dt><dd className="mono">{taka(b.subtotal)}</dd></div>
              <div className="kv"><dt>Service fee</dt><dd className="mono">{taka(b.fee)}</dd></div>
              <div className="kv"><dt>Total · {b.pay}</dt><dd className="mono">{taka(b.total)}</dd></div>
            </dl>
          </div>

          <div className="action-card map-card">
            <CityMap mode="mini" spaces={[sp]} selectedId={sp.id} center={sp.at} width={520} pinLabel={pinLabel} trafficDensity={0.5} />
            <div className="map-card-foot">
              <div><strong>{sp.area}</strong><p className="small muted">Host · {host.name}, {host.org}</p></div>
              <button className="btn sm ghost" onClick={() => navigate(`/space/${sp.id}`)}>Listing</button>
            </div>
          </div>

          {cancellable && <button className="btn quiet block cancel-link" onClick={() => setConfirmCancel(true)}><Icon name="close" />Cancel booking</button>}
        </aside>
      </div>
      <Confirm open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel this booking?" confirmLabel="Cancel booking"
        body={`${b.ref} at ${sp.name}. You’re inside the free cancellation period, so ${taka(b.total)} returns to ${b.pay}.`}
        onConfirm={() => { actions.cancelBooking(b.ref); toast('Booking cancelled · refund started', { icon: 'refresh' }); }} />
    </div>
  );
}
