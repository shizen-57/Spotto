import { useEffect, useMemo, useState } from 'react';
import { HOLD_MINUTES, hourlyAdvance, LONG_HOLD_HOURS } from '../lib/data.js';
import { cx, num, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { capacityLabel, distanceKm, hostOf, isRequestOnly, pinLabel, priceParts, qtyBounds, unitOf } from '../lib/space.js';
import { actions, arrivalStates, freeNow, remainingTermCapacity, spaceById, termArrivalSlots, termQuote, useApp } from '../lib/store.js';
import { addDays, dayKey, dayName, hhmm, shortDate, SLOT } from '../lib/time.js';
import { SpaceMap } from '../map/SpaceMap.jsx';
import { Segmented, Stepper } from '../ui/bits.jsx';
import { Gallery } from '../ui/Gallery.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';
import { SaveButton } from '../ui/SpaceCard.jsx';
import NotFound from './NotFound.jsx';
import './detail.css';

const PERIODS = [['Night', 0, 12], ['Morning', 12, 24], ['Afternoon', 24, 34], ['Evening', 34, 48]];

function HourlyBooker({ space }) {
  const st = useApp();
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i)), []);
  const states = useMemo(() => Object.fromEntries(days.map((d) => [d, arrivalStates(st, space, d)])), [st, space, days]);
  const [day, setDay] = useState(() => days.find((d) => states[d].includes('open')) ?? days[0]);
  const [slot, setSlot] = useState(null);
  const today = states[day];
  // Only offer parts of the day that have times to choose; start on the first one with a free time.
  const periods = PERIODS.filter(([, a, z]) => today.slice(a, z).some((x) => x === 'open' || x === 'full'));
  const firstOpen = periods.find(([, a, z]) => today.slice(a, z).includes('open'))?.[0] ?? periods[0]?.[0];
  const [period, setPeriod] = useState(firstOpen);
  useEffect(() => { if (!periods.some(([n]) => n === period)) setPeriod(firstOpen); }, [day]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (slot != null && today[slot] !== 'open') setSlot(null); }, [today, slot]);
  const free = freeNow(st, space);
  const adv = hourlyAdvance(space);
  const openSlots = today.map((x, i) => (x === 'open' ? i : -1)).filter((i) => i >= 0);
  const recSlot = openSlots[0] ?? null;

  return (
    <>
      {free != null && <p className={cx('free-now', free > 0 && 'on')}><span className="dot" />{free > 0 ? `${free} of ${space.capacity} free right now` : 'Full or closed right now'}</p>}
      {recSlot != null && slot !== recSlot && (
        <button type="button" className="chip" style={{ marginBottom: 8 }} onClick={() => {
          setSlot(recSlot);
          const p = PERIODS.find(([, a, z]) => recSlot >= a && recSlot < z)?.[0];
          if (p) setPeriod(p);
        }}>
          <Icon name="sparkle" size={13} />Earliest open slot: {hhmm(recSlot * SLOT)}
        </button>
      )}
      <div className="fieldset">
        <span className="label">Day</span>
        <div className="day-strip" role="radiogroup" aria-label="Day">
          {days.map((d) => {
            const n = states[d].filter((x) => x === 'open').length;
            return (
              <button key={d} role="radio" aria-checked={d === day} className={cx('day-chip', d === day && 'on', !n && 'none')} onClick={() => {
                const st2 = states[d];
                setDay(d); setSlot(null);
                setPeriod(PERIODS.find(([, a, z]) => st2.slice(a, z).includes('open'))?.[0]);
              }}>
                <span className="day-name">{dayName(d)}</span>
                <strong>{shortDate(d).split(' ')[0]}</strong>
              </button>
            );
          })}
        </div>
      </div>
      <div className="fieldset">
        <span className="label">Arrival time</span>
        {today.includes('open') ? <>
          {periods.length > 1 && <Segmented size="sm" value={period} onChange={setPeriod} label="Part of day" options={periods.map(([n]) => n)} />}
          {periods.filter(([n]) => n === period).map(([name, a, z]) => (
            <div key={name} className="slot-grid">
              {today.slice(a, z).map((x, k) => [a + k, x]).filter(([, x]) => x === 'open' || x === 'full').map(([i, x]) => (
                <button key={i} className={cx('time-chip', slot === i && 'on')} disabled={x !== 'open'} onClick={() => setSlot(i)} aria-pressed={slot === i}>
                  {hhmm(i * SLOT)}
                </button>
              ))}
            </div>
          ))}
        </> : <p className="closed-note">No free arrival times on {dayName(day) === 'Today' ? 'today' : dayName(day)}.</p>}
      </div>
      <div className="hold-rules">
        <p><Icon name="check" size={15} stroke={2.2} /><span>Pay <strong>{taka(adv)}</strong> now (20% of {taka(space.rate)}/h) to lock this slot.</span></p>
        <p><Icon name="clock" size={15} stroke={2.2} /><span>Report within <strong>{HOLD_MINUTES} min</strong> ({slot != null ? hhmm(slot * SLOT + HOLD_MINUTES) : 'from booking start'}). If you fail to report within 30 min, the slot is freed and the {taka(adv)} advance is kept in the app.</span></p>
        <p><Icon name="coins" size={15} stroke={2.2} /><span>On checkout, pay {taka(space.rate)}/h for time used (30-min steps), minus the {taka(adv)} advance.</span></p>
      </div>
      <button className="btn signal lg block" disabled={slot == null} onClick={() => navigate(`/book/${space.id}?date=${day}&from=${slot * SLOT}`)}>
        {slot == null ? 'Choose an arrival time' : `Pre-book for ${taka(adv)} · arrive ${hhmm(slot * SLOT)}`}
      </button>
    </>
  );
}

