import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { FACILITIES } from '../lib/data.js';
import { cx, num, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { unitOf } from '../lib/space.js';
import { actions, quote, slotStates, spaceById, useApp } from '../lib/store.js';
import { dayKey, durationLabel, fullDate, rangeLabel, shortDate, SLOT } from '../lib/time.js';
import { Plate } from '../ui/bits.jsx';
import { Blueprint } from '../ui/Blueprint.jsx';
import { GatePass } from '../ui/GatePass.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import { PlateBuilder } from '../ui/PlateBuilder.jsx';
import { downloadIcs } from '../lib/ics.js';
import NotFound from './NotFound.jsx';
import './checkout.css';

const METHODS = [
  { id: 'bKash', label: 'bKash', note: 'Mobile wallet', field: 'Wallet number', placeholder: '01X-XXXX-XXXX' },
  { id: 'Nagad', label: 'Nagad', note: 'Mobile wallet', field: 'Wallet number', placeholder: '01X-XXXX-XXXX' },
  { id: 'Card', label: 'Card', note: 'Visa or Mastercard', field: 'Card number', placeholder: '4242 4242 4242 4242' },
  { id: 'Invoice', label: 'Company invoice', note: 'Net 15 · for verified businesses', field: 'PO number (optional)', placeholder: 'PO-2026-118' },
];

const STAGES = ['Authorising payment', 'Holding your slot', 'Issuing your pass'];

export default function Checkout({ params, query }) {
  const st = useApp();
  const space = spaceById(st, params.id);
  const [plate, setPlate] = useState(st.profile.vehicles[0] ?? '');
  const [adding, setAdding] = useState(st.profile.vehicles.length === 0);
  const [method, setMethod] = useState(st.profile.pay ?? 'bKash');
  const [account, setAccount] = useState('');
  const [agree, setAgree] = useState(true);
  const [stage, setStage] = useState(-1);
  const [done, setDone] = useState(null);

  const hourly = space?.per === 'hour';
  const draft = useMemo(() => (hourly
    ? { date: query.date ?? dayKey(), from: Number(query.from ?? 600), to: Number(query.to ?? 720) }
    : { qty: Number(query.qty ?? 1), months: Number(query.months ?? 1), start: query.start ?? dayKey() }), [hourly, query]);

  useEffect(() => {
    if (!plate && st.profile.vehicles[0]) setPlate(st.profile.vehicles[0]);
  }, [st.profile.vehicles, plate]);

  if (!space) return <NotFound />;
  const q = quote(space, draft);
  const unit = unitOf(space);
  const m = METHODS.find((x) => x.id === method);
  const facility = space.gate ? FACILITIES[space.gate] : null;

  const stillFree = () => {
    if (!hourly) return true;
    const states = slotStates(st, space, draft.date);
    return states.slice(draft.from / SLOT, draft.to / SLOT).every((s) => s === 'open');
  };

  const pay = () => {
    if (!plate) return toast('Add the vehicle that will arrive', { tone: 'stop', icon: 'alert' });
    if (!stillFree()) {
      toast('Someone just took part of that window. Pick another time.', { tone: 'stop', icon: 'alert' });
      return navigate(`/space/${space.id}`);
    }
    setStage(0);
    STAGES.forEach((_, i) => setTimeout(() => setStage(i + 1), 650 * (i + 1)));
    setTimeout(() => {
      const b = actions.createBooking(space, { ...draft, plate, pay: method });
      actions.updateProfile({ pay: method });
      setDone(b);
      setStage(-1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 650 * STAGES.length + 300);
  };

  if (done) {
    const live = st.bookings.find((b) => b.ref === done.ref) ?? done;
    return (
      <div className="page page-narrow confirm">
        <motion.div className="confirm-head" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <motion.span className="confirm-check" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 14, delay: 0.1 }}>
            <Icon name="check" size={28} stroke={2.6} />
          </motion.span>
          <p className="label">Booking {live.ref} · paid with {live.pay}</p>
          <h1 className="h1">You’re booked.</h1>
          <p className="lede">{facility ? `Show this pass at ${facility.name}, ${facility.gate}. The guard matches your plate to the booking.` : 'Your pass and receipt are saved under Bookings.'}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40, rotateX: 25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.25, type: 'spring', stiffness: 120, damping: 16 }}>
          <GatePass booking={live} space={space} />
        </motion.div>
        <div className="confirm-actions">
          <button className="btn signal lg" onClick={() => navigate(`/trips/${live.ref}`)}>Open booking<Icon name="arrow" /></button>
          <button className="btn ghost lg" onClick={() => { downloadIcs(live, space); toast('Calendar file downloaded', { icon: 'calendar' }); }}><Icon name="calendar" />Add to calendar</button>
          {facility && <button className="btn ghost lg" onClick={() => window.open('#/gate', '_blank')}><Icon name="arrowUpRight" />Open the gate in a new tab</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="page checkout">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/explore">Explore</a><Icon name="chevron" size={12} />
        <a href={`#/space/${space.id}`}>{space.name}</a><Icon name="chevron" size={12} /><span aria-current="page">Checkout</span>
      </nav>
      <div className="checkout-grid">
        <div className="checkout-steps">
          <h1 className="h1">Confirm and pay</h1>

          <section className="co-step">
            <header><span className="co-num mono">01</span><h2 className="h2">Vehicle</h2></header>
            <p className="muted small">{facility ? 'The gate reads this plate on arrival, so it has to match the vehicle that comes.' : 'Used on your pass for site access.'}</p>
            <div className="vehicle-grid" role="radiogroup" aria-label="Vehicle">
              {st.profile.vehicles.map((v) => (
                <button key={v} role="radio" aria-checked={plate === v} className={cx('vehicle-opt', plate === v && 'on')} onClick={() => setPlate(v)}>
                  <Plate plate={v} size="md" />
                  <span className="vehicle-check"><Icon name="check" size={14} stroke={2.6} /></span>
                </button>
              ))}
              <button className={cx('vehicle-opt vehicle-add', adding && 'on')} onClick={() => setAdding((a) => !a)} aria-expanded={adding}>
                <Icon name="plus" />Add a vehicle
              </button>
            </div>
            <AnimatePresence>
              {adding && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                  <PlateBuilder onAdd={(p) => { if (actions.addVehicle(p)) { setPlate(p); setAdding(false); toast('Vehicle added to your profile', { icon: 'truck' }); } else toast('That vehicle is already saved', { tone: 'stop', icon: 'alert' }); }} />
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <section className="co-step">
            <header><span className="co-num mono">02</span><h2 className="h2">Payment</h2></header>
            <div className="method-grid" role="radiogroup" aria-label="Payment method">
              {METHODS.map((x) => (
                <button key={x.id} role="radio" aria-checked={method === x.id} className={cx('method', method === x.id && 'on')} onClick={() => setMethod(x.id)}>
                  <span className="method-radio" />
                  <span className="grow"><strong>{x.label}</strong><span className="muted small">{x.note}</span></span>
                </button>
              ))}
            </div>
            <label className="fieldset" style={{ marginTop: 14 }}>
              <span className="label">{m.field}</span>
              <input className="field mono" value={account} onChange={(e) => setAccount(e.target.value)} placeholder={m.placeholder} autoComplete="off" />
              <span className="field-hint">Simulated. Nothing is charged and no details are stored or sent.</span>
            </label>
          </section>

          <section className="co-step">
            <header><span className="co-num mono">03</span><h2 className="h2">House rules</h2></header>
            <ul className="rules">
              {hourly ? <>
                <li>Arrive within your window. The gate allows 15 minutes early.</li>
                <li>Extend from your pass if the bay is still free; otherwise depart on time.</li>
                <li>Free cancellation until the window starts.</li>
              </> : <>
                <li>Move in from {fullDate(draft.start)}. Access per site hours.</li>
                <li>Monthly renewal unless cancelled 7 days before term end.</li>
                <li>Free cancellation until 48 hours before move-in.</li>
              </>}
            </ul>
            <label className="agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>I agree to the host’s rules and Spotto’s booking terms.</span></label>
          </section>
        </div>

        <aside className="co-summary">
          <div className="co-card">
            <div className="co-art"><Blueprint type={space.type} seed={space.id} label={space.name} /></div>
            <div className="co-body">
              <p className="label">{space.type} · {space.area}</p>
              <h3 className="h3">{space.name}</h3>
              <dl>
                {hourly ? <>
                  <div className="kv"><dt>Date</dt><dd>{fullDate(draft.date)}</dd></div>
                  <div className="kv"><dt>Window</dt><dd className="mono">{rangeLabel(draft.from, draft.to)} · {durationLabel(draft.to - draft.from)}</dd></div>
                </> : <>
                  <div className="kv"><dt>Reserved</dt><dd>{unit === 'sq ft' ? `${num(draft.qty)} sq ft` : `${draft.qty} ${unit}${draft.qty > 1 ? 's' : ''}`}</dd></div>
                  <div className="kv"><dt>Term</dt><dd>{draft.months} {draft.months === 1 ? 'month' : 'months'} from {shortDate(draft.start)}</dd></div>
                </>}
                <div className="kv"><dt>{q.basis}</dt><dd className="mono">{taka(q.subtotal)}</dd></div>
                <div className="kv"><dt>Service fee · 2%</dt><dd className="mono">{taka(q.fee)}</dd></div>
              </dl>
              <div className="booker-total"><span>Total</span><strong className="mono">{taka(q.total)}</strong></div>
              <button className="btn signal lg block" onClick={pay} disabled={!agree || stage >= 0 || !plate}>
                Pay {taka(q.total)} with {method}<Icon name="arrow" />
              </button>
              <p className="tiny muted center">Demo payment. Your browser stores the booking.</p>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {stage >= 0 && (
          <motion.div className="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="processing-card">
              <div className="processing-bar"><motion.span animate={{ width: `${(stage / STAGES.length) * 100}%` }} transition={{ duration: 0.5 }} /></div>
              {STAGES.map((s, i) => (
                <div key={s} className={cx('processing-step', i < stage && 'done', i === stage && 'now')}>
                  <span className="processing-dot">{i < stage ? <Icon name="check" size={13} stroke={3} /> : null}</span>{s}{i === stage && <span className="ellipsis" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
