import { useMemo, useState } from 'react';
import { HOLD_MINUTES, hourlyAdvance } from '../lib/data.js';
import { cx, num, taka, takaFine } from '../lib/format.js';

const taka2 = (n) => takaFine(Math.round(n * 100) / 100);
import { navigate } from '../lib/router.js';
import { addressOf, bookingStyle, capacityLabel, dailyRate, distanceKm, hostOf, isRequestOnly, pinLabel, priceParts, qtyBounds, unitOf } from '../lib/space.js';
import { actions, arrivalStates, freeNow, occupancy, remainingTermCapacity, spaceById, termQuote, useApp } from '../lib/store.js';
import { addDays, dayKey, dayName, hhmm, keyToDate, nowMinutes, shortDate, SLOT } from '../lib/time.js';
import { SpaceMap } from '../map/SpaceMap.jsx';
import { Address } from '../ui/Address.jsx';
import { Segmented, Stepper } from '../ui/bits.jsx';
import { Gallery } from '../ui/Gallery.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';
import { SaveButton } from '../ui/SpaceCard.jsx';
import NotFound from './NotFound.jsx';
import './detail.css';

const toMinutes = (value) => {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};
const toTimeValue = (minutes) => hhmm(minutes);

/** Free units at an exact minute, given who holds or uses the space then. */
function freeAt(st, space, day, minutes) {
  const occ = occupancy(st, space, day)[Math.floor(minutes / SLOT)] ?? 0;
  return Math.max(0, space.capacity - occ);
}

/**
 * Hourly spaces: drivers arrive when they arrive, so they type their arrival time.
 * The spot is held for 30 minutes from that time.
 */
function HourlyBooker({ space }) {
  const st = useApp();
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i)), []);
  const opens = space.hourly.opens * 60;
  const closes = space.hourly.closes * 60;
  const suggested = (d) => {
    if (d === dayKey()) return Math.min(Math.max(opens, Math.ceil((nowMinutes() + 15) / 5) * 5), closes - 5);
    return Math.max(opens, 9 * 60);
  };
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState(() => toTimeValue(suggested(days[0])));
  const minutes = time ? toMinutes(time) : null;
  const isToday = day === dayKey();
  const states = arrivalStates(st, space, day);
  const adv = hourlyAdvance(space);
  const free = freeNow(st, space);

  let problem = null;
  if (minutes == null) problem = 'Enter your arrival time.';
  else if (minutes < opens || minutes >= closes) problem = `Closed then. Open ${hhmm(opens)}–${closes >= 1440 ? '24:00' : hhmm(closes)}.`;
  else if (isToday && minutes < nowMinutes()) problem = 'That time has already passed today.';
  else if (states[Math.floor(minutes / SLOT)] !== 'open') {
    const next = states.findIndex((x, i) => i > Math.floor(minutes / SLOT) && x === 'open');
    problem = next >= 0 ? `Fully booked then. The next free arrival is ${hhmm(next * SLOT)}.` : 'Fully booked for the rest of the day.';
  }
  const freeThen = minutes != null && !problem ? freeAt(st, space, day, minutes) : null;
  const quick = isToday ? [15, 30, 60].map((m) => ({ label: m < 60 ? `In ${m} min` : 'In 1 hour', value: Math.ceil((nowMinutes() + m) / 5) * 5 })) : [];

  return (
    <>
      {free != null && <p className={cx('free-now', free > 0 && 'on')}><span className="dot" />{free > 0 ? `${free} of ${space.capacity} free right now` : 'Full or closed right now'}</p>}
      <div className="fieldset">
        <span className="label">Day</span>
        <div className="day-strip" role="radiogroup" aria-label="Day">
          {days.map((d) => (
            <button key={d} role="radio" aria-checked={d === day} className={cx('day-chip', d === day && 'on')}
              onClick={() => { setDay(d); setTime(toTimeValue(suggested(d))); }}>
              <span className="day-name">{dayName(d)}</span>
              <strong>{shortDate(d).split(' ')[0]}</strong>
            </button>
          ))}
        </div>
      </div>
      <div className="fieldset">
        <label className="label" htmlFor="arrival-time">When will you arrive?</label>
        <div className="arrive-row">
          <input id="arrival-time" type="time" className="field arrive-input" value={time} step={60}
            min={toTimeValue(opens)} max={toTimeValue(Math.min(closes, 1439))} onChange={(e) => setTime(e.target.value)} />
          {quick.map((q) => (
            <button key={q.label} type="button" className={cx('chip', minutes === q.value && 'on')} onClick={() => setTime(toTimeValue(q.value))}>{q.label}</button>
          ))}
        </div>
        {problem
          ? <span className="field-error">{problem}</span>
          : <span className="field-hint">{freeThen} of {space.capacity} {space.capacity === 1 ? 'space' : 'spaces'} free at {hhmm(minutes)} · {opens === 0 && closes >= 1440 ? 'open 24 hours' : `open ${hhmm(opens)}–${closes >= 1440 ? '24:00' : hhmm(closes)}`}</span>}
      </div>
      <div className="hold-rules">
        <p><Icon name="check" size={15} stroke={2.2} /><span>Pay <strong>{taka(adv)}</strong> now, half of the {taka(space.rate)}/h rate, to hold a spot.</span></p>
        <p><Icon name="clock" size={15} stroke={2.2} /><span>We hold it until <strong>{minutes != null && !problem ? hhmm(minutes + HOLD_MINUTES) : `${HOLD_MINUTES} min after you arrive`}</strong>. Running late? If you don’t check in by then, the spot is released and the advance isn’t refunded.</span></p>
        <p><Icon name="coins" size={15} stroke={2.2} /><span>When you leave, pay {taka(space.rate)}/h for the time you parked, in 30-minute steps, minus the advance.</span></p>
      </div>
      <button className="btn signal lg block" disabled={!!problem} onClick={() => navigate(`/book/${space.id}?date=${day}&from=${minutes}`)}>
        {problem ? 'Choose a time when there’s space' : `Hold a spot for ${taka(adv)} · arrive ${hhmm(minutes)}`}
      </button>
    </>
  );
}

