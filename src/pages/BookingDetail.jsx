import { useState } from 'react';
import { HOLD_MINUTES, HOSTS, hourlyAdvance, LONG_HOLD_HOURS, TERM_PAYMENT_SPLIT } from '../lib/data.js';
import { whenText } from '../lib/booking.js';
import { cx, taka } from '../lib/format.js';
import { downloadIcs } from '../lib/ics.js';
import { navigate } from '../lib/router.js';
import { pinLabel } from '../lib/space.js';
import { actions, at, bookingByRef, holdEndsAt, liveBill, spaceById, termSettlement, useApp, useNow } from '../lib/store.js';
import { clockTime, durationLabel, hhmm, stampTime } from '../lib/time.js';
import { SpaceMap } from '../map/SpaceMap.jsx';
import { Segmented, Status } from '../ui/bits.jsx';
import { GatePass } from '../ui/GatePass.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Confirm, Sheet, toast } from '../ui/overlay.jsx';
import NotFound from './NotFound.jsx';
import { LiveMeter } from './Trips.jsx';
import './booking.css';

function openReceipt(b, sp) {
  const w = window.open('', '_blank', 'width=520,height=720');
  if (!w) return toast('Allow pop-ups to view the receipt', { tone: 'stop', icon: 'alert' });
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const row = (k, v) => `<tr><td>${esc(k)}</td><td style="text-align:right">${esc(v)}</td></tr>`;
  const body = b.kind === 'hourly'
    ? row('Time used', durationLabel(b.usedMinutes ?? 0)) + row(`Billed (${b.billedMinutes ?? 0} min)`, taka(b.subtotal ?? 0)) + row('Service fee (2%)', taka(b.fee ?? 0)) + row('Advance paid', `−${taka(b.advance)}`) + `<tfoot>${row('Paid at checkout', taka(b.duePaid ?? 0))}${row('Total', taka(b.total ?? b.advance))}</tfoot>`
    : row('Subtotal', taka(b.subtotal)) + row('Service fee (2%)', taka(b.fee)) + row('20% advance paid', taka(b.advance))
      + (b.usedDays ? row('Service used', `${b.usedDays} of ${b.totalDays} days`) + row('Used subtotal', taka(b.usedSubtotal ?? b.subtotal)) : '')
      + row(b.finalPaid ? 'Final bill paid' : 'Balance at checkout', taka(b.finalPaid ? (b.finalDue ?? 0) : (b.finalDue ?? b.balanceDue ?? 0)))
      + (b.refund ? row('Refunded', taka(b.refund)) : '')
      + `<tfoot>${row('Charged for service used', taka(b.usedTotal ?? b.total))}</tfoot>`;
  w.document.write(`<!doctype html><title>Receipt ${esc(b.ref)}</title><style>body{font:14px/1.5 system-ui;padding:32px;color:#15140f;background:#fff}h1{font-size:22px;margin:0 0 2px}table{width:100%;border-collapse:collapse;margin-top:18px}td{padding:8px 0;border-bottom:1px solid #eee}tfoot td{font-weight:700;border-bottom:0}small{color:#6f6b5d}button{margin-top:24px;padding:10px 16px;font:inherit;border-radius:8px;border:1px solid #ccc;background:#fff;cursor:pointer}@media print{button{display:none}}</style>
  <h1>Spotto receipt</h1><small>Sample receipt from a prototype · not a tax invoice</small>
  <table>${row('Reference', b.ref)}${row('Space', sp.name)}${row('When', whenText(b))}${row('Paid with', b.finalPay ?? b.pay)}${body}</table><button onclick="print()">Print</button>`);
  w.document.close();
}

