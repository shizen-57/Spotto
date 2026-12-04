import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { compactTaka, cx, taka } from '../lib/format.js';
import { useNow } from '../lib/store.js';
import { nowMinutes, rangeLabel } from '../lib/time.js';
import { Plate, Status } from '../ui/bits.jsx';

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

/* ---------- dock board (today's gantt) ---------- */

export function DockBoard({ space, bookings, onPick, from = 6, to = 22 }) {
  useNow(20000);
  const bays = ['Bay 1', 'Bay 2', 'Bay 3'];
  const span = (to - from) * 60;
  const pct = (m) => ((m - from * 60) / span) * 100;
  const now = nowMinutes();
  const rows = useMemo(() => bays.map((bay) => ({ bay, items: bookings.filter((b) => b.bay === bay) })), [bookings]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="board">
      <div className="board-axis">
        <span />
        <div>{Array.from({ length: to - from + 1 }, (_, i) => <span key={i} style={{ left: `${(i / (to - from)) * 100}%` }}>{String(from + i).padStart(2, '0')}</span>)}</div>
      </div>
      {rows.map(({ bay, items }) => (
        <div className="board-row" key={bay}>
          <div className="board-label"><strong>{bay}</strong><span className="tiny muted">{bay === 'Bay 1' ? 'Company trucks' : 'Spotto'}</span></div>
          <div className="board-track">
            {Array.from({ length: to - from }, (_, i) => <span key={i} className="board-tick" style={{ left: `${(i / (to - from)) * 100}%` }} />)}
            {space.hourly && <>
              <span className="board-closed" style={{ left: 0, width: `${Math.max(0, pct(space.hourly.opens * 60))}%` }} />
              <span className="board-closed" style={{ left: `${pct(space.hourly.closes * 60)}%`, right: 0 }} />
            </>}
            {bay === 'Bay 1' && <span className="board-held" style={{ left: `${pct(space.hourly.opens * 60)}%`, width: `${pct(space.hourly.closes * 60) - pct(space.hourly.opens * 60)}%` }}>Held for internal loading</span>}
            {items.map((b, i) => (
              <motion.button key={b.ref} className={cx('board-block', `bb-${b.status}`)} style={{ left: `${pct(b.from)}%`, width: `${pct(b.to) - pct(b.from)}%` }}
                initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onPick?.(b)} title={`${b.renter === 'you' ? 'You' : b.renter} · ${rangeLabel(b.from, b.to)}`}>
                <strong className="truncate">{b.renter === 'you' ? 'Rahman Apparel' : b.renter}</strong>
                <span className="mono truncate">{rangeLabel(b.from, b.to)}</span>
              </motion.button>
            ))}
            {now >= from * 60 && now <= to * 60 && <span className="board-now" style={{ left: `${pct(now)}%` }} />}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BookingSummary({ b, space }) {
  return (
    <div className="stack">
      <div className="row between"><span className="mono" style={{ fontWeight: 700 }}>{b.ref}</span><Status status={b.status} /></div>
      <dl>
        <div className="kv"><dt>Renter</dt><dd>{b.renter === 'you' ? 'Rahman Apparel Sourcing' : b.renter}</dd></div>
        <div className="kv"><dt>Space</dt><dd>{space.name}{b.bay ? ` · ${b.bay}` : ''}</dd></div>
        <div className="kv"><dt>When</dt><dd className="mono">{b.kind === 'hourly' ? `${b.date} · ${rangeLabel(b.from, b.to)}` : `${b.start} · ${b.months} mo`}</dd></div>
        <div className="kv"><dt>Vehicle</dt><dd><Plate plate={b.plate} size="sm" /></dd></div>
        <div className="kv"><dt>Your payout</dt><dd className="mono">{taka(Math.round(b.subtotal * 0.9))} <span className="muted small">after 10% commission</span></dd></div>
      </dl>
    </div>
  );
}