const DURATION_PRESETS = [[7, '1 week'], [14, '2 weeks'], [30, '1 month'], [90, '3 months']];

/** Inclusive day count between two date keys. */
const daysInclusive = (a, b) => Math.round((keyToDate(b) - keyToDate(a)) / 86400000) + 1;

function DateRange({ start, end, onChange }) {
  const days = daysInclusive(start, end);
  return (
    <div className="fieldset">
      <div className="two-col">
        <label className="fieldset"><span className="label">Start date</span>
          <input type="date" className="field" value={start} min={dayKey()} onChange={(e) => {
            const v = e.target.value;
            if (!v) return;
            onChange(v, end < v ? addDays(v, days - 1) : end);
          }} />
        </label>
        <label className="fieldset"><span className="label">End date</span>
          <input type="date" className="field" value={end} min={start} onChange={(e) => e.target.value && onChange(start, e.target.value)} />
        </label>
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        {DURATION_PRESETS.map(([n, label]) => (
          <button key={n} type="button" className={cx('chip', days === n && 'on')} onClick={() => onChange(start, addDays(start, n - 1))}>{label}</button>
        ))}
      </div>
    </div>
  );
}

/** Warehouses and cold rooms: pick the dates, pay for the days. */
function DailyBooker({ space }) {
  const st = useApp();
  const bounds = qtyBounds(space);
  const unit = unitOf(space);
  const single = space.capacity === 1;
  const [qty, setQty] = useState(unit === 'sq ft' ? Math.min(1000, space.capacity) : 1);
  const [start, setStart] = useState(addDays(dayKey(), 1));
  const [end, setEnd] = useState(addDays(dayKey(), 30));
  const days = Math.max(1, daysInclusive(start, end));
  const q = termQuote(space, qty, 'day', days);
  const rem = remainingTermCapacity(st, space, start, 'day', days);
  const conflict = qty > rem;
  const perDay = dailyRate(space.rate);

  return (
    <>
      {!single && (
        <div className="fieldset">
          <span className="label">{unit === 'sq ft' ? 'Floor area' : `Number of ${unit}s`}</span>
          <Stepper value={qty} onChange={setQty} {...bounds} label="Quantity" suffix={unit === 'sq ft' ? 'sq ft' : `of ${space.capacity}`} />
        </div>
      )}
      <DateRange start={start} end={end} onChange={(a, b) => { setStart(a); setEnd(b); }} />
      {conflict
        ? <p className="field-error">{rem === 0 ? 'Fully booked on some of these dates. Try other dates.' : `Only ${num(rem)} ${unit} free on all of these dates.`}</p>
        : <p className="small muted">{single ? 'Free for these dates.' : `${num(rem)} of ${num(space.capacity)} ${unit} free for these dates.`}</p>}
      <dl className="booker-sum">
        <div className="kv"><dt>{single ? '' : `${num(qty)} ${unit} × `}{days} {days === 1 ? 'day' : 'days'} × {taka2(perDay)}/day</dt><dd>{taka(q.subtotal)}</dd></div>
        <div className="kv"><dt>Service fee (2%)</dt><dd>{taka(q.fee)}</dd></div>
        <div className="kv"><dt>Total for {shortDate(start)} – {shortDate(end)}</dt><dd>{taka(q.total)}</dd></div>
        <div className="booker-total"><span>20% advance due now</span><strong>{taka(q.advance)}</strong></div>
        <div className="kv"><dt className="tiny muted">Balance when you move out</dt><dd className="tiny muted">{taka(q.balanceDue)}</dd></div>
      </dl>
      <div className="hold-rules">
        <p><Icon name="calendar" size={15} stroke={2.2} /><span>Move in any time from <strong>{shortDate(start)}</strong>. Show your QR pass at the gate.</span></p>
        <p><Icon name="coins" size={15} stroke={2.2} /><span>You’re charged per day. Move out early and you pay only for the days used.</span></p>
      </div>
      <button className="btn signal lg block" disabled={conflict}
        onClick={() => navigate(`/book/${space.id}?qty=${qty}&term=day&count=${days}&start=${start}`)}>
        {conflict ? 'Not available for these dates' : `Book ${days} ${days === 1 ? 'day' : 'days'} · pay ${taka(q.advance)} now`}
      </button>
    </>
  );
}

