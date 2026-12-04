import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { FACILITIES } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { spaceById, useApp, useNow } from '../lib/store.js';
import { dayKey, nowMinutes, rangeLabel } from '../lib/time.js';
import { Empty, Plate, Status } from '../ui/bits.jsx';
import { Blueprint } from '../ui/Blueprint.jsx';
import { bookingWindow } from '../ui/GatePass.jsx';
import { Icon } from '../ui/Icon.jsx';
import './booking.css';

const TABS = [['upcoming', 'Upcoming'], ['past', 'Past'], ['cancelled', 'Cancelled']];

export function isLiveNow(b, now = new Date()) {
  if (b.kind !== 'hourly' || b.date !== dayKey(now) || b.status === 'cancelled' || b.status === 'completed') return false;
  const m = nowMinutes(now);
  return m >= b.from - 15 && m < b.to;
}

function bucket(b) {
  if (b.status === 'cancelled') return 'cancelled';
  if (b.status === 'completed') return 'past';
  const end = b.kind === 'hourly' ? b.date : b.start;
  if (b.kind === 'hourly' && end < dayKey()) return 'past';
  return 'upcoming';
}

export default function Trips() {
  const st = useApp();
  useNow(30000);
  const [tab, setTab] = useState('upcoming');
  const mine = st.bookings.filter((b) => b.renter === 'you');
  const groups = useMemo(() => {
    const g = { upcoming: [], past: [], cancelled: [] };
    for (const b of mine) g[bucket(b)].push(b);
    g.upcoming.sort((a, b) => (a.date ?? a.start).localeCompare(b.date ?? b.start) || (a.from ?? 0) - (b.from ?? 0));
    g.past.sort((a, b) => (b.date ?? b.start).localeCompare(a.date ?? a.start));
    return g;
  }, [mine]);
  const live = mine.find((b) => isLiveNow(b) || b.status === 'arriving' || b.status === 'on-site');
  const liveSpace = live && spaceById(st, live.spaceId);

  return (
    <div className="page">
      <header className="page-head">
        <div><span className="label">{st.profile.company}</span><h1 className="h1">Bookings</h1></div>
        <button className="btn ghost" onClick={() => navigate('/explore')}><Icon name="plus" />New booking</button>
      </header>

      {live && (
        <motion.a href={`#/trips/${live.ref}`} className="live-banner" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="live-banner-pulse"><span className="dot live" /></div>
          <div className="grow">
            <p className="label" style={{ color: 'var(--signal)' }}>{live.status === 'on-site' ? 'On site now' : live.status === 'arriving' ? 'Gate notified' : 'Your window is open'}</p>
            <h2 className="h2">{liveSpace.name}{live.bay ? ` · ${live.bay}` : ''}</h2>
            <p className="small" style={{ opacity: 0.7 }}>{rangeLabel(live.from, live.to)} · {live.status === 'confirmed' ? `Request check-in when you reach ${FACILITIES[liveSpace.gate]?.gate ?? 'the gate'}` : live.status === 'arriving' ? 'Waiting for the guard to scan your plate' : 'Checked in. Proceed to your bay.'}</p>
          </div>
          <Plate plate={live.plate} size="md" />
          <span className="btn signal">Show pass<Icon name="arrow" /></span>
        </motion.a>
      )}

      <div className="tabs-row" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={cx('tab-btn', tab === id && 'on')} onClick={() => setTab(id)}>
            {label}<span className="count">{groups[id].length}</span>
            {tab === id && <motion.span layoutId="trips-tab" className="tab-bar" />}
          </button>
        ))}
      </div>

      {groups[tab].length === 0 ? (
        <div style={{ marginTop: 20 }}>
          <Empty icon="ticket" title={tab === 'upcoming' ? 'No upcoming bookings' : `No ${tab} bookings`} body="Bookings you make in Explore appear here with their gate pass."
            action={tab === 'upcoming' && <button className="btn signal" onClick={() => navigate('/explore')}>Find space</button>} />
        </div>
      ) : (
        <div className="list">
          {groups[tab].map((b, i) => {
            const sp = spaceById(st, b.spaceId);
            const w = bookingWindow(b);
            return (
              <motion.div key={b.ref} className={cx('list-row trip-row', tab === 'cancelled' && 'is-cancelled')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <a href={`#/trips/${b.ref}`} className="row-link" aria-label={`${b.ref}, ${sp.name}`} />
                <div className="list-thumb"><Blueprint type={sp.type} seed={sp.id} label={sp.name} /></div>
                <div className="trip-main">
                  <div className="row wrap" style={{ gap: 8 }}><span className="mono small" style={{ fontWeight: 700 }}>{b.ref}</span><Status status={b.status} />{isLiveNow(b) && <span className="tag signal">Now</span>}</div>
                  <h3 className="h3">{sp.name}</h3>
                  <p className="small muted">{w.when} · <span className="mono">{w.time}</span>{b.bay ? ` · ${b.bay}` : ''}</p>
                </div>
                <div className="trip-side">
                  <Plate plate={b.plate} size="sm" />
                  <strong className="mono">{taka(b.total)}</strong>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
