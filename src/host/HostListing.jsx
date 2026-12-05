import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { DETAIL_FIELDS } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import '../pages/booking.css';
import { navigate, setQuery } from '../lib/router.js';
import { capacityLabel, priceParts } from '../lib/space.js';
import { actions, dayAvailability, isLive, occupancy, spaceById, useApp } from '../lib/store.js';
import { amountText, renterName, whenText } from '../lib/booking.js';
import { addDays, dayKey, shortDate } from '../lib/time.js';
import { Empty, Plate, Status } from '../ui/bits.jsx';
import { SpacePhoto } from '../ui/Photo.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import NotFound from '../pages/NotFound.jsx';
import { AvailabilityPainter, PainterPresets } from './AvailabilityPainter.jsx';
import { Switch } from './HostListings.jsx';
import './host.css';
import './listings.css';

function AvailabilityTab({ sp }) {
  const st = useApp();
  const [offset, setOffset] = useState(0);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(dayKey(), offset + i)), [offset]);
  const saved = useMemo(() => Object.fromEntries(days.map((d) => [d, dayAvailability(st, sp, d)])), [st, sp, days]);
  const booked = useMemo(() => Object.fromEntries(days.map((d) => [d, occupancy(st, sp, d)])), [st, sp, days]);
  const [draft, setDraft] = useState(saved);
  useEffect(() => setDraft(saved), [offset]); // eslint-disable-line react-hooks/exhaustive-deps
  const changes = days.reduce((n, d) => n + [...(draft[d] ?? '')].filter((c, i) => c !== saved[d][i]).length, 0);
  const total = days.reduce((n, d) => n + [...(draft[d] ?? '')].filter((c) => c === '1').length, 0) / 2;

  return (
    <section className="panel edit-panel">
      <div className="section-head">
        <div><span className="label">{capacityLabel(sp)} bookable · 30-minute blocks</span><h2 className="h2">Opening hours</h2><p className="small muted">Drag to mark when renters can arrive. Hatched cells already have someone booked.</p></div>
        <div className="row">
          <button className="btn icon sm ghost" onClick={() => setOffset((o) => Math.max(0, o - 7))} disabled={offset === 0} aria-label="Previous week"><Icon name="arrowLeft" /></button>
          <span className="mono small">{shortDate(days[0])} – {shortDate(days[6])}</span>
          <button className="btn icon sm ghost" onClick={() => setOffset((o) => Math.min(7, o + 7))} disabled={offset >= 7} aria-label="Next week"><Icon name="arrow" /></button>
        </div>
      </div>
      <PainterPresets days={days} value={draft} onChange={setDraft} opens={sp.hourly.opens} closes={sp.hourly.closes} booked={booked} />
      <div style={{ marginTop: 16 }}>
        <AvailabilityPainter days={days} value={draft} onChange={setDraft} booked={booked} capacity={sp.capacity} />
      </div>
      <div className="save-bar">
        <span className="small"><strong className="mono">{total}h</strong> open this week · up to <strong className="mono">{taka(total * sp.capacity * sp.rate)}</strong> if fully booked</span>
        <span className="grow" />
        {changes > 0 && <span className="tag amber">{changes} unsaved {changes === 1 ? 'change' : 'changes'}</span>}
        <button className="btn ghost sm" disabled={!changes} onClick={() => setDraft(saved)}>Discard</button>
        <button className="btn signal sm" disabled={!changes} onClick={() => { actions.setAvailability(sp.id, draft); toast('Availability published · renters see it now', { icon: 'calendar' }); }}>Publish changes</button>
      </div>
    </section>
  );
}