const LEASE_MONTHS = [1, 3, 6, 12];

/** Shops, truck yards and dock contracts are leased by the month. */
function LeaseBooker({ space }) {
  const st = useApp();
  const bounds = qtyBounds(space);
  const unit = unitOf(space);
  const single = space.capacity === 1;
  const [qty, setQty] = useState(1);
  const [months, setMonths] = useState(3);
  const [start, setStart] = useState(addDays(dayKey(), 7));
  const q = termQuote(space, qty, 'month', months);
  const rem = remainingTermCapacity(st, space, start, 'month', months);
  const conflict = qty > rem;
  return (
    <>
      {!single && (
        <div className="fieldset">
          <span className="label">Number of {unit}s</span>
          <Stepper value={qty} onChange={setQty} {...bounds} label="Quantity" suffix={`of ${space.capacity}`} />
        </div>
      )}
      <div className="fieldset">
        <span className="label">Lease length</span>
        <Segmented value={months} onChange={setMonths} label="Lease length" options={LEASE_MONTHS.map((n) => ({ value: n, label: `${n} mo` }))} />
      </div>
      <label className="fieldset"><span className="label">Lease starts</span>
        <input type="date" className="field" value={start} min={dayKey()} onChange={(e) => e.target.value && setStart(e.target.value)} />
      </label>
      {conflict && <p className="field-error">{rem === 0 ? 'Already leased for part of this period. Try a later start date.' : `Only ${rem} ${unit}s free for this period.`}</p>}
      <dl className="booker-sum">
        <div className="kv"><dt>{single ? '' : `${qty} ${unit}${qty > 1 ? 's' : ''} × `}{months} {months === 1 ? 'month' : 'months'} × {taka(space.rate)}</dt><dd>{taka(q.subtotal)}</dd></div>
        <div className="kv"><dt>Service fee (2%)</dt><dd>{taka(q.fee)}</dd></div>
        <div className="kv"><dt>Total lease</dt><dd>{taka(q.total)}</dd></div>
        <div className="booker-total"><span>20% advance due now</span><strong>{taka(q.advance)}</strong></div>
        <div className="kv"><dt className="tiny muted">Balance at the end of the lease</dt><dd className="tiny muted">{taka(q.balanceDue)}</dd></div>
      </dl>
      <div className="hold-rules">
        <p><Icon name="calendar" size={15} stroke={2.2} /><span>The lease runs from <strong>{shortDate(start)}</strong> for {months} {months === 1 ? 'month' : 'months'}. Collect the keys or show your pass any time from that day.</span></p>
      </div>
      <button className="btn signal lg block" disabled={conflict}
        onClick={() => navigate(`/book/${space.id}?qty=${qty}&term=month&count=${months}&start=${start}`)}>
        {conflict ? 'Not available for this period' : `Lease · pay ${taka(q.advance)} now`}
      </button>
    </>
  );
}

