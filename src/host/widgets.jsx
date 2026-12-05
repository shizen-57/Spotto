import { motion } from 'motion/react';
import { useState } from 'react';
import { compactTaka, cx, taka } from '../lib/format.js';
import { amountText, whenText } from '../lib/booking.js';
import { HOLD_MINUTES } from '../lib/data.js';
import { actions, useNow } from '../lib/store.js';
import { hhmm, nowMinutes } from '../lib/time.js';
import { Plate, Status } from '../ui/bits.jsx';
import { toast } from '../ui/overlay.jsx';
import { Icon } from '../ui/Icon.jsx';
import { BookingVehicle, MeterCard } from './anpr.jsx';

/* ---------- earnings chart ---------- */

export function EarningsChart({ series, labels }) {
  const [hover, setHover] = useState(series.length - 1);
  const W = 640;
  const H = 220;
  const pad = { l: 8, r: 8, t: 20, b: 26 };
  const max = Math.max(...series) * 1.15;
  const x = (i) => pad.l + (i / (series.length - 1)) * (W - pad.l - pad.r);
  const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = series.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const area = `${line}L${x(series.length - 1)} ${H - pad.b}L${x(0)} ${H - pad.b}Z`;
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(series.length - 1, Math.round(f * (series.length - 1)))));
  };
  const prev = series[hover - 1];
  const delta = prev ? ((series[hover] - prev) / prev) * 100 : null;
  return (
    <div className="earn">
      <div className="earn-readout">
        <span className="label">{labels[hover]}</span>
        <strong className="display">{taka(series[hover])}</strong>
        {delta != null && <span className={cx('delta', delta >= 0 ? 'up' : 'down')}>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}% vs prior week</span>}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="earn-svg" onPointerMove={onMove} onPointerLeave={() => setHover(series.length - 1)} role="img"
        aria-label={`Weekly revenue over ${series.length} weeks, latest ${taka(series.at(-1))}`}>
        <defs>
          <pattern id="earn-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="var(--ink)" strokeWidth="1" opacity=".18" /></pattern>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={pad.l} x2={W - pad.r} y1={y(max * f / 1.15)} y2={y(max * f / 1.15)} className="earn-grid" />
            <text x={W - pad.r} y={y(max * f / 1.15) - 4} textAnchor="end" className="earn-axis">{compactTaka((max * f) / 1.15)}</text>
          </g>
        ))}
        <motion.path d={area} fill="url(#earn-hatch)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} />
        <motion.path d={line} className="earn-line" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
        {series.map((v, i) => (
          <g key={i}>
            <text x={x(i)} y={H - 8} textAnchor="middle" className={cx('earn-axis', i === hover && 'on')}>{labels[i].replace('Week of ', '').split(' ')[0]}</text>
          </g>
        ))}
        <line x1={x(hover)} x2={x(hover)} y1={pad.t - 6} y2={H - pad.b} className="earn-cursor" />
        <circle cx={x(hover)} cy={y(series[hover])} r="6" className="earn-dot" />
      </svg>
    </div>
  );
}

/* ---------- today board ---------- */

/**
 * One lane per arrival today. Held spots show their 30-minute hold window; active sessions
 * grow with the clock because their end isn't known yet.
 */
