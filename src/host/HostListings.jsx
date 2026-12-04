import { motion } from 'motion/react';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { capacityLabel, priceParts } from '../lib/space.js';
import { actions, dayAvailability, isActive, occupancy, useApp } from '../lib/store.js';
import { addDays, dayKey } from '../lib/time.js';
import { Blueprint } from '../ui/Blueprint.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import './host.css';
import './listings.css';

export function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={cx('switch', on && 'on')} onClick={(e) => { e.stopPropagation(); onChange(!on); }}>
      <motion.span layout className="switch-knob" transition={{ type: 'spring', stiffness: 700, damping: 35 }} />
    </button>
  );
}

function weekUse(st, sp) {
  if (!sp.hourly) return null;
  let open = 0;
  let used = 0;
  for (let d = 0; d < 7; d++) {
    const day = addDays(dayKey(), d);
    const a = dayAvailability(st, sp, day);
    const o = occupancy(st, sp.id, day);
    for (let i = 0; i < 48; i++) if (a[i] === '1') { open += sp.capacity; used += Math.min(o[i], sp.capacity); }
  }
  return { open: open / 2, pct: open ? Math.round((used / open) * 100) : 0 };
}

export default function HostListings() {
  const st = useApp();
  const mine = st.spaces.filter((s) => s.host === 'you');
  return (
    <div className="page">
      <header className="page-head">
        <div><span className="label">{mine.length} listings · {mine.filter((s) => s.status === 'live').length} live</span><h1 className="h1">Listings</h1></div>
        <button className="btn signal" onClick={() => navigate('/host/new')}><Icon name="plus" />List a space</button>
      </header>
      <div className="listing-grid">
        {mine.map((sp, i) => {
          const bookings = st.bookings.filter((b) => b.spaceId === sp.id && isActive(b));
          const revenue = bookings.reduce((s, b) => s + b.subtotal, 0);
          const use = weekUse(st, sp);
          const price = priceParts(sp);
          return (
            <motion.article key={sp.id} className={cx('listing', sp.status !== 'live' && 'paused')} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <div className="listing-art" onClick={() => navigate(`/host/listing/${sp.id}`)}>
                <Blueprint type={sp.type} seed={sp.id} label={sp.name} />
                <span className="space-card-code mono">{sp.type.toUpperCase()}</span>
                {sp.status !== 'live' && <span className="listing-paused-stamp">Paused</span>}
              </div>
              <div className="listing-body">
                <div className="row between">
                  <span className="label">{sp.area}</span>
                  <span className="row" style={{ gap: 8 }}>
                    <span className="tiny muted">{sp.status === 'live' ? 'Live' : 'Paused'}</span>
                    <Switch on={sp.status === 'live'} label={`${sp.name} visible to renters`} onChange={(on) => { actions.updateSpace(sp.id, { status: on ? 'live' : 'paused' }); toast(on ? 'Listing is live again' : 'Listing paused · hidden from search', { icon: on ? 'eye' : 'pause' }); }} />
                  </span>
                </div>
                <h3 className="h3"><a href={`#/host/listing/${sp.id}`}>{sp.name}</a></h3>
                <p className="small muted">{capacityLabel(sp)} · <span className="mono">{price.amount}</span> {price.unit}</p>
                <div className="listing-stats">
                  <div><span className="label">Bookings</span><strong className="mono">{bookings.length}</strong></div>
                  <div><span className="label">Gross</span><strong className="mono">{taka(revenue)}</strong></div>
                  <div><span className="label">{use ? '7-day use' : 'Term'}</span><strong className="mono">{use ? `${use.pct}%` : 'Monthly'}</strong></div>
                </div>
                {use && <div className="use-bar" title={`${use.open} bay-hours published this week`}><motion.span initial={{ width: 0 }} animate={{ width: `${use.pct}%` }} transition={{ delay: 0.3, duration: 0.8 }} /></div>}
                <div className="row" style={{ marginTop: 4 }}>
                  <button className="btn sm" onClick={() => navigate(`/host/listing/${sp.id}`)}><Icon name="edit" size={15} />Manage</button>
                  {sp.hourly && <button className="btn sm ghost" onClick={() => navigate(`/host/listing/${sp.id}?tab=availability`)}><Icon name="calendar" size={15} />Availability</button>}
                  <button className="btn sm quiet" onClick={() => navigate(`/space/${sp.id}`)}><Icon name="eye" size={15} />Preview</button>
                </div>
              </div>
            </motion.article>
          );
        })}
        <button className="listing listing-new" onClick={() => navigate('/host/new')}>
          <span className="listing-new-plus"><Icon name="plus" size={26} /></span>
          <strong className="h3">List another space</strong>
          <span className="small muted">Docks, yards, shelves, parking or a shopfront. Takes about two minutes.</span>
        </button>
      </div>
    </div>
  );
}