const GOODS = ['Palletised goods', 'Machinery or equipment', 'Raw materials', 'Finished goods', 'Vehicles or trailers', 'Other'];

function RequestBooker({ space }) {
  const [form, setForm] = useState({ start: addDays(dayKey(), 7), end: addDays(dayKey(), 36), goods: GOODS[0], size: '', note: '' });
  const set = (p) => setForm((f) => ({ ...f, ...p }));
  const valid = form.size.trim().length >= 1;
  const days = Math.max(1, daysInclusive(form.start, form.end));
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    const b = actions.requestSpace(space, { start: form.start, days, goods: form.goods, size: form.size.trim(), note: form.note.trim() });
    toast('Request sent. You’ll get a price from the host.', { icon: 'arrowUpRight' });
    navigate(`/trips/${b.ref}`);
  };
  return (
    <form className="stack" onSubmit={submit}>
      <p className="request-note"><Icon name="info" size={16} /><span>Every {space.type.toLowerCase()} is laid out differently, so tell the host what you need to store. They reply with a price for your dates. You pay only if you accept.</span></p>
      <label className="fieldset"><span className="label">What will you store?</span>
        <select className="field" value={form.goods} onChange={(e) => set({ goods: e.target.value })}>{GOODS.map((g) => <option key={g}>{g}</option>)}</select>
      </label>
      <label className="fieldset"><span className="label">Roughly how much?</span>
        <input className="field" value={form.size} onChange={(e) => set({ size: e.target.value })} placeholder={space.type === 'Container Storage' ? 'e.g. 2 containers (20 ft)' : 'e.g. 40 pallets, or 2,000 sq ft'} />
      </label>
      <DateRange start={form.start} end={form.end} onChange={(a, b) => set({ start: a, end: b })} />
      <span className="field-hint">{days} {days === 1 ? 'day' : 'days'} · charged per day once you accept a price.</span>
      <label className="fieldset"><span className="label">Anything else? (optional)</span><textarea className="field" rows={3} value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Access times, forklift needs, cover…" /></label>
      <button className="btn signal lg block" disabled={!valid}>Send request</button>
      <p className="tiny muted center">Guide price: {taka(space.rate)} per {unitOf(space)} per month, about {taka2(dailyRate(space.rate))} per day.</p>
    </form>
  );
}

function MessageHost({ open, onClose, host, space }) {
  const [text, setText] = useState('');
  const prompts = ['Is there forklift support?', 'Can a 10-ton truck get in?', 'Do you invoice monthly?'];
  return (
    <Sheet open={open} onClose={onClose} title={`Message ${host.name.split(' ')[0]}`} eyebrow={space.name}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onClose(); setText(''); toast(`Sent to ${host.name}. Usually replies in ${host.response}.`, { icon: 'arrowUpRight' }); }}>
        <div className="row wrap" style={{ gap: 6 }}>{prompts.map((p) => <button type="button" key={p} className="chip" onClick={() => setText(p)}>{p}</button>)}</div>
        <textarea className="field" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about access, equipment or terms…" data-autofocus aria-label="Message" />
        <button className="btn signal" disabled={!text.trim()}>Send message</button>
      </form>
    </Sheet>
  );
}

