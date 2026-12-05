import { useMemo, useState } from 'react';
import { renterName, whenText } from '../lib/booking.js';
import { cx, taka } from '../lib/format.js';
import { actions, bookingByRef, liveBill, spaceById, useApp, useNow } from '../lib/store.js';
import { durationLabel } from '../lib/time.js';
import { Plate, Segmented, Status } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';

const ACTIVE = new Set(['held', 'confirmed', 'active']);

function ScanStage() {
  return (
    <div className="scan-stage" aria-hidden="true">
      <span className="scan-corner tl" /><span className="scan-corner tr" />
      <span className="scan-corner bl" /><span className="scan-corner br" />
      <div className="scan-code"><Icon name="ticket" size={30} /></div>
      <span className="scan-line" />
      <p className="scan-hint"><Icon name="scan" size={13} /> Align the renter’s QR inside the frame</p>
    </div>
  );
}

export function ScanGate({ open, onClose }) {
  const st = useApp();
  const now = useNow(1000);
  const [token, setToken] = useState('');
  const [found, setFound] = useState(null);
  const [pay, setPay] = useState(st.profile.pay === 'Invoice' ? 'bKash' : st.profile.pay ?? 'bKash');

  const mine = useMemo(() => new Set(st.spaces.filter((s) => s.host === 'you').map((s) => s.id)), [st.spaces]);
  const waiting = useMemo(() => st.bookings
    .filter((b) => mine.has(b.spaceId) && ACTIVE.has(b.status))
    .sort((a, b) => (a.status === 'active' ? 1 : 0) - (b.status === 'active' ? 1 : 0) || a.createdAt - b.createdAt), [st.bookings, mine]);

  const b = found ? bookingByRef(st, found) : null;
  const sp = b ? spaceById(st, b.spaceId) : null;
  const bill = b && b.kind === 'hourly' && b.status === 'active' ? liveBill(b, sp, now) : null;

  const lookup = (raw) => {
    const code = String(raw).replace(/^SPOTTO\|/i, '').split('|')[0].trim().toUpperCase();
    if (!code) return toast('Paste or type the QR reference first', { tone: 'stop', icon: 'alert' });
    const match = st.bookings.find((x) => x.ref.toUpperCase() === code);
    if (!match) return toast(`No booking matches ${code}`, { tone: 'stop', icon: 'alert' });
    if (!mine.has(match.spaceId)) return toast('That pass belongs to another host’s space', { tone: 'stop', icon: 'alert' });
    setFound(match.ref);
    setToken(`SPOTTO|${match.ref}${match.plate ? `|${match.plate}` : ''}`);
    return null;
  };

  const scanNext = () => {
    const next = waiting[0];
    if (!next) return toast('No arrivals are waiting right now', { icon: 'scan' });
    setFound(next.ref);
    setToken(`SPOTTO|${next.ref}${next.plate ? `|${next.plate}` : ''}`);
  };

  const checkIn = () => {
    actions.checkIn(b.ref);
    toast(b.kind === 'hourly' ? 'Checked in · meter running' : 'Checked in · service started', { icon: 'scan' });
    onClose();
  };

  const endHourly = () => {
    const result = actions.endSession(b.ref, pay);
    toast(`Session ended · collected ${taka(result.due)}`, { icon: 'check' });
    onClose();
  };

  const endTerm = () => {
    actions.endTermBook(b.ref);
    toast('Checked out · the final bill is due in the renter’s app', { icon: 'check' });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Scan QR pass" eyebrow="Gate check-in & checkout" width={500}>
      <div className="scan-layout">
        <ScanStage />
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="btn signal grow" onClick={scanNext}><Icon name="scan" />Scan next arrival</button>
          <button type="button" className="btn ghost" onClick={() => { setFound(null); setToken(''); }}>Clear</button>
        </div>
        <form className="scan-form" onSubmit={(e) => { e.preventDefault(); lookup(token); }}>
          <input className="field mono" value={token} onChange={(e) => setToken(e.target.value)} placeholder="SPOTTO|SP-7K2Q or paste reference" aria-label="QR reference" />
          <button className="btn ghost">Find</button>
        </form>

        {!b && (
          <div className="scan-waiting">
            <span className="label">Waiting at your listings</span>
            {waiting.length === 0 ? <p className="small muted">No held or active bookings right now.</p> : waiting.map((x) => {
              const sx = spaceById(st, x.spaceId);
              return (
                <button key={x.ref} type="button" className="scan-pick" onClick={() => { setFound(x.ref); setToken(`SPOTTO|${x.ref}`); }}>
                  <span className="grow"><strong>{renterName(x, st)}</strong><span className="small muted">{sx.name} · {whenText(x)}</span></span>
                  <Status status={x.status} />
                  <Icon name="chevron" size={15} />
                </button>
              );
            })}
          </div>
        )}

        {b && (
          <div className="scan-found">
            <div className="row between"><span className="mono" style={{ fontWeight: 700 }}>{b.ref}</span><Status status={b.status} /></div>
            <div className="scan-renter">
              <span className="grow"><strong>{renterName(b, st)}</strong><span className="small muted">{sp.name} · {whenText(b)}</span></span>
              {b.plate && <Plate plate={b.plate} size="sm" />}
            </div>
            {b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status) && (
              <p className="small muted">20% advance received ({taka(b.advance ?? 0)}). Checking in starts the service.</p>
            )}
            {b.kind === 'hourly' && b.status === 'held' && (
              <p className="small muted">Advance paid ({taka(b.advance ?? 0)}). Checking in starts the live meter.</p>
            )}
            {bill && (
              <>
                <dl className="stack" style={{ gap: 0, margin: 0 }}>
                  <div className="kv"><dt>Time used</dt><dd>{durationLabel(bill.minutes)}</dd></div>
                  <div className="kv"><dt>Billed</dt><dd>{taka(bill.subtotal)}</dd></div>
                  <div className="kv"><dt>Advance paid</dt><dd>−{taka(b.advance ?? 0)}</dd></div>
                </dl>
                <div className="booker-total" style={{ margin: '4px 0 12px' }}><span>Collect now</span><strong>{taka(bill.due)}</strong></div>
                <div className="fieldset" style={{ marginBottom: 12 }}><span className="label">Payment</span>
                  <Segmented value={pay} onChange={setPay} label="Payment method" options={['bKash', 'Nagad', 'Card']} />
                </div>
              </>
            )}
            {(b.kind === 'hourly' && b.status === 'held') || (b.kind === 'monthly' && ['held', 'confirmed'].includes(b.status))
              ? <button className="btn signal lg block" onClick={checkIn}><Icon name="scan" />Check in {renterName(b, st)}</button>
              : null}
            {bill && <button className="btn signal lg block" onClick={endHourly}>End session & collect {taka(bill.due)}</button>}
            {b.kind === 'monthly' && b.status === 'active' && (
              <button className="btn signal lg block" onClick={endTerm}><Icon name="check" />Confirm checkout · final bill due</button>
            )}
            {b.kind === 'monthly' && b.status === 'completed' && (
              <p className={cx('small', b.finalPaid ? 'muted' : '')}>{b.finalPaid ? 'Booking closed and paid in full.' : 'Checked out. Waiting for the renter to pay the final bill.'}</p>
            )}
          </div>
        )}
        <p className="tiny muted center">Prototype scanner · no camera is accessed and no booking data leaves this browser.</p>
      </div>
    </Sheet>
  );
}