const TERM_COUNTS = { week: [1, 2, 3, 4], month: [1, 3, 6, 12] };

function MonthlyBooker({ space }) {
  const st = useApp();
  const bounds = qtyBounds(space);
  const unit = unitOf(space);
  const single = space.capacity === 1;
  const [qty, setQty] = useState(unit === 'sq ft' ? Math.min(1000, space.capacity) : 1);
  const [term, setTerm] = useState('month');
  const [count, setCount] = useState(1);
  const [start, setStart] = useState(addDays(dayKey(), 1));
  const [arrival, setArrival] = useState(null);
  const q = termQuote(space, qty, term, count);
  const rem = remainingTermCapacity(st, space, start, term, count);
  const conflict = qty > rem;
  const arrivalOptions = useMemo(() => termArrivalSlots(start), [start, st]);
  const firstOpen = arrivalOptions.find((o) => o.state === 'open')?.minutes ?? null;
  const chosenArrival = arrivalOptions.some((o) => o.minutes === arrival && o.state === 'open') ? arrival : firstOpen;

  const switchTerm = (next) => {
    setTerm(next);
    setCount(1);
  };

  return (
    <>
      {!single && (
        <div className="fieldset">
          <span className="label">{unit === 'sq ft' ? 'Floor area' : `Number of ${unit}s`}</span>
          <Stepper value={qty} onChange={setQty} {...bounds} label="Quantity" suffix={unit === 'sq ft' ? 'sq ft' : `of ${space.capacity}`} />
        </div>
      )}
      <div className="fieldset">
        <span className="label">Rental plan</span>
        <Segmented size="sm" value={term} onChange={switchTerm} label="Rental plan"
          options={[{ value: 'week', label: 'Weekly' }, { value: 'month', label: 'Monthly' }]} />
      </div>
      <div className="fieldset">
        <span className="label">Duration</span>
        <Segmented value={count} onChange={setCount} label="Duration"
          options={TERM_COUNTS[term].map((n) => ({ value: n, label: `${n} ${term === 'week' ? 'wk' : 'mo'}` }))} />
      </div>
      <label className="fieldset">
        <span className="label">Start date</span>
        <input type="date" className="field" value={start} min={dayKey()} onChange={(e) => e.target.value && setStart(e.target.value)} />
      </label>
      <div className="fieldset">
        <span className="label">Arrival time on {shortDate(start)}</span>
        <div className="slot-grid">
          {arrivalOptions.map((o) => (
            <button key={o.minutes} type="button" className={cx('time-chip', chosenArrival === o.minutes && 'on')}
              disabled={o.state !== 'open'} onClick={() => setArrival(o.minutes)} aria-pressed={chosenArrival === o.minutes}>
              {hhmm(o.minutes)}
            </button>
          ))}
        </div>
      </div>
      {conflict ? (
        <p className="field-error" style={{ marginBottom: 8 }}>
          {rem === 0 ? 'Already booked for these dates. Choose another start date.' : `Only ${num(rem)} ${unit} available for these dates.`}
        </p>
      ) : (
        <p className="small muted" style={{ marginBottom: 8 }}>
          {single ? 'Slot available for these dates.' : `${num(rem)} of ${num(space.capacity)} ${unit} available for these dates.`}
        </p>
      )}
      <dl className="booker-sum">
        <div className="kv"><dt>{single ? '' : `${num(qty)} ${unit === 'sq ft' ? 'sq ft' : unit + (qty > 1 ? 's' : '')} A� `}{count} {term}{count > 1 ? 's' : ''}</dt><dd>{taka(q.subtotal)}</dd></div>
        <div className="kv"><dt>Service fee (2%)</dt><dd>{taka(q.fee)}</dd></div>
        <div className="kv"><dt>Total contract</dt><dd>{taka(q.total)}</dd></div>
        <div className="booker-total"><span>20% advance due now</span><strong>{taka(q.advance)}</strong></div>
        <div className="kv"><dt className="tiny muted">Balance at checkout</dt><dd className="tiny muted">{taka(q.balanceDue)}</dd></div>
      </dl>
      <div className="hold-rules">
        <p><Icon name="clock" size={15} stroke={2.2} /><span>Pay the <strong>20% advance now</strong>. The final bill is prorated for the time you actually use and settled at checkout.</span></p>
        <p><Icon name="scan" size={15} stroke={2.2} /><span>Scan your QR at check-in. Arrive within <strong>{LONG_HOLD_HOURS} hours</strong> of {chosenArrival != null ? hhmm(chosenArrival) : 'your arrival time'}, or the slot is freed and the advance is kept.</span></p>
      </div>
      <button className="btn signal lg block" disabled={conflict || chosenArrival == null}
        onClick={() => navigate(`/book/${space.id}?qty=${qty}&term=${term}&count=${count}&start=${start}&from=${chosenArrival}`)}>
        {conflict ? 'Slot unavailable for dates' : chosenArrival == null ? 'Choose an arrival time' : `Continue · pay ${taka(q.advance)} now`}
      </button>
    </>
  );
}