function EndSession({ open, onClose, b, space }) {
  const st = useApp();
  const now = useNow(1000);
  const [pay, setPay] = useState(st.profile.pay === 'Invoice' ? 'bKash' : st.profile.pay ?? 'bKash');
  const bill = liveBill(b, space, now);
  return (
    <Sheet open={open} onClose={onClose} title="End session and pay" eyebrow={space.name} width={440}>
      <dl className="stack" style={{ gap: 0, margin: 0 }}>
        <div className="kv"><dt>Time used</dt><dd>{durationLabel(bill.minutes)}</dd></div>
        <div className="kv"><dt>Billed as {bill.billedMinutes} min × {taka(space.rate)}/h</dt><dd>{taka(bill.subtotal)}</dd></div>
        <div className="kv"><dt>Service fee (2%)</dt><dd>{taka(bill.fee)}</dd></div>
        <div className="kv"><dt>Advance already paid</dt><dd>−{taka(b.advance)}</dd></div>
      </dl>
      <div className="booker-total" style={{ margin: '6px 0 16px' }}><span>Pay now</span><strong>{taka(bill.due)}</strong></div>
      <div className="fieldset" style={{ marginBottom: 16 }}><span className="label">Pay with</span>
        <Segmented value={pay} onChange={setPay} label="Payment method" options={['bKash', 'Nagad', 'Card']} />
      </div>
      <button className="btn signal lg block" data-autofocus onClick={() => { actions.endSession(b.ref, pay); onClose(); toast(`Paid ${taka(bill.due)} · session ended`, { icon: 'check' }); }}>
        {bill.due ? `Pay ${taka(bill.due)} and end` : 'End session · nothing more to pay'}
      </button>
      <p className="tiny muted center" style={{ marginTop: 10 }}>Billing rounds up to the next 30 minutes.</p>
    </Sheet>
  );
}

function TermCheckout({ open, onClose, b, space, mode = 'complete' }) {
  const st = useApp();
  const [pay, setPay] = useState(st.profile.pay === 'Invoice' ? 'bKash' : st.profile.pay ?? 'bKash');
  const s = termSettlement(b);
  const due = mode === 'complete' ? s.due : (b.finalDue ?? s.due);
  const refund = mode === 'complete' ? s.refund : (b.refund ?? 0);
  const submit = () => {
    const res = mode === 'complete' ? actions.completeTerm(b.ref, pay) : actions.payTermBalance(b.ref, pay);
    onClose();
    if (res?.error) return toast(res.error, { tone: 'stop', icon: 'alert' });
    toast(res?.due ? `Paid ${taka(res.due)} · checkout complete` : res?.refund ? `Checked out · ${taka(res.refund)} refunded` : 'Checked out · nothing more to pay', { icon: 'check' });
  };
  return (
    <Sheet open={open} onClose={onClose} title={mode === 'complete' ? 'End service & settle' : 'Pay final bill'} eyebrow={space.name} width={460}>
      <dl className="stack" style={{ gap: 0, margin: 0 }}>
        {mode === 'complete' && <>
          <div className="kv"><dt>Service used</dt><dd>{s.usedDays} of {s.totalDays} days</dd></div>
          <div className="kv"><dt>Used subtotal</dt><dd>{taka(s.usedSubtotal)}</dd></div>
          <div className="kv"><dt>Service fee (2%)</dt><dd>{taka(s.usedFee)}</dd></div>
        </>}
        <div className="kv"><dt>Total contract</dt><dd>{taka(b.total ?? 0)}</dd></div>
        <div className="kv"><dt>Advance paid</dt><dd>−{taka(b.advance ?? 0)}</dd></div>
        <div className="kv"><dt>{refund ? 'Refund due' : 'Final bill'}</dt><dd>{taka(refund || due)}</dd></div>
      </dl>
      <div className="booker-total" style={{ margin: '6px 0 16px' }}><span>{refund ? 'Refund' : 'Pay now'}</span><strong>{taka(refund || due)}</strong></div>
      {!!due && <div className="fieldset" style={{ marginBottom: 16 }}><span className="label">Pay with</span>
        <Segmented value={pay} onChange={setPay} label="Payment method" options={['bKash', 'Nagad', 'Card', 'Invoice']} />
      </div>}
      <button className="btn signal lg block" data-autofocus onClick={submit}>
        {due ? `Pay ${taka(due)} & check out` : refund ? `Check out & refund ${taka(refund)}` : 'Check out · nothing more to pay'}
      </button>
      <p className="tiny muted center" style={{ marginTop: 10 }}>
        {mode === 'complete' ? 'The bill covers only the days the service was used. The place is released after checkout and the host is notified.' : 'The host is notified when the final bill is settled.'}
      </p>
    </Sheet>
  );
}

