import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { HOLD_MINUTES, hourlyAdvance, TERM_PAYMENT_SPLIT } from '../lib/data.js';
import { lastDay, quoteSubtotal, termUnitLabel } from '../lib/booking.js';
import { cx, num, taka, takaFine } from '../lib/format.js';
import { downloadIcs } from '../lib/ics.js';
import { navigate } from '../lib/router.js';
import { addressOf, needsVehicle, qtyBounds, unitOf } from '../lib/space.js';
import { actions, arrivalStates, bookingByRef, remainingTermCapacity, spaceById, termQuote, useApp } from '../lib/store.js';
import { clockTime, dayKey, fullDate, hhmm, shortDate, SLOT } from '../lib/time.js';
import { Empty, Plate } from '../ui/bits.jsx';
import { SpacePhoto } from '../ui/Photo.jsx';
import { GatePass } from '../ui/GatePass.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import { PlateBuilder } from '../ui/PlateBuilder.jsx';
import NotFound from './NotFound.jsx';
import './checkout.css';

const METHODS = {
  bKash: { label: 'bKash', note: 'Approve in the bKash app' },
  Nagad: { label: 'Nagad', note: 'Approve in the Nagad app' },
  Card: { label: 'Debit or credit card', note: 'Visa, Mastercard, Amex' },
  Invoice: { label: 'Company invoice', note: 'Pay within 15 days' },
};

const digits = (s) => s.replace(/\D/g, '');
function luhn(n) {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return n.length >= 13 && sum % 10 === 0;
}
function expiryValid(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m || +m[1] < 1 || +m[1] > 12) return false;
  const end = new Date(2000 + +m[2], +m[1], 1);
  return end > new Date();
}

function validate(method, f) {
  const e = {};
  if (method === 'bKash' || method === 'Nagad') {
    if (!/^01[3-9]\d{8}$/.test(digits(f.wallet))) e.wallet = 'Enter an 11-digit mobile number starting with 01';
  } else if (method === 'Card') {
    if (f.name.trim().length < 2) e.name = 'Enter the name on the card';
    if (!luhn(digits(f.card))) e.card = 'Check the card number';
    if (!expiryValid(f.expiry)) e.expiry = 'Use MM/YY, not expired';
    if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = '3 or 4 digits';
  } else if (method === 'Invoice') {
    if (f.company.trim().length < 2) e.company = 'Enter the company to invoice';
  }
  return e;
}

const STAGES = { bKash: ['Sending request to bKash', 'Waiting for approval', 'Confirming booking'], Nagad: ['Sending request to Nagad', 'Waiting for approval', 'Confirming booking'], Card: ['Checking card', 'Authorising payment', 'Confirming booking'], Invoice: ['Creating invoice', 'Confirming booking'] };

