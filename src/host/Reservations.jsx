import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { cx, normalizePlate, taka } from '../lib/format.js';
import { spaceById, useApp } from '../lib/store.js';
import { dayKey, dayName, rangeLabel, shortDate } from '../lib/time.js';
import { Empty, Plate, Status } from '../ui/bits.jsx';
import { Blueprint } from '../ui/Blueprint.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet } from '../ui/overlay.jsx';
import { BookingSummary } from './widgets.jsx';
import './host.css';
import './listings.css';

const FILTERS = [['today', 'Today'], ['upcoming', 'Upcoming'], ['past', 'Past'], ['cancelled', 'Cancelled']];

function when(b) {
  return b.kind === 'hourly' ? b.date : b.start;
}

export default function Reservations() {
  const st = useApp();
  const [filter, setFilter] = useState('today');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const today = dayKey();
  const mine = new Set(st.spaces.filter((s) => s.host === 'you').map((s) => s.id));
  const all = st.bookings.filter((b) => mine.has(b.spaceId));

  const groups = useMemo(() => {
    const g = { today: [], upcoming: [], past: [], cancelled: [] };
    for (const b of all) {
      if (b.status === 'cancelled') g.cancelled.push(b);
      else if (b.kind === 'hourly' && b.date === today) g.today.push(b);
      else if (b.status === 'completed' || when(b) < today) g.past.push(b);
      else g.upcoming.push(b);
    }
    g.today.sort((a, b) => a.from - b.from);
    g.upcoming.sort((a, b) => when(a).localeCompare(when(b)));
    g.past.sort((a, b) => when(b).localeCompare(when(a)));
    return g;
  }, [all, today]);

  const needle = q.trim().toLowerCase();
  const rows = groups[filter].filter((b) => !needle || b.ref.toLowerCase().includes(needle) || b.renter.toLowerCase().includes(needle) || normalizePlate(b.plate).includes(normalizePlate(q)));
  const gross = groups[filter].reduce((s, b) => s + b.subtotal, 0);
  const openB = open && st.bookings.find((b) => b.ref === open);

  return (
    <div className="page">
      <header className="page-head">
        <div><span className="label">{all.length} total · {taka(gross)} gross in view</span><h1 className="h1">Reservations</h1></div>
        <button className="btn ghost" onClick={() => window.open('#/gate', '_blank')}><Icon name="barrier" />Open gate console</button>
      </header>
      <div className="row between wrap" style={{ marginBottom: 6 }}>
        <div className="tabs-row" role="tablist" style={{ borderBottom: 0 }}>
          {FILTERS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={filter === id} className={cx('tab-btn', filter === id && 'on')} onClick={() => setFilter(id)}>
              {label}<span className="count">{groups[id].length}</span>
              {filter === id && <motion.span layoutId="res-tab" className="tab-bar" />}
            </button>
          ))}
        </div>
        <label className="searchbox" style={{ height: 40, width: 300 }}>
          <Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ref, renter or plate digits" aria-label="Filter reservations" />
        </label>
      </div>
      {rows.length === 0 ? (
        <Empty icon="calendar" title="Nothing here" body={needle ? 'No reservation matches that search.' : 'Reservations for your listings appear here as renters book.'} />
      ) : (
        <div className="list">
          {rows.map((b, i) => {
            const sp = spaceById(st, b.spaceId);
            return (
              <motion.div key={b.ref} className="list-row res-full" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <button className="row-link" onClick={() => setOpen(b.ref)} aria-label={`Open ${b.ref}`} />
                <div className="list-thumb"><Blueprint type={sp.type} seed={sp.id} label={sp.name} /></div>
                <div>
                  <div className="row" style={{ gap: 8 }}><span className="mono small" style={{ fontWeight: 700 }}>{b.ref}</span><Status status={b.status} /></div>
                  <strong>{b.renter === 'you' ? 'Rahman Apparel Sourcing' : b.renter}</strong>
                  <p className="small muted">{sp.name}{b.bay ? ` · ${b.bay}` : ''}</p>
                </div>
                <div className="mono small res-when">{b.kind === 'hourly' ? <>{dayName(b.date)}<br />{rangeLabel(b.from, b.to)}</> : <>From {shortDate(b.start)}<br />{b.months} mo · ×{b.qty}</>}</div>
                <Plate plate={b.plate} size="sm" />
                <strong className="mono">{taka(b.subtotal)}</strong>
              </motion.div>
            );
          })}
        </div>
      )}
      <Sheet open={!!openB} onClose={() => setOpen(null)} title="Reservation" eyebrow={openB ? spaceById(st, openB.spaceId).name : ''} width={460}>
        {openB && <BookingSummary b={openB} space={spaceById(st, openB.spaceId)} />}
      </Sheet>
    </div>
  );
}