export default function BookingDetail({ params }) {
  const st = useApp();
  const now = useNow(10000);
  const [ending, setEnding] = useState(false);
  const [settling, setSettling] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const b = bookingByRef(st, params.ref);
  if (!b) return <NotFound />;
  const sp = spaceById(st, b.spaceId);
  const host = HOSTS[sp.host];

  // What the renter can do next.
  let action = null;
  if (b.kind === 'hourly' && b.status === 'held') {
    const opensAt = at(b.date, b.from - 15);
    const minsLeft = Math.round((holdEndsAt(b) - now) / 60000);
    const canArrive = now >= opensAt;
    action = (
      <div className="action-card hot">
        <span className="label">{canArrive ? `Released in ${durationLabel(Math.max(0, minsLeft))}` : `Arrive at ${hhmm(b.from)}`}</span>
        <h3 className="h3">{canArrive ? 'Check in when you reach the spot' : 'Your spot is held'}</h3>
        <p className="small muted">Show your QR at the entrance. The hold lasts until {hhmm(b.from + HOLD_MINUTES)}. After that the spot goes to someone else and the {taka(b.advance ?? hourlyAdvance(sp))} advance is kept.</p>
        <button className="btn signal block" disabled={!canArrive} onClick={() => { actions.checkIn(b.ref); toast('Checked in. The meter is running.', { icon: 'clock' }); }}>
          <Icon name="pin" />I’ve arrived
        </button>
        {!canArrive && <span className="tiny muted center">Check-in opens 15 minutes before your arrival time.</span>}
      </div>
    );
  } else if (b.kind === 'hourly' && b.status === 'active') {
    action = (
      <div className="action-card go">
        <span className="label">Meter running · {taka(sp.rate)}/h</span>
        <LiveMeter b={b} space={sp} />
        <button className="btn signal block" onClick={() => setEnding(true)}>End session and pay</button>
      </div>
    );
  } else if (b.kind === 'request' && b.status === 'quoted') {
    const total = b.quote.monthly * b.months;
    const first = Math.ceil((total + Math.round(total * 0.02)) * TERM_PAYMENT_SPLIT);
    action = (
      <div className="action-card hot">
        <span className="label">The host sent a price</span>
        <div className="quote-box">
          <strong className="display">{taka(b.quote.monthly)}<span className="small muted"> / month</span></strong>
          <span className="small">{taka(total)} for {b.months} months, plus the 2% service fee</span>
          {b.quote.note && <p className="small">“{b.quote.note}”</p>}
        </div>
        <button className="btn signal block" onClick={() => { actions.acceptQuote(b.ref); navigate(`/checkout/quote/${b.ref}`); }}>Accept quote · pay 20% ({taka(first)})</button>
        <p className="tiny muted center">Accepting opens a 12-hour window to pay the 20% advance.</p>
        <button className="btn ghost block" onClick={() => setConfirm('decline')}>Decline</button>
      </div>
    );
  } else if (b.kind === 'request' && b.status === 'accepted') {
    const total = b.quote.monthly * b.months;
    const first = Math.ceil((total + Math.round(total * 0.02)) * TERM_PAYMENT_SPLIT);
    action = (
      <div className="action-card hot">
        <span className="label">Quote accepted · pre-payment window</span>
        <h3 className="h3">Pay the 20% advance within 12 hours</h3>
        <p className="small muted">Pay by {b.payDeadline ? clockTime(b.payDeadline) : 'the end of the window'} to keep your slot. After that the place is released and the advance is kept.</p>
        <div className="quote-box">
          <strong className="display">{taka(b.quote.monthly)}<span className="small muted"> / month</span></strong>
          <span className="small">{taka(total)} for {b.months} months · 20% now, final bill at checkout</span>
          {b.quote.note && <p className="small">“{b.quote.note}”</p>}
        </div>
        <button className="btn signal block" onClick={() => navigate(`/checkout/quote/${b.ref}`)}>Pay 20% advance · {taka(first)}</button>
      </div>
    );
  } else if (b.kind === 'request' && b.status === 'requested') {
    action = (
      <div className="action-card">
        <span className="label">Waiting for {host.name.split(' ')[0]}</span>
        <h3 className="h3">The host will reply with a price</h3>
        <p className="small muted">They usually reply in about {host.response}. You’ll get a notification.</p>
      </div>
    );
  } else if (b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status)) {
    const arriveAt = b.arrivalFrom ?? 480;
    const opensAt = at(b.start, arriveAt - 60);
    const holdEnd = holdEndsAt(b);
    const minsLeft = Math.round((holdEnd - now) / 60000);
    const canArrive = now >= opensAt && now <= holdEnd;
    action = (
      <div className="action-card hot">
        <span className="label">{canArrive ? `Arrival window · ${durationLabel(Math.max(0, minsLeft))} left` : `Arrive ${hhmm(arriveAt)} · 12 h window`}</span>
        <h3 className="h3">Show your QR at the gate</h3>
        <p className="small muted">The host scans your pass to check you in, or tap below when you arrive. Check-in is open from {hhmm(arriveAt - 60)} to {hhmm(arriveAt + LONG_HOLD_HOURS * 60)}.</p>
        <button className="btn signal block" disabled={!canArrive} onClick={() => { actions.checkIn(b.ref); toast('Checked in. The service has started.', { icon: 'scan' }); }}>
          <Icon name="scan" />I’ve arrived · check in
        </button>
        {!canArrive && <span className="tiny muted center">{now < opensAt ? `Check-in opens at ${hhmm(arriveAt - 60)}` : 'This arrival window has closed.'}</span>}
      </div>
    );
  } else if (b.kind === 'monthly' && b.status === 'active') {
    action = (
      <div className="action-card go">
        <span className="label">Service active · 20% advance paid</span>
        <h3 className="h3">Final bill is prorated at checkout</h3>
        <p className="small muted">When you leave, end the service. You only pay for the days used, minus your 20% advance. The host can also scan your QR to check you out.</p>
        <button className="btn signal block" onClick={() => setSettling('complete')}>End service & settle</button>
      </div>
    );
  } else if (b.kind === 'monthly' && b.status === 'completed' && !b.finalPaid) {
    const due = b.finalDue ?? b.balanceDue ?? 0;
    action = (
      <div className="action-card hot">
        <span className="label">Service ended</span>
        <h3 className="h3">Final bill due · {taka(due)}</h3>
        <p className="small muted">The host closed the service. Settle the prorated bill to complete the booking.</p>
        <button className="btn signal block" onClick={() => setSettling('pay')}>Pay final bill</button>
      </div>
    );
  } else if (b.status === 'expired') {
    const why = b.kind === 'hourly'
      ? `Nobody checked in by ${hhmm(b.from + HOLD_MINUTES)}, so the spot was released and the advance was kept.`
      : b.payDeadline
        ? 'The 12-hour pre-payment window closed before the 20% advance was paid.'
        : `Nobody checked in within ${LONG_HOLD_HOURS} hours of ${hhmm(b.arrivalFrom ?? 480)}, so the place was released and the 20% advance was kept.`;
    action = <div className="action-card"><h3 className="h3">This hold expired</h3><p className="small muted">{why}</p><button className="btn ghost block" onClick={() => navigate(`/space/${sp.id}`)}>Book again</button></div>;
  } else if (b.status === 'declined') {
    action = <div className="action-card"><h3 className="h3">The host declined</h3><p className="small muted">They don’t have room for this request. Try another yard nearby.</p><button className="btn ghost block" onClick={() => navigate(`/explore?cat=${encodeURIComponent(sp.type)}`)}>See similar spaces</button></div>;
  }

  const cancellable = (b.kind === 'hourly' && b.status === 'held' && now < at(b.date, b.from))
    || (b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status) && now < at(b.start, 0) - 48 * 3600000)
    || (b.kind === 'request' && ['requested', 'accepted'].includes(b.status));
  const paid = b.status === 'completed' || (b.kind !== 'hourly' && ['held', 'confirmed', 'active'].includes(b.status));
  const showPass = !['requested', 'quoted', 'accepted', 'declined', 'cancelled', 'expired'].includes(b.status);
  const hasDetails = b.kind === 'request';

  const steps = b.kind === 'hourly' ? [
    ['Spot held', b.createdAt, true],
    ['Checked in', b.checkInAt, !!b.checkInAt],
    ['Session ended and paid', b.endedAt, !!b.endedAt],
  ] : b.kind === 'request' ? [
    ['Request sent', b.createdAt, true],
    ['Price received', b.quotedAt, ['quoted', 'accepted'].includes(b.status)],
    ['Quote accepted', b.acceptedAt, b.status === 'accepted'],
    ['First 20% paid', b.paidAt, !!b.paidAt],
  ] : [
    ['Booked A� first 20% paid', b.paidAt ?? b.createdAt, true],
    ['Checked in', b.checkInAt, !!b.checkInAt],
    ['Service ended', b.endedAt, !!b.endedAt],
    ['Final bill paid', b.finalPaidAt, !!b.finalPaid],
  ];
  if (b.status === 'cancelled') steps.push(['Cancelled', b.cancelledAt, true, true]);
  if (b.status === 'expired') steps.push([b.payDeadline ? 'Released · payment window closed' : 'Released · no check-in', b.expiredAt, true, true]);
  if (b.status === 'declined') steps.push(['Declined by host', null, true, true]);

  return (
    <div className="page booking">
      <nav className="crumbs" aria-label="Breadcrumb"><a href="#/trips"><Icon name="arrowLeft" size={14} /> Bookings</a></nav>
      <header className="page-head">
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 8 }}><Status status={b.status} /><span className="small muted mono">{b.ref}</span></div>
          <h1 className="h1">{sp.name}</h1>
          <p className="muted">{whenText(b)}</p>
        </div>
        <div className="row">
          {showPass && <button className="btn ghost" onClick={() => { downloadIcs(b, sp); toast('Calendar file downloaded', { icon: 'calendar' }); }}><Icon name="calendar" />Calendar</button>}
          {paid && <button className="btn ghost" onClick={() => openReceipt(b, sp)}><Icon name="ticket" />Receipt</button>}
        </div>
      </header>

      <div className="booking-grid">
        <div className="booking-main">
          {showPass ? <GatePass booking={b} space={sp} /> : hasDetails ? (
            <section className="action-card">
              <h2 className="h2">Your request</h2>
              <dl style={{ margin: 0 }}>
                <div className="kv"><dt>Storing</dt><dd>{b.goods}</dd></div>
                <div className="kv"><dt>Amount</dt><dd>{b.size}</dd></div>
                <div className="kv"><dt>Term</dt><dd>{b.months} months</dd></div>
                {b.note && <div className="kv"><dt>Note</dt><dd>{b.note}</dd></div>}
              </dl>
            </section>
          ) : null}
          <section className="timeline" aria-label="Progress">
            {steps.map(([label, ts, done, stop]) => (
              <div key={label} className={cx('tl-step', done && 'done', stop && 'stop')}>
                <span className="tl-dot">{done && <Icon name={stop ? 'close' : 'check'} size={12} stroke={3} />}</span>
                <span className="tl-label">{label}</span>
                <span className="tl-time">{ts ? stampTime(ts) : ''}</span>
              </div>
            ))}
          </section>
          {b.kind === 'hourly' && b.status === 'completed' && (
            <section className="action-card">
              <h2 className="h2">Charges</h2>
              <dl style={{ margin: 0 }}>
                <div className="kv"><dt>Time used</dt><dd>{durationLabel(b.usedMinutes)}</dd></div>
                <div className="kv"><dt>Billed {b.billedMinutes} min × {taka(sp.rate)}/h</dt><dd>{taka(b.subtotal)}</dd></div>
                <div className="kv"><dt>Service fee</dt><dd>{taka(b.fee)}</dd></div>
                <div className="kv"><dt>Advance</dt><dd>−{taka(b.advance)}</dd></div>
                <div className="kv"><dt>Paid at checkout</dt><dd>{taka(b.duePaid ?? 0)}</dd></div>
              </dl>
            </section>
          )}
        </div>

        <aside className="booking-side">
          {action}
          {b.kind !== 'hourly' && b.total != null && (
            <div className="action-card">
              <span className="label">Payment</span>
              <dl style={{ margin: 0 }}>
                <div className="kv"><dt>Subtotal</dt><dd>{taka(b.subtotal)}</dd></div>
                <div className="kv"><dt>Service fee</dt><dd>{taka(b.fee)}</dd></div>
                <div className="kv"><dt>Total · {b.pay}</dt><dd>{taka(b.total)}</dd></div>
                <div className="kv"><dt>First 20% paid</dt><dd>{taka(b.advance ?? 0)}</dd></div>
                <div className="kv"><dt>{b.finalPaid ? 'Final bill paid' : 'Balance at checkout'}</dt><dd>{taka(b.finalPaid ? (b.finalDue ?? 0) : (b.finalDue ?? b.balanceDue ?? 0))}</dd></div>
              </dl>
            </div>
          )}
          <div className="action-card map-card">
            <SpaceMap mini spaces={[sp]} selectedId={sp.id} center={sp.ll} zoom={15} pinLabel={pinLabel} />
            <div className="map-card-foot">
              <div><strong>{sp.area}</strong><p className="small muted">{host.name} · {host.org}</p></div>
              <a className="btn sm ghost" href={`https://www.openstreetmap.org/directions?to=${sp.ll.join('%2C')}`} target="_blank" rel="noreferrer">Directions</a>
            </div>
          </div>
          {cancellable && <button className="btn quiet block cancel-link" onClick={() => setConfirm('cancel')}><Icon name="close" />{b.kind === 'request' ? 'Withdraw request' : 'Cancel booking'}</button>}
        </aside>
      </div>

      {b.kind === 'hourly' && b.status === 'active' && <EndSession open={ending} onClose={() => setEnding(false)} b={b} space={sp} />}
      {b.kind === 'monthly' && settling && <TermCheckout open={!!settling} onClose={() => setSettling(null)} b={b} space={sp} mode={settling} />}
      <Confirm open={confirm === 'cancel'} onClose={() => setConfirm(null)} title={b.kind === 'request' ? 'Withdraw this request?' : 'Cancel this booking?'} confirmLabel={b.kind === 'request' ? 'Withdraw' : 'Cancel booking'}
        body={b.kind === 'hourly' ? `You’re cancelling before ${hhmm(b.from)}, so the ${taka(b.advance)} advance is refunded.` : b.kind === 'request' ? (b.status === 'accepted' ? 'You haven’t paid yet, so no charge is made. The host will release the slot.' : 'The host won’t send you a price.') : `The first 20% (${taka(b.advance)}) is refunded to ${b.pay}.`}
        onConfirm={() => { actions.cancelBooking(b.ref); toast('Cancelled', { icon: 'refresh' }); }} />
      <Confirm open={confirm === 'decline'} onClose={() => setConfirm(null)} title="Decline this quote?" confirmLabel="Decline quote"
        body="The host is told you’re not going ahead. You can send a new request later." onConfirm={() => { actions.cancelBooking(b.ref); toast('Quote declined', { icon: 'close' }); }} />
    </div>
  );
}


