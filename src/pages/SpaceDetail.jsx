import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, FACILITIES, HOSTS, photoUrl } from '../lib/data.js';
import { cx, num, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { capacityLabel, distanceKm, pinLabel, priceParts, qtyBounds, unitOf } from '../lib/space.js';
import { quote, slotStates, spaceById, useApp } from '../lib/store.js';
import { addDays, dayKey, dayName, durationLabel, shortDate, slotLabel, SLOT } from '../lib/time.js';
import { CityMap } from '../map/CityMap.jsx';
import { Segmented, Stepper, Ticker } from '../ui/bits.jsx';
import { Blueprint } from '../ui/Blueprint.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';
import { SaveButton } from '../ui/SpaceCard.jsx';
import { TimeRuler } from '../ui/TimeRuler.jsx';
import NotFound from './NotFound.jsx';
import './detail.css';

function firstOpenRun(states, minLen = 2) {
  for (let i = 0; i < 48; i++) {
    if (states[i] !== 'open') continue;
    let j = i;
    while (j < 48 && states[j] === 'open' && j - i < minLen) j++;
    if (j - i >= 1) return { from: i, to: j };
  }
  return null;
}

function HourlyBooker({ space }) {
  const st = useApp();
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i)), []);
  const dayStates = useMemo(() => Object.fromEntries(days.map((d) => [d, slotStates(st, space, d)])), [st, space, days]);
  const firstDay = days.find((d) => dayStates[d].includes('open')) ?? days[0];
  const [day, setDay] = useState(firstDay);
  const states = dayStates[day];
  const [sel, setSel] = useState(() => firstOpenRun(dayStates[firstDay], 2));

  useEffect(() => {
    // Keep the selection valid when the day changes or another tab books a slot.
    if (!sel || states.slice(sel.from, sel.to).some((s) => s !== 'open')) setSel(firstOpenRun(states, 2));
  }, [day, states]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = sel ? quote(space, { from: sel.from * SLOT, to: sel.to * SLOT }) : null;
  const openCount = (d) => dayStates[d].filter((s) => s === 'open').length;

  return (
    <>
      <div className="day-strip" role="radiogroup" aria-label="Day">
        {days.map((d) => {
          const n = openCount(d);
          return (
            <button key={d} role="radio" aria-checked={d === day} className={cx('day-chip', d === day && 'on', !n && 'none')} onClick={() => setDay(d)}>
              <span className="label">{dayName(d)}</span>
              <strong className="mono">{shortDate(d).split(' ')[0]}</strong>
              <span className="day-bar"><span style={{ width: `${Math.min(100, (n / 26) * 100)}%` }} /></span>
            </button>
          );
        })}
      </div>
      {states.includes('open') || states.includes('full') || states.includes('past') ? (
        <TimeRuler states={states} value={sel} onChange={setSel} isToday={day === dayKey()} />
      ) : (
        <p className="closed-note">Closed on {dayName(day).toLowerCase() === 'today' ? 'today' : dayName(day)}. Pick another day.</p>
      )}
      <div className="booker-sum">
        {sel ? (
          <>
            <div className="kv"><dt>Window</dt><dd className="mono">{slotLabel(sel.from)}–{sel.to >= 48 ? '24:00' : slotLabel(sel.to)} · {durationLabel((sel.to - sel.from) * SLOT)}</dd></div>
            <div className="kv"><dt>{q.basis}</dt><dd className="mono">{taka(q.subtotal)}</dd></div>
            <div className="kv"><dt>Service fee · 2%</dt><dd className="mono">{taka(q.fee)}</dd></div>
            <div className="booker-total"><span>Total</span><strong className="mono"><Ticker value={q.total} format={taka} duration={0.5} /></strong></div>
          </>
        ) : <p className="muted small">Drag across the open slots to choose a window.</p>}
      </div>
      <button className="btn signal lg block" disabled={!sel}
        onClick={() => navigate(`/book/${space.id}?date=${day}&from=${sel.from * SLOT}&to=${sel.to * SLOT}`)}>
        Reserve {sel ? durationLabel((sel.to - sel.from) * SLOT) : ''}<Icon name="arrow" />
      </button>
    </>
  );
}

