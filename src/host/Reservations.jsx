import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { amountText, lastDay, quoteSubtotal, renterName, termUnitLabel, whenText } from '../lib/booking.js';
import { cx, normalizePlate, taka } from '../lib/format.js';
import { setQuery } from '../lib/router.js';
import { unitOf } from '../lib/space.js';
import { actions, spaceById, useApp } from '../lib/store.js';
import { dayKey, relativeTime, shortDate } from '../lib/time.js';
import { Empty, Plate, Status } from '../ui/bits.jsx';
import { SpacePhoto } from '../ui/Photo.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';
import { BookingSummary } from './widgets.jsx';
import { ScanGate } from './ScanGate.jsx';
import './host.css';
import './listings.css';
import '../pages/booking.css';

const FILTERS = [['today', 'Today'], ['requests', 'Requests'], ['upcoming', 'Upcoming'], ['past', 'Past'], ['closed', 'Cancelled']];

function QuoteForm({ b, space, onDone }) {
  const [monthly, setMonthly] = useState(String(Math.round(space.rate * (space.type === 'Container Storage' ? 1 : 2000))));
  const [note, setNote] = useState('');
  const value = Number(monthly);
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); if (value <= 0) return; actions.quoteRequest(b.ref, value, note.trim()); toast('Price sent to the renter', { icon: 'arrowUpRight' }); onDone(); }}>
      <div className="quote-request">
        <div className="kv"><dt>Storing</dt><dd>{b.goods}</dd></div>
        <div className="kv"><dt>Amount</dt><dd>{b.size}</dd></div>
        <div className="kv"><dt>Dates</dt><dd>{shortDate(b.start)} – {shortDate(lastDay(b))} · {termUnitLabel(b.term ?? 'month', b.count ?? b.months)}</dd></div>
        {b.note && <div className="kv"><dt>Note</dt><dd>{b.note}</dd></div>}
      </div>
      <label className="fieldset"><span className="label">Monthly price (৳)</span>
        <input className="field" inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value.replace(/\D/g, ''))} data-autofocus />
        <span className="field-hint">Your listed rate is {taka(space.rate)} per {unitOf(space)} per month. Charged per day, that’s <strong>{taka(quoteSubtotal({ ...b, quote: { monthly: value } }))}</strong> for these {termUnitLabel(b.term ?? 'month', b.count ?? b.months)}, plus a 2% fee. The renter pays 20% up front and the rest when they move out.</span>
      </label>
      <label className="fieldset"><span className="label">Message to the renter (optional)</span>
        <textarea className="field" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Where their goods will go, access times, equipment…" />
      </label>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn ghost" onClick={() => { actions.declineRequest(b.ref); toast('Request declined', { icon: 'close' }); onDone(); }}>Decline</button>
        <button className="btn signal" disabled={value <= 0}>Send price</button>
      </div>
    </form>
  );
}

export default function Reservations({ query }) {
  const st = useApp();
  const filter = FILTERS.some(([id]) => id === query.tab) ? query.tab : 'today';
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(query.ref ?? null);
  const [scanOpen, setScanOpen] = useState(false);
  const today = dayKey();
  const mine = new Set(st.spaces.filter((s) => s.host === 'you').map((s) => s.id));
  const all = st.bookings.filter((b) => mine.has(b.spaceId));

  const groups = useMemo(() => {
    const g = { today: [], requests: [], upcoming: [], past: [], closed: [] };
    for (const b of all) {
      if (['cancelled', 'expired', 'declined'].includes(b.status)) g.closed.push(b);
      else if (b.kind === 'request' && ['requested', 'quoted', 'accepted'].includes(b.status)) g.requests.push(b);
      else if (b.kind === 'hourly' && b.date === today) g.today.push(b);
      else if (b.status === 'completed' || (b.date ?? b.start) < today) g.past.push(b);
      else g.upcoming.push(b);
    }
    const key = (b) => b.date ?? b.start;
    g.today.sort((a, b) => a.from - b.from);
    g.requests.sort((a, b) => (a.status === 'requested' ? 0 : 1) - (b.status === 'requested' ? 0 : 1) || b.createdAt - a.createdAt);
    g.upcoming.sort((a, b) => key(a).localeCompare(key(b)));
    g.past.sort((a, b) => key(b).localeCompare(key(a)));
    return g;
  }, [all, today]);

  const needle = q.trim().toLowerCase();
  const rows = groups[filter].filter((b) => !needle || b.ref.toLowerCase().includes(needle) || renterName(b, st).toLowerCase().includes(needle)
    || (b.plate && normalizePlate(b.plate).includes(normalizePlate(q))));
  const openB = open && st.bookings.find((b) => b.ref === open);
  const openSpace = openB && spaceById(st, openB.spaceId);

  return (
    <div className="page">
      <header className="page-head">
        <div><h1 className="h1">Reservations</h1><p className="muted">{all.length} across your listings</p></div>
        <div className="res-tools">
          <button className="btn ghost" onClick={() => setScanOpen(true)}><Icon name="scan" />Scan QR</button>
          <label className="searchbox res-search">
            <Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Reference, renter or plate" aria-label="Filter reservations" />
          </label>
        </div>
      </header>
      <div className="tabs-row" role="tablist">
        {FILTERS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={filter === id} className={cx('tab-btn', filter === id && 'on')} onClick={() => setQuery({ tab: id === 'today' ? '' : id })}>
            {label}<span className="count">{groups[id].length}</span>
            {filter === id && <motion.span layoutId="res-tab" className="tab-bar" />}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div style={{ marginTop: 20 }}><Empty icon="calendar" title="Nothing here" body={needle ? 'No reservation matches that search.' : 'Bookings for your listings appear here.'} /></div>
      ) : (
        <div className="stack" style={{ marginTop: 16 }}>
          {rows.map((b) => {
            const sp = spaceById(st, b.spaceId);
            return (
              <button key={b.ref} className={cx('strip res-strip', b.status === 'requested' && 'strip-quoted')} onClick={() => setOpen(b.ref)}>
                <div className="strip-art"><SpacePhoto space={sp} /></div>
                <div className="grow strip-main">
                  <div className="row" style={{ gap: 8 }}><Status status={b.status} /><span className="tiny muted mono">{b.ref}</span></div>
                  <strong className="h3">{renterName(b, st)}</strong>
                  <span className="small muted">{sp.name} · {whenText(b)}</span>
                </div>
                {b.plate && <Plate plate={b.plate} size="sm" />}
                <span className="strip-amount">{b.status === 'requested' ? 'Reply with a price' : amountText(b)}</span>
              </button>
            );
          })}
        </div>
      )}
      <Sheet open={!!openB} onClose={() => { setOpen(null); if (query.ref) setQuery({ ref: '' }); }} title={openB?.status === 'requested' ? 'Reply with a price' : 'Booking'} eyebrow={openB ? `${renterName(openB, st)} · ${relativeTime(openB.createdAt)}` : ''} width={openB?.plate ? 600 : 480}>
        {openB && (openB.status === 'requested'
          ? <QuoteForm b={openB} space={openSpace} onDone={() => setOpen(null)} />
          : <BookingSummary b={openB} space={openSpace} renter={renterName(openB, st)} />)}
      </Sheet>
      <ScanGate open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  );
}