export default function Checkout({ params, query }) {
  const st = useApp();
  const ref = params.ref ?? query.ref;
  const quoted = ref ? bookingByRef(st, ref) : null;
  const space = spaceById(st, params.id ?? quoted?.spaceId);
  const mode = quoted ? 'quote' : space?.per === 'hour' ? 'hourly' : 'monthly';
  const [plate, setPlate] = useState(st.profile.vehicles[0] ?? '');
  const [adding, setAdding] = useState(st.profile.vehicles.length === 0);
  const [method, setMethod] = useState(st.profile.pay === 'Invoice' && mode === 'hourly' ? 'bKash' : st.profile.pay ?? 'bKash');
  const [f, setF] = useState({ wallet: st.profile.phone ?? '', name: st.profile.name, card: '', expiry: '', cvc: '', company: st.profile.company, po: '' });
  const [tried, setTried] = useState(false);
  const [agree, setAgree] = useState(false);
  const [stage, setStage] = useState(-1);
  const [done, setDone] = useState(null);

  const draft = useMemo(() => (mode === 'hourly'
    ? { date: query.date ?? dayKey(), from: Number(query.from ?? 600) }
    : { qty: space && space.per !== 'hour' ? Math.min(qtyBounds(space).max, Math.max(qtyBounds(space).min, Number(query.qty) || 0)) : Number(query.qty ?? 1), term: query.term ?? 'month', count: Number(query.count ?? query.months ?? 1), start: query.start ?? dayKey() }), [mode, query, space]);
  // The dates being paid for: the request's for a quote, otherwise the draft's.
  const period = mode === 'quote' ? { start: quoted?.start, term: quoted?.term ?? 'month', count: quoted?.count ?? quoted?.months ?? 1 } : draft;

  if (!space) return <NotFound />;
  if (done) {
    const b = bookingByRef(st, done);
    return (
      <div className="page page-narrow confirm">
        <div className="confirm-head">
          <motion.span className="confirm-check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 16 }}><Icon name="check" size={26} stroke={2.6} /></motion.span>
          <h1 className="h1">{mode === 'hourly' ? 'Your spot is held' : 'Booking confirmed'}</h1>
          <p className="lede">{mode === 'hourly'
            ? `Check in by ${hhmm(b.from + HOLD_MINUTES)} on ${fullDate(b.date)}. After that the spot is released.`
            : (b.term ?? 'month') === 'month'
              ? `Your lease starts on ${fullDate(b.start)}. Show your QR pass when you collect the keys, and pay the balance at the end.`
              : `Move in any time from ${fullDate(b.start)}. Show your QR pass at the gate, and pay for the days used when you move out.`}</p>
        </div>
        <GatePass booking={b} space={space} />
        <div className="confirm-actions">
          <button className="btn signal lg" onClick={() => navigate(`/trips/${b.ref}`)}>View booking<Icon name="arrow" /></button>
          <button className="btn ghost lg" onClick={() => { downloadIcs(b, space); toast('Calendar file downloaded', { icon: 'calendar' }); }}><Icon name="calendar" />Add to calendar</button>
        </div>
      </div>
    );
  }

  if (ref && !['quoted', 'accepted'].includes(quoted?.status)) {
    return (
      <div className="page page-narrow">
        <Empty icon="ticket" title="Nothing to pay here" body="This quote was already paid, declined or doesn’t exist."
          action={<button className="btn signal" onClick={() => navigate(quoted ? `/trips/${quoted.ref}` : '/trips')}>Go to bookings</button>} />
      </div>
    );
  }

  const vehicle = needsVehicle(space);
  const unit = unitOf(space);
  let lines;
  let payNow;
  if (mode === 'hourly') {
    const adv = hourlyAdvance(space);
    payNow = adv;
    lines = [[`Advance to hold · half of ${taka(space.rate)}/h`, taka(adv)]];
  } else if (mode === 'quote') {
    const sub = quoteSubtotal(quoted);
    const fee = Math.round(sub * 0.02);
    const total = sub + fee;
    payNow = Math.ceil(total * TERM_PAYMENT_SPLIT);
    lines = [
      [period.term === 'day' ? `${period.count} days at ${taka(quoted.quote.monthly)}/month` : `${taka(quoted.quote.monthly)} × ${termUnitLabel('month', period.count)}`, taka(sub)],
      ['Service fee (2%)', taka(fee)],
      ['Total', taka(total)],
      ['20% advance due now', taka(payNow)],
      ['Balance when you move out', taka(total - payNow)],
    ];
  } else {
    const q = termQuote(space, draft.qty, draft.term, draft.count);
    payNow = q.advance;
    lines = [
      [`${space.capacity > 1 ? `${num(draft.qty)} ${unit === 'sq ft' ? 'sq ft' : unit + (draft.qty > 1 ? 's' : '')} × ` : ''}${termUnitLabel(draft.term, draft.count)}${draft.term === 'day' ? ` × ${takaFine(Math.round(space.rate / 30 * 100) / 100)}/day` : ` × ${taka(space.rate)}`}`, taka(q.subtotal)],
      ['Service fee (2%)', taka(q.fee)],
      ['Total', taka(q.total)],
      ['20% advance due now', taka(q.advance)],
      [draft.term === 'month' ? 'Balance at the end of the lease' : 'Balance when you move out', taka(q.balanceDue)],
    ];
  }
  const methods = Object.keys(METHODS).filter((m) => m !== 'Invoice' || mode !== 'hourly');
  const errors = validate(method, f);
  const ready = Object.keys(errors).length === 0 && agree && (!vehicle || plate);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const err = (k) => tried && errors[k] && <span className="field-error">{errors[k]}</span>;

  const pay = (e) => {
    e.preventDefault();
    setTried(true);
    if (!ready) return toast(!agree ? 'Accept the booking terms to continue' : vehicle && !plate ? 'Choose the vehicle that will arrive' : 'Check the payment details', { tone: 'stop', icon: 'alert' });
    if (mode === 'hourly' && arrivalStates(st, space, draft.date)[Math.floor(draft.from / SLOT)] !== 'open') {
      toast('That arrival time was just taken. Pick another.', { tone: 'stop', icon: 'alert' });
      return navigate(`/space/${space.id}`);
    }
    if (mode === 'monthly' && draft.qty > remainingTermCapacity(st, space, draft.start, draft.term, draft.count)) {
      toast('Those dates were just booked by another user.', { tone: 'stop', icon: 'alert' });
      return navigate(`/space/${space.id}`);
    }
    const steps = STAGES[method];
    setStage(0);
    steps.forEach((_, i) => setTimeout(() => setStage(i + 1), 700 * (i + 1)));
    setTimeout(() => {
      let b;
      const p = vehicle ? plate : undefined;
      if (mode === 'hourly') b = actions.holdSpot(space, { ...draft, plate: p, pay: method });
      else if (mode === 'quote') { b = actions.payQuote(quoted.ref, method); }
      else b = actions.createMonthly(space, { ...draft, plate: p, pay: method });
      if (b?.error) {
        setStage(-1);
        toast(b.error, { tone: 'stop', icon: 'alert' });
        return navigate(`/space/${space.id}`);
      }
      if (method !== 'Card') actions.updateProfile({ pay: method });
      setDone(b.ref);
      setStage(-1);
      window.scrollTo({ top: 0 });
    }, 700 * steps.length + 250);
  };

  return (
    <div className="page checkout">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href={`#/space/${space.id}`}><Icon name="arrowLeft" size={14} /> Back to {space.name}</a>
      </nav>
      <form className="checkout-grid" onSubmit={pay} noValidate>
        <div className="checkout-steps">
          <h1 className="h1">Payment</h1>

          {vehicle && (
            <section className="co-step">
              <h2 className="h2">Vehicle</h2>
              <p className="muted small">The host checks this registration when you arrive.</p>
              <div className="vehicle-grid" role="radiogroup" aria-label="Vehicle">
                {st.profile.vehicles.map((v) => (
                  <button type="button" key={v} role="radio" aria-checked={plate === v} className={cx('vehicle-opt', plate === v && 'on')} onClick={() => setPlate(v)}>
                    <Plate plate={v} size="md" />
                  </button>
                ))}
                <button type="button" className={cx('vehicle-opt vehicle-add', adding && 'on')} onClick={() => setAdding((a) => !a)} aria-expanded={adding}><Icon name="plus" />Add vehicle</button>
              </div>
              <AnimatePresence>
                {adding && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                    <PlateBuilder onAdd={(p) => { if (actions.addVehicle(p)) { setPlate(p); setAdding(false); toast('Vehicle saved', { icon: 'truck' }); } else toast('That vehicle is already saved', { tone: 'stop', icon: 'alert' }); }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          )}

          <section className="co-step">
            <h2 className="h2">Pay with</h2>
            <div className="method-list" role="radiogroup" aria-label="Payment method">
              {methods.map((m) => (
                <button type="button" key={m} role="radio" aria-checked={method === m} className={cx('method', method === m && 'on')} onClick={() => setMethod(m)}>
                  <span className="method-radio" />
                  <span className="grow"><strong>{METHODS[m].label}</strong><span className="muted small">{METHODS[m].note}</span></span>
                </button>
              ))}
            </div>

            <div className="method-fields">
              {(method === 'bKash' || method === 'Nagad') && (
                <label className="fieldset"><span className="label">{method} account number</span>
                  <input className={cx('field', tried && errors.wallet && 'invalid')} inputMode="tel" autoComplete="tel" value={f.wallet} onChange={set('wallet')} placeholder="01XXXXXXXXX" />
                  {err('wallet') || <span className="field-hint">You’ll approve {taka(payNow)} in the {method} app.</span>}
                </label>
              )}
              {method === 'Card' && (
                <div className="card-fields">
                  <label className="fieldset span2"><span className="label">Name on card</span><input className={cx('field', tried && errors.name && 'invalid')} autoComplete="cc-name" value={f.name} onChange={set('name')} />{err('name')}</label>
                  <label className="fieldset span2"><span className="label">Card number</span>
                    <input className={cx('field mono', tried && errors.card && 'invalid')} inputMode="numeric" autoComplete="cc-number" value={f.card} placeholder="1234 5678 9012 3456"
                      onChange={(e) => setF((x) => ({ ...x, card: digits(e.target.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ') }))} />{err('card')}
                  </label>
                  <label className="fieldset"><span className="label">Expiry</span>
                    <input className={cx('field mono', tried && errors.expiry && 'invalid')} inputMode="numeric" autoComplete="cc-exp" value={f.expiry} placeholder="MM/YY"
                      onChange={(e) => { const d = digits(e.target.value).slice(0, 4); setF((x) => ({ ...x, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d })); }} />{err('expiry')}
                  </label>
                  <label className="fieldset"><span className="label">Security code</span>
                    <input className={cx('field mono', tried && errors.cvc && 'invalid')} inputMode="numeric" autoComplete="cc-csc" value={f.cvc} placeholder="CVC" onChange={(e) => setF((x) => ({ ...x, cvc: digits(e.target.value).slice(0, 4) }))} />{err('cvc')}
                  </label>
                  <p className="tiny muted span2">Test with 4242 4242 4242 4242 and any future date.</p>
                </div>
              )}
              {method === 'Invoice' && (
                <div className="card-fields">
                  <label className="fieldset span2"><span className="label">Company name</span><input className={cx('field', tried && errors.company && 'invalid')} value={f.company} onChange={set('company')} />{err('company')}</label>
                  <label className="fieldset span2"><span className="label">Purchase order (optional)</span><input className="field" value={f.po} onChange={set('po')} placeholder="PO-2026-118" /></label>
                </div>
              )}
            </div>
          </section>

          <section className="co-step">
            <h2 className="h2">Before you pay</h2>
            <ul className="rules">
              {mode === 'hourly' ? <>
                <li>Pay an advance of <strong>{taka(hourlyAdvance(space))}</strong> now, half of the {taka(space.rate)}/h rate.</li>
                <li>Check in within <strong>{HOLD_MINUTES} minutes</strong> of your arrival time (by {hhmm(draft.from + HOLD_MINUTES)}). If you don’t, the spot is released and the advance isn’t refunded.</li>
                <li>When you leave, pay {taka(space.rate)}/h for the time used, in 30-minute steps, minus your advance.</li>
              </> : <>
                <li>Pay the <strong>20% advance ({taka(payNow)})</strong> now and the rest {period.term === 'month' ? 'at the end of the lease' : 'when you move out'}.</li>
                {period.term === 'month'
                  ? <li>The lease starts on <strong>{fullDate(period.start)}</strong>. Show your QR pass when you collect the keys.</li>
                  : <li>Move in any time from <strong>{fullDate(period.start)}</strong>. You’re charged per day, so moving out early costs less.</li>}
                {mode === 'quote' && quoted.payDeadline && <li>Pay by <strong>{clockTime(quoted.payDeadline)}</strong> to keep these dates.</li>}
                <li>Free cancellation until 48 hours before the start date.</li>
              </>}
            </ul>
            <label className="agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>I agree to these terms and the host’s rules.</span></label>
          </section>
        </div>

        <aside className="co-summary">
          <div className="co-card">
            <div className="co-head">
              <div className="co-art"><SpacePhoto space={space} /></div>
              <div><strong>{space.name}</strong><span className="small muted">{addressOf(space)}</span></div>
            </div>
            <dl>
              {mode === 'hourly' ? <>
                <div className="kv"><dt>Arrive</dt><dd>{shortDate(draft.date)}, {hhmm(draft.from)}</dd></div>
                <div className="kv"><dt>Held until</dt><dd>{hhmm(draft.from + HOLD_MINUTES)}</dd></div>
                <div className="kv"><dt>Rate</dt><dd>{taka(space.rate)}/h, paid on exit</dd></div>
              </> : <>
                <div className="kv"><dt>{period.term === 'month' ? 'Starts' : 'From'}</dt><dd>{shortDate(period.start)}</dd></div>
                <div className="kv"><dt>{period.term === 'month' ? 'Ends' : 'To'}</dt><dd>{shortDate(lastDay(period))}</dd></div>
                <div className="kv"><dt>Length</dt><dd>{termUnitLabel(period.term, period.count)}</dd></div>
              </>}
              <div className="co-lines">{lines.map(([k, v]) => <div className="kv" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</div>
            </dl>
            <div className="booker-total"><span>Pay now</span><strong>{taka(payNow)}</strong></div>
            <button className="btn signal lg block" disabled={stage >= 0}>Pay {taka(payNow)} now {method === 'Invoice' ? 'by invoice' : method === 'Card' ? 'by card' : `with ${method}`}</button>
            <p className="tiny muted center"><Icon name="shield" size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> Prototype: no money moves and no details leave this browser.</p>
          </div>
        </aside>
      </form>

      <AnimatePresence>
        {stage >= 0 && (
          <motion.div className="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="processing-card" role="status">
              <strong className="h3">Paying {taka(payNow)}</strong>
              {STAGES[method].map((s, i) => (
                <div key={s} className={cx('processing-step', i < stage && 'done', i === stage && 'now')}>
                  <span className="processing-dot">{i < stage && <Icon name="check" size={12} stroke={3} />}</span>{s}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