export function TodayBoard({ space, bookings, onPick, from = 6, to = 22 }) {
  useNow(20000);
  const span = (to - from) * 60;
  const pct = (m) => Math.max(0, Math.min(100, ((m - from * 60) / span) * 100));
  const now = nowMinutes();
  const mins = (ts) => { const d = new Date(ts); return d.getHours() * 60 + d.getMinutes(); };
  const rows = [...bookings].sort((a, b) => a.from - b.from);
  return (
    <div className="board">
      <div className="board-axis">
        <span />
        <div>{Array.from({ length: to - from + 1 }, (_, i) => <span key={i} style={{ left: `${(i / (to - from)) * 100}%` }}>{String(from + i).padStart(2, '0')}</span>)}</div>
      </div>
      {rows.length === 0 && <p className="board-empty small muted">No arrivals booked today.</p>}
      {rows.map((b) => {
        const start = b.checkInAt ? mins(b.checkInAt) : b.from;
        const end = b.status === 'completed' ? mins(b.endedAt) : b.status === 'active' ? now : b.from + HOLD_MINUTES;
        return (
          <div className="board-row" key={b.ref}>
            <div className="board-label"><strong className="truncate">{b.renter === 'you' ? 'Rahman Apparel' : b.renter}</strong><span className="tiny muted">{b.ref}</span></div>
            <div className="board-track">
              {Array.from({ length: to - from }, (_, i) => <span key={i} className="board-tick" style={{ left: `${(i / (to - from)) * 100}%` }} />)}
              <button className={cx('board-block', `bb-${b.status}`)} style={{ left: `${pct(start)}%`, width: `${Math.max(1.5, pct(end) - pct(start))}%` }} onClick={() => onPick?.(b)}
                title={`${b.ref} · ${b.status}`}>
                <span className="truncate">{b.status === 'held' ? `Arrives ${hhmm(b.from)}` : b.status === 'active' ? `In since ${hhmm(start)}` : b.status === 'completed' ? `${hhmm(start)}–${hhmm(end)}` : b.status}</span>
              </button>
              {now >= from * 60 && now <= to * 60 && <span className="board-now" style={{ left: `${pct(now)}%` }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BookingSummary({ b, space, renter }) {
  return (
    <div className="stack">
      <div className="row between"><span className="mono" style={{ fontWeight: 700 }}>{b.ref}</span><Status status={b.status} /></div>
      <dl style={{ margin: 0 }}>
        <div className="kv"><dt>Renter</dt><dd>{renter}</dd></div>
        <div className="kv"><dt>Space</dt><dd>{space.name}</dd></div>
        <div className="kv"><dt>When</dt><dd>{whenText(b)}</dd></div>
        {b.kind === 'request' && <div className="kv"><dt>Storing</dt><dd>{b.goods} · {b.size}</dd></div>}
        {b.plate && b.kind !== 'hourly' && <div className="kv"><dt>Vehicle</dt><dd><Plate plate={b.plate} size="sm" /></dd></div>}
        <div className="kv"><dt>Amount</dt><dd>{amountText(b)}</dd></div>
        {b.kind !== 'hourly' && b.total != null && (
          <>
            <div className="kv"><dt>20% advance paid</dt><dd>{taka(b.advance ?? 0)}</dd></div>
            <div className="kv"><dt>{b.finalPaid ? 'Final bill paid' : 'Remaining balance'}</dt><dd>{taka(b.finalPaid ? (b.balanceDue ?? 0) : (b.finalDue ?? b.balanceDue ?? 0))}</dd></div>
          </>
        )}
      </dl>
      {b.kind === 'hourly' && <MeterCard b={b} space={space} />}
      {b.kind === 'hourly' && b.status === 'active' && (
        <button className="btn block" onClick={() => { const bill = actions.endSession(b.ref, b.pay); toast(`Session ended · ${taka(bill.due)} charged to ${b.pay}`, { icon: 'check' }); }}>
          <Icon name="close" size={15} />End session now and charge {b.pay}
        </button>
      )}
      {b.plate && <BookingVehicle b={b} space={space} />}
      {b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status) && (
        <div className="action-card">
          <p className="small muted" style={{ margin: 0 }}>Use the QR scanner at the gate, or check the renter in manually.</p>
          <button className="btn signal block" onClick={() => { actions.checkIn(b.ref); toast('Renter checked in · service started', { icon: 'scan' }); }}>Check in renter</button>
        </div>
      )}
      {b.kind === 'monthly' && b.status === 'active' && (
        <div className="action-card">
          <p className="small muted" style={{ margin: 0 }}>When the renter leaves, confirm checkout. The final bill becomes due in their app.</p>
          <button className="btn signal block" onClick={() => { actions.endTermBook(b.ref); toast('Service ended · final bill due', { icon: 'check' }); }}>Confirm checkout</button>
        </div>
      )}
      {b.kind === 'monthly' && b.status === 'completed' && !b.finalPaid && (
        <p className="small muted" style={{ margin: 0 }}>Waiting for the renter to pay the final bill.</p>
      )}
    </div>
  );
}