function MonthlyBooker({ space }) {
  const bounds = qtyBounds(space);
  const unit = unitOf(space);
  const [qty, setQty] = useState(unit === 'sq ft' ? Math.min(1000, space.capacity) : 1);
  const [months, setMonths] = useState(3);
  const [start, setStart] = useState(addDays(dayKey(), 7));
  const q = quote(space, { qty, months });
  return (
    <>
      <div className="fieldset">
        <span className="label">{unit === 'sq ft' ? 'Floor area' : `${unit[0].toUpperCase()}${unit.slice(1)}s`}</span>
        <Stepper value={qty} onChange={setQty} {...bounds} label="Quantity" suffix={unit === 'sq ft' ? 'sq ft' : `of ${space.capacity}`} />
        {unit === 'sq ft' && <input type="range" className="range" min={bounds.min} max={bounds.max} step={bounds.step} value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-label="Floor area" />}
      </div>
      <div className="fieldset">
        <span className="label">Term</span>
        <Segmented value={months} onChange={setMonths} label="Months" options={[1, 3, 6, 12].map((m) => ({ value: m, label: `${m} mo` }))} />
      </div>
      <label className="fieldset">
        <span className="label">Move-in date</span>
        <input type="date" className="field" value={start} min={dayKey()} onChange={(e) => e.target.value && setStart(e.target.value)} />
      </label>
      <div className="booker-sum">
        <div className="kv"><dt>{q.basis}</dt><dd className="mono">{taka(q.subtotal)}</dd></div>
        <div className="kv"><dt>Service fee · 2%</dt><dd className="mono">{taka(q.fee)}</dd></div>
        <div className="booker-total"><span>Total for {months} {months === 1 ? 'month' : 'months'}</span><strong className="mono"><Ticker value={q.total} format={taka} duration={0.5} /></strong></div>
      </div>
      <button className="btn signal lg block" onClick={() => navigate(`/book/${space.id}?qty=${qty}&months=${months}&start=${start}`)}>
        Reserve {unit === 'sq ft' ? `${num(qty)} sq ft` : `${qty} ${unit}${qty > 1 ? 's' : ''}`}<Icon name="arrow" />
      </button>
    </>
  );
}

function MessageHost({ open, onClose, host, space }) {
  const [text, setText] = useState('');
  const prompts = ['Is there forklift support on site?', 'Can a 10-ton truck turn in the yard?', 'Do you invoice monthly with VAT?'];
  return (
    <Sheet open={open} onClose={onClose} title={`Message ${host.name.split(' ')[0]}`} eyebrow={space.name}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onClose(); setText(''); toast(`Sent to ${host.name}. Typical reply in ${host.response}.`, { icon: 'arrowUpRight' }); }}>
        <div className="row wrap" style={{ gap: 6 }}>
          {prompts.map((p) => <button type="button" key={p} className="chip" onClick={() => setText(p)}>{p}</button>)}
        </div>
        <textarea className="field" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about access, equipment or terms…" data-autofocus aria-label="Message" />
        <p className="tiny muted">Demo only: messages are not delivered to anyone.</p>
        <button className="btn signal" disabled={!text.trim()}>Send message<Icon name="arrow" /></button>
      </form>
    </Sheet>
  );
}