function DetailsTab({ sp }) {
  const [form, setForm] = useState({ name: sp.name, desc: sp.desc, rate: sp.rate, capacity: sp.capacity, address: sp.address ?? '', landmark: sp.landmark ?? '' });
  const dirty = form.name !== sp.name || form.desc !== sp.desc || Number(form.rate) !== sp.rate || Number(form.capacity) !== sp.capacity;
  const st = useApp();
  const peers = st.spaces.filter((x) => x.type === sp.type && x.per === sp.per && x.id !== sp.id);
  const range = peers.length ? [Math.min(...peers.map((p) => p.rate)), Math.max(...peers.map((p) => p.rate))] : null;
  const save = (e) => {
    e.preventDefault();
    if (!form.name.trim() || Number(form.rate) <= 0 || Number(form.capacity) <= 0) return toast('Name, rate and capacity are required', { tone: 'stop', icon: 'alert' });
    actions.updateSpace(sp.id, { name: form.name.trim(), desc: form.desc.trim(), rate: Number(form.rate), capacity: Number(form.capacity), address: form.address.trim(), landmark: form.landmark.trim() });
    toast('Listing updated');
  };
  return (
    <form className="panel edit-panel stack" onSubmit={save}>
      <h2 className="h2">Details & pricing</h2>
      <label className="fieldset"><span className="label">Listing name</span><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} /></label>
      <label className="fieldset"><span className="label">Description</span><textarea className="field" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} maxLength={400} /></label>
      <div className="two-col">
        <label className="fieldset"><span className="label">Street address</span><input className="field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={`House or plot, road, ${sp.area}`} maxLength={120} /></label>
        <label className="fieldset"><span className="label">Landmark or gate</span><input className="field" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} placeholder="Optional" maxLength={80} /></label>
      </div>
      <div className="two-col">
        <label className="fieldset"><span className="label">Rate · {priceParts(sp).unit}</span>
          <input className="field mono" inputMode="numeric" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value.replace(/\D/g, '') })} />
          {range && <span className="field-hint">Similar {sp.type.toLowerCase()} listings: {taka(range[0])}–{taka(range[1])}</span>}
        </label>
        <label className="fieldset"><span className="label">Capacity</span>
          <input className="field mono" inputMode="numeric" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value.replace(/\D/g, '') })} />
          <span className="field-hint">{DETAIL_FIELDS[sp.type][0]} details appear on the listing.</span>
        </label>
      </div>
      <div className="row"><button className="btn" disabled={!dirty}>Save</button>{dirty && <button type="button" className="btn quiet" onClick={() => setForm({ name: sp.name, desc: sp.desc, rate: sp.rate, capacity: sp.capacity })}>Discard</button>}</div>
    </form>
  );
}

function BookingsTab({ sp }) {
  const st = useApp();
  const list = st.bookings.filter((b) => b.spaceId === sp.id).sort((a, b) => (b.date ?? b.start).localeCompare(a.date ?? a.start));
  if (!list.length) return <Empty icon="calendar" title="No bookings yet" body="New bookings for this listing appear here." />;
  return (
    <div className="stack">
      {list.map((b) => (
        <div key={b.ref} className="strip">
          <div className="grow strip-main">
            <div className="row" style={{ gap: 8 }}><Status status={b.status} /><span className="tiny muted mono">{b.ref}</span></div>
            <strong className="h3">{renterName(b, st)}</strong>
            <span className="small muted">{whenText(b)}</span>
          </div>
          {b.plate && <Plate plate={b.plate} size="sm" />}
          <span className="strip-amount">{amountText(b)}</span>
        </div>
      ))}
    </div>
  );
}

export default function HostListing({ params, query }) {
  const st = useApp();
  const sp = spaceById(st, params.id);
  if (!sp || sp.host !== 'you') return <NotFound />;
  const tabs = [...(sp.hourly ? [['availability', 'Availability']] : []), ['details', 'Details & pricing'], ['bookings', 'Bookings']];
  const tab = tabs.some(([id]) => id === query.tab) ? query.tab : tabs[0][0];
  const count = st.bookings.filter((b) => b.spaceId === sp.id && isLive(b)).length;

  return (
    <div className="page">
      <nav className="crumbs" aria-label="Breadcrumb"><a href="#/host/listings">Listings</a><Icon name="chevron" size={12} /><span aria-current="page">{sp.name}</span></nav>
      <header className="listing-head">
        <div className="listing-head-art"><SpacePhoto space={sp} /></div>
        <div className="grow">
          <span className="label">{sp.type} · {sp.area}</span>
          <h1 className="h1">{sp.name}</h1>
          <div className="row wrap" style={{ marginTop: 10 }}>
            <span className="row" style={{ gap: 8 }}><Switch on={sp.status === 'live'} label="Listing visible" onChange={(on) => { actions.updateSpace(sp.id, { status: on ? 'live' : 'paused' }); toast(on ? 'Listing is live' : 'Listing paused'); }} /><span className="small">{sp.status === 'live' ? 'Live in search' : 'Paused'}</span></span>
            <button className="btn sm quiet" onClick={() => navigate(`/space/${sp.id}`)}><Icon name="eye" size={15} />View as renter</button>
          </div>
        </div>
      </header>
      <div className="tabs-row" role="tablist">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={cx('tab-btn', tab === id && 'on')} onClick={() => setQuery({ tab: id })}>
            {label}{id === 'bookings' && <span className="count">{count}</span>}
            {tab === id && <motion.span layoutId="listing-tab" className="tab-bar" />}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 20 }}>
        {tab === 'availability' && <AvailabilityTab sp={sp} />}
        {tab === 'details' && <DetailsTab sp={sp} />}
        {tab === 'bookings' && <BookingsTab sp={sp} />}
      </div>
    </div>
  );
}