export default function SpaceDetail({ params }) {
  const st = useApp();
  const space = spaceById(st, params.id);
  const [tab, setTab] = useState('photos');
  const [messaging, setMessaging] = useState(false);
  if (!space) return <NotFound />;
  const host = hostOf(space);
  const price = priceParts(space);
  const request = isRequestOnly(space);
  const tabs = [{ value: 'photos', label: 'Photos' }, { value: 'map', label: 'Map' }];

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast('Link copied', { icon: 'link' }); }
    catch { toast('Couldn’t copy. Use the address bar.', { tone: 'stop', icon: 'alert' }); }
  };

  return (
    <div className="page detail">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/explore">Explore</a><Icon name="chevron" size={12} />
        <a href={`#/explore?cat=${encodeURIComponent(space.type)}`}>{space.type}</a>
      </nav>

      <div className="detail-grid">
        <div className="detail-main">
          <header className="detail-head">
            <div className="row wrap" style={{ gap: 6 }}>
              <span className="tag">{space.type}</span>
              {space.per === 'hour' && <span className="tag go">By the hour</span>}
              {request && <span className="tag amber">Price on request</span>}
              {space.host === 'you' && <span className="tag signal">Your listing</span>}
            </div>
            <h1 className="h1">{space.name}</h1>
            <div className="detail-sub">
              <span><Icon name="pin" size={15} />{space.area} · {distanceKm(space).toFixed(1)} km away</span>
              {space.rating && <span className="stars"><Icon name="star" size={14} />{space.rating.toFixed(1)} ({space.reviews})</span>}
              <span className="detail-actions">
                <SaveButton id={space.id} />
                <button className="btn icon sm quiet" onClick={share} aria-label="Copy link"><Icon name="share" /></button>
              </span>
            </div>
          </header>

          <div className="detail-media-bar">
            <Segmented size="sm" value={tab} onChange={setTab} options={tabs} label="Media" />
            {tab === 'map' && <span className="tiny muted truncate">{addressOf(space)}</span>}
          </div>
          {tab === 'photos' ? <Gallery space={space} /> : (
            <div className="detail-media">
              <SpaceMap spaces={[space]} selectedId={space.id} center={space.ll} zoom={16} pinLabel={pinLabel} />
            </div>
          )}

          <section className="spec-sheet" aria-label="Specifications">
            <div className="spec"><span className="label">Capacity</span><strong>{capacityLabel(space)}</strong></div>
            {space.specs.map(([k, v]) => <div className="spec" key={k}><span className="label">{k}</span><strong>{v}</strong></div>)}
          </section>

          <section className="detail-section">
            <h2 className="h2">About this space</h2>
            <p className="lede">{space.desc}</p>
            <ul className="amenities">{space.amenities.map((a) => <li key={a}><Icon name="check" size={15} stroke={2.2} />{a}</li>)}</ul>
          </section>

          <section className="detail-section" aria-labelledby="where-h">
            <h2 className="h2" id="where-h">Where it is</h2>
            <div className="detail-location">
              <Address space={space} />
              <SpaceMap mini spaces={[space]} selectedId={space.id} center={space.ll} zoom={16} pinLabel={pinLabel} />
            </div>
          </section>

          <section className="detail-section host-card">
            <span className="avatar lg">{host.name.split(' ').map((p) => p[0]).join('')}</span>
            <div className="grow">
              <h3 className="h3">{space.host === 'you' ? `${host.name} (you)` : host.name}</h3>
              <p className="small muted">{host.org} · host since {host.since} · replies in about {host.response}</p>
            </div>
            {space.host === 'you'
              ? <button className="btn ghost" onClick={() => navigate(`/host/listing/${space.id}`)}><Icon name="edit" />Manage listing</button>
              : <button className="btn ghost" onClick={() => setMessaging(true)}>Message host</button>}
          </section>
        </div>

        <aside className="booker" aria-label={request ? 'Request a price' : 'Book'}>
          <div className="booker-card">
            <div className="booker-price"><strong>{price.amount}</strong><span className="muted small">{price.unit}</span></div>
            {{ hourly: <HourlyBooker space={space} />, daily: <DailyBooker space={space} />, request: <RequestBooker space={space} />, lease: <LeaseBooker space={space} /> }[bookingStyle(space)]}
          </div>
        </aside>
      </div>

      <div className="mobile-reserve">
        <span><strong>{price.amount}</strong> <span className="tiny muted">{price.unit}</span></span>
        <button className="btn signal" onClick={() => document.querySelector('.booker')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          {{ hourly: 'Hold a spot', daily: 'Choose dates', request: 'Request a price', lease: 'Lease' }[bookingStyle(space)]}
        </button>
      </div>
      <MessageHost open={messaging} onClose={() => setMessaging(false)} host={host} space={space} />
    </div>
  );
}