const GOODS = ['Palletised goods', 'Machinery or equipment', 'Raw materials', 'Finished goods', 'Vehicles or trailers', 'Other'];

function RequestBooker({ space }) {
  const [form, setForm] = useState({ start: addDays(dayKey(), 7), arrivalFrom: 10 * 60, months: 3, goods: GOODS[0], size: '', note: '' });
  const set = (p) => setForm((f) => ({ ...f, ...p }));
  const valid = form.size.trim().length >= 3;
  const arrivalOptions = useMemo(() => termArrivalSlots(form.start), [form.start]);
  const chosenArrival = arrivalOptions.some((o) => o.minutes === form.arrivalFrom && o.state === 'open')
    ? form.arrivalFrom
    : arrivalOptions.find((o) => o.state === 'open')?.minutes ?? null;
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    const b = actions.requestSpace(space, { ...form, arrivalFrom: chosenArrival ?? form.arrivalFrom, size: form.size.trim(), note: form.note.trim() });
    toast('Request sent. You’ll get a price from the host.', { icon: 'arrowUpRight' });
    navigate(`/trips/${b.ref}`);
  };
  return (
    <form className="stack" onSubmit={submit}>
      <p className="request-note"><Icon name="info" size={16} /><span>The layout of this {space.type.toLowerCase()} varies, so tell the host what you need to store. They reply with a monthly price. If you accept, a 12-hour window opens to pay the first 20%.</span></p>
      <label className="fieldset"><span className="label">What will you store?</span>
        <select className="field" value={form.goods} onChange={(e) => set({ goods: e.target.value })}>{GOODS.map((g) => <option key={g}>{g}</option>)}</select>
      </label>
      <label className="fieldset"><span className="label">Roughly how much?</span>
        <input className="field" value={form.size} onChange={(e) => set({ size: e.target.value })} placeholder={space.type === 'Container Storage' ? 'e.g. One 20 ft container' : 'e.g. 40 pallets, two machines'} />
      </label>
      <div className="two-col">
        <label className="fieldset"><span className="label">From</span><input type="date" className="field" value={form.start} min={dayKey()} onChange={(e) => e.target.value && set({ start: e.target.value })} /></label>
        <label className="fieldset"><span className="label">For</span>
          <select className="field" value={form.months} onChange={(e) => set({ months: Number(e.target.value) })}>{[1, 2, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''}</option>)}</select>
        </label>
      </div>
      <div className="fieldset">
        <span className="label">Arrival time on {shortDate(form.start)}</span>
        <div className="slot-grid">
          {arrivalOptions.map((o) => (
            <button key={o.minutes} type="button" className={cx('time-chip', chosenArrival === o.minutes && 'on')}
              disabled={o.state !== 'open'} onClick={() => set({ arrivalFrom: o.minutes })} aria-pressed={chosenArrival === o.minutes}>
              {hhmm(o.minutes)}
            </button>
          ))}
        </div>
      </div>
      <label className="fieldset"><span className="label">Anything else? (optional)</span><textarea className="field" rows={3} value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Access times, forklift needs, cover…" /></label>
      <button className="btn signal lg block" disabled={!valid}>Send request</button>
      <p className="tiny muted center">Indicative price: {taka(space.rate)} per {unitOf(space)} per month.</p>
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
            {tab === 'map' && <span className="tiny muted">Approximate location</span>}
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
            {space.per === 'hour' ? <HourlyBooker space={space} /> : request ? <RequestBooker space={space} /> : <MonthlyBooker space={space} />}
          </div>
        </aside>
      </div>

      <div className="mobile-reserve">
        <span><strong>{price.amount}</strong> <span className="tiny muted">{price.unit}</span></span>
        <button className="btn signal" onClick={() => document.querySelector('.booker')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          {space.per === 'hour' ? 'Hold a spot' : request ? 'Request a price' : 'Book'}
        </button>
      </div>
      <MessageHost open={messaging} onClose={() => setMessaging(false)} host={host} space={space} />
    </div>
  );
}
