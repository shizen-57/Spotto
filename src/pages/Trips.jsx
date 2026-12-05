import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { HOLD_MINUTES } from '../lib/data.js';
import { amountText, bucket, whenText } from '../lib/booking.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { holdEndsAt, liveBill, spaceById, useApp, useNow } from '../lib/store.js';
import { durationLabel, hhmm, shortDate } from '../lib/time.js';
import { Empty, Status } from '../ui/bits.jsx';
import { SpacePhoto } from '../ui/Photo.jsx';
import { Icon } from '../ui/Icon.jsx';
import './booking.css';

const TABS = [['upcoming', 'Current & upcoming'], ['past', 'Past'], ['closed', 'Cancelled']];

/** Elapsed time and running bill, refreshed every second. */
export function LiveMeter({ b, space, compact }) {
  const now = useNow(1000);
  const bill = liveBill(b, space, now);
  const secs = Math.floor((now - b.checkInAt) / 1000);
  const hms = [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60].map((n) => String(n).padStart(2, '0')).join(':');
  return (
    <div className={cx('meter', compact && 'compact')}>
      <div><span className="label">Time used</span><strong className="mono">{hms}</strong></div>
      <div><span className="label">So far</span><strong className="mono">{taka(bill.total)}</strong></div>
      {!compact && <div><span className="label">Due at checkout</span><strong className="mono">{taka(bill.due)}</strong><span className="tiny muted">after ৳{b.advance} advance</span></div>}
    </div>
  );
}

/** Compact card for a booking that needs the renter’s attention. */
export function BookingStrip({ b, space }) {
  const now = useNow(15000);
  let hint = null;
  if (b.kind === 'hourly' && b.status === 'held') {
    const mins = Math.round((holdEndsAt(b) - now) / 60000);
    hint = mins > HOLD_MINUTES ? 'Check in when you arrive. Released if you’re not there by the hold time.' : `Check in within ${durationLabel(Math.max(0, mins))} or the spot is released.`;
  }
  if (b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status)) {
    hint = (b.term ?? 'month') === 'month' ? `Lease starts ${shortDate(b.start)} · collect the keys with your QR pass.` : `Move in any time from ${shortDate(b.start)} · show your QR pass at the gate.`;
  }
  if (b.kind === 'request' && b.status === 'quoted') hint = 'The host sent a price for your dates. Accept it and pay a 20% advance.';
  if (b.kind === 'request' && b.status === 'accepted') hint = 'Quote accepted. Pay the 20% advance within 12 hours.';
  if (b.kind === 'monthly' && b.status === 'completed' && !b.finalPaid) hint = 'Service ended. The final bill is due.';
  const cta = b.kind === 'request' && b.status === 'quoted' ? 'Accept quote'
    : b.kind === 'request' && b.status === 'accepted' ? 'Pay 20%'
      : b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status) ? 'Show QR'
        : b.kind === 'monthly' && b.status === 'completed' && !b.finalPaid ? 'Pay final bill'
          : 'Open';
  return (
    <a href={`#/trips/${b.ref}`} className={cx('strip', `strip-${b.status}`)}>
      <div className="strip-art"><SpacePhoto space={space} /></div>
      <div className="grow strip-main">
        <div className="row" style={{ gap: 8 }}><Status status={b.status} /><span className="tiny muted mono">{b.ref}</span></div>
        <strong className="h3">{space.name}</strong>
        <span className="small muted">{whenText(b)}</span>
        {hint && <span className="small strip-hint">{hint}</span>}
      </div>
      {b.status === 'active' && b.kind === 'hourly' ? <LiveMeter b={b} space={space} compact /> : <span className="strip-cta">{cta}<Icon name="chevron" size={16} /></span>}
    </a>
  );
}

export default function Trips() {
  const st = useApp();
  const [tab, setTab] = useState('upcoming');
  const mine = st.bookings.filter((b) => b.renter === 'you');
  const groups = useMemo(() => {
    const g = { upcoming: [], past: [], closed: [] };
    for (const b of mine) g[bucket(b)].push(b);
    const key = (b) => b.date ?? b.start;
    const order = { active: 0, quoted: 1, accepted: 2, held: 3, requested: 4, confirmed: 5, completed: 6 };
    g.upcoming.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9) || key(a).localeCompare(key(b)));
    g.past.sort((a, b) => key(b).localeCompare(key(a)));
    g.closed.sort((a, b) => (b.cancelledAt ?? b.expiredAt ?? b.createdAt) - (a.cancelledAt ?? a.expiredAt ?? a.createdAt));
    return g;
  }, [mine]);

  return (
    <div className="page">
      <header className="page-head">
        <div><h1 className="h1">Bookings</h1><p className="muted">{st.profile.company}</p></div>
        <button className="btn ghost" onClick={() => navigate('/explore')}><Icon name="plus" />New booking</button>
      </header>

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
          <Empty icon="ticket" title="Nothing here yet" body="Bookings you make appear here with their pass and receipt."
            action={tab === 'upcoming' && <button className="btn signal" onClick={() => navigate('/explore')}>Find space</button>} />
        </div>
      ) : (
        <div className="stack" style={{ marginTop: 16 }}>
          {groups[tab].map((b) => {
            const sp = spaceById(st, b.spaceId);
            const needsAttention = ['active', 'held', 'quoted', 'accepted', 'confirmed'].includes(b.status)
              || (b.kind === 'monthly' && b.status === 'completed' && !b.finalPaid);
            if (tab === 'upcoming' && needsAttention) return <BookingStrip key={b.ref} b={b} space={sp} />;
            return (
              <a key={b.ref} href={`#/trips/${b.ref}`} className={cx('strip', tab === 'closed' && 'strip-closed')}>
                <div className="strip-art"><SpacePhoto space={sp} /></div>
                <div className="grow strip-main">
                  <div className="row" style={{ gap: 8 }}><Status status={b.status} /><span className="tiny muted mono">{b.ref}</span></div>
                  <strong className="h3">{sp.name}</strong>
                  <span className="small muted">{whenText(b)}</span>
                </div>
                <strong className="strip-amount">{amountText(b)}</strong>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}