export default function SpaceDetail({ params }) {
  const st = useApp();
  const space = spaceById(st, params.id);
  const [tab, setTab] = useState('plan');
  const [messaging, setMessaging] = useState(false);
  if (!space) return <NotFound />;
  const host = HOSTS[space.host] ?? HOSTS.h1;
  const price = priceParts(space);
  const facility = space.gate ? FACILITIES[space.gate] : null;
  const tabs = [{ value: 'plan', label: 'Plan', icon: 'layers' }, ...(space.photo ? [{ value: 'photo', label: 'Photo', icon: 'camera' }] : []), { value: 'map', label: 'Location', icon: 'pin' }];

  const share = async () => {
    const url = window.location.href;
    try { await navigator.clipboard.writeText(url); toast('Link copied to clipboard', { icon: 'link' }); }
    catch { toast('Copy failed. The address bar has the link.', { tone: 'stop', icon: 'alert' }); }
  };

  return (
    <div className="page detail">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/explore">Explore</a><Icon name="chevron" size={12} />
        <a href={`#/explore?cat=${encodeURIComponent(space.type)}`}>{space.type}</a><Icon name="chevron" size={12} />
        <span aria-current="page">{space.name}</span>
      </nav>

      <div className="detail-grid">
        <div className="detail-main">
          <header className="detail-head">
            <div className="row wrap" style={{ gap: 8 }}>
              <span className="tag ink">{CATEGORIES[space.type].code} · {space.type}</span>
              {space.per === 'hour' && <span className="tag go"><Icon name="clock" size={12} stroke={2} />Bookable by the hour</span>}
              {space.host === 'you' && <span className="tag amber">Your listing</span>}
            </div>
            <h1 className="h1 detail-title">{space.name}</h1>
            <div className="detail-sub">
              <span><Icon name="pin" size={15} />{space.area} · {distanceKm(space).toFixed(1)} km away</span>
              {space.rating && <span className="stars"><Icon name="star" size={14} />{space.rating.toFixed(1)} · {space.reviews} reviews</span>}
              <span className="detail-actions">
                <SaveButton id={space.id} />
                <button className="btn icon sm quiet" onClick={share} aria-label="Copy link"><Icon name="share" /></button>
              </span>
            </div>
          </header>

          <div className="detail-media">
            <AnimatePresence mode="wait">
              <motion.div key={tab} className="detail-media-inner" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                {tab === 'plan' && <Blueprint type={space.type} seed={space.id} label={space.name} className="detail-bp" />}
                {tab === 'photo' && <img src={photoUrl(space.photo)} alt={`Interior of ${space.name}`} className="detail-photo" />}
                {tab === 'map' && <CityMap mode="mini" spaces={[space]} selectedId={space.id} center={space.at} width={620} pinLabel={pinLabel} trafficDensity={0.6} />}
              </motion.div>
            </AnimatePresence>
            <div className="detail-media-tabs"><Segmented size="sm" value={tab} onChange={setTab} options={tabs} label="Media" /></div>
            {tab === 'plan' && <span className="detail-sheet mono">DWG {CATEGORIES[space.type].code}-{String(space.id).padStart(3, '0')} · NOT TO SCALE</span>}
            {tab === 'photo' && <span className="detail-sheet mono">ILLUSTRATIVE IMAGE</span>}
          </div>

          <section className="spec-sheet" aria-label="Specifications">
            <div className="spec"><span className="label">Capacity</span><strong>{capacityLabel(space)}</strong></div>
            {space.specs.map(([k, v]) => <div className="spec" key={k}><span className="label">{k}</span><strong>{v}</strong></div>)}
          </section>

          <section className="detail-section">
            <h2 className="h2">About the space</h2>
            <p className="lede">{space.desc}</p>
            {space.detail && <p className="muted" style={{ marginTop: 10 }}><strong>{space.detail[0]}:</strong> {space.detail[1]}</p>}
            <ul className="amenities">
              {space.amenities.map((a) => <li key={a}><Icon name="check" size={15} stroke={2.2} />{a}</li>)}
            </ul>
          </section>

          {facility && (
            <section className="detail-section gate-explainer">
              <div className="gate-explainer-icon"><Icon name="shield" size={22} /></div>
              <div>
                <h2 className="h3">Arrive with a gate pass</h2>
                <p className="muted small">{facility.name} · {facility.gate}. Your booking includes a pass with a QR code. The guard scans your registration plate and checks the window. Drivers do not need to call ahead.</p>
              </div>
            </section>
          )}

          <section className="detail-section host-card">
            <span className="host-avatar">{host.name.split(' ').map((p) => p[0]).join('')}</span>
            <div className="grow">
              <p className="label">Hosted by</p>
              <h3 className="h3">{space.host === 'you' ? `${host.name} (you)` : host.name}</h3>
              <p className="small muted">{host.org} · on Spotto since {host.since} · replies in about {host.response}</p>
            </div>
            {space.host === 'you'
              ? <button className="btn ghost" onClick={() => navigate(`/host/listing/${space.id}`)}><Icon name="edit" />Manage listing</button>
              : <button className="btn ghost" onClick={() => setMessaging(true)}><Icon name="arrowUpRight" />Message host</button>}
          </section>
        </div>

        <aside className="booker" aria-label="Reserve">
          <div className="booker-card">
            <div className="booker-price">
              <strong className="mono">{price.amount}</strong><span className="muted small">{price.unit}</span>
              {space.instant && <span className="tag signal booker-instant"><Icon name="bolt" size={12} />Instant</span>}
            </div>
            {space.per === 'hour' ? <HourlyBooker space={space} /> : <MonthlyBooker space={space} />}
            <p className="tiny muted center">You won’t be charged yet. Payments are simulated.</p>
          </div>
        </aside>
      </div>
      <div className="mobile-reserve">
        <span><strong className="mono">{price.amount}</strong> <span className="tiny muted">{price.unit}</span></span>
        <button className="btn signal" onClick={() => document.querySelector('.booker')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          {space.per === 'hour' ? 'Choose a time' : 'Reserve'}<Icon name="arrow" size={16} />
        </button>
      </div>
      <MessageHost open={messaging} onClose={() => setMessaging(false)} host={host} space={space} />
    </div>
  );
}
