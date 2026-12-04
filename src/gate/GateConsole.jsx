import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FACILITIES, PLATES } from '../lib/data.js';
import { cx, normalizePlate } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions, spaceById, useApp, useNow } from '../lib/store.js';
import { clockTime, dayKey, durationLabel, nowMinutes, rangeLabel, relativeTime } from '../lib/time.js';
import { Clock, Plate, Scramble, Segmented, Status } from '../ui/bits.jsx';
import { Icon, Logo } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import { Barrier, TruckFront } from './TruckFront.jsx';
import './gate.css';

const WALK_UPS = [PLATES.stranger, 'ঢাকা মেট্রো-ড ১৮-৬৬২০', 'নারায়ণগঞ্জ-ট ১১-৩০৪৮'];
const ORDER = { arriving: 0, 'on-site': 1, confirmed: 2, completed: 3 };

function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.14].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = i ? 1046 : 784;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.3);
    });
  } catch { /* audio unavailable */ }
}

function windowCheck(b) {
  const m = nowMinutes();
  if (m < b.from - 15) return { ok: false, kind: 'early', text: `Early by ${durationLabel(b.from - 15 - m)}` };
  if (m >= b.to) return { ok: false, kind: 'late', text: `Window ended ${durationLabel(m - b.to)} ago` };
  return { ok: true, kind: 'valid', text: `Valid · ${rangeLabel(b.from, b.to)}` };
}

export default function GateConsole() {
  const st = useApp();
  useNow(15000);
  const fac = st.gate.facility;
  const facility = FACILITIES[fac];
  const today = dayKey();
  const [vehicle, setVehicle] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [read, setRead] = useState(null);
  const [manual, setManual] = useState('');
  const [manualError, setManualError] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [glare, setGlare] = useState(false);
  const [timings, setTimings] = useState([]);
  const started = useRef(0);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const spaceIds = useMemo(() => new Set(st.spaces.filter((s) => s.gate === fac).map((s) => s.id)), [st.spaces, fac]);
  const queue = useMemo(() => st.bookings
    .filter((b) => spaceIds.has(b.spaceId) && b.kind === 'hourly' && b.date === today && b.status !== 'cancelled')
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.from - b.from), [st.bookings, spaceIds, today]);
  const events = st.gateEvents.filter((e) => e.facility === fac).sort((a, b) => b.at - a.at).slice(0, 14);
  const stats = useMemo(() => {
    const todays = st.gateEvents.filter((e) => e.facility === fac && dayKey(new Date(e.at)) === today);
    return { in: todays.filter((e) => e.kind === 'check-in').length, out: todays.filter((e) => e.kind === 'check-out').length, denied: todays.filter((e) => e.kind === 'denied').length };
  }, [st.gateEvents, fac, today]);

  // Chime when a driver requests check-in from another tab or device.
  const arrivingRefs = queue.filter((b) => b.status === 'arriving').map((b) => b.ref).join();
  const prevArriving = useRef(arrivingRefs);
  useEffect(() => {
    const before = new Set(prevArriving.current.split(','));
    const fresh = queue.find((b) => b.status === 'arriving' && !before.has(b.ref));
    if (fresh) { chime(); toast(`${fresh.plate} is approaching · ${fresh.ref}`, { icon: 'truck' }); }
    prevArriving.current = arrivingRefs;
  }, [arrivingRefs]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setVehicle(null); setPhase('idle'); setRead(null); setOutcome(null); setManual(''); setManualError('');
  }, []);

  const load = (plate, ref) => {
    reset();
    const b = ref && st.bookings.find((x) => x.ref === ref);
    const sp = b && spaceById(st, b.spaceId);
    setVehicle({ plate, ref, kind: sp?.type === 'Parking' ? 'car' : 'truck', unclear: glare });
    setPhase('ready');
    started.current = performance.now();
  };

  const match = useMemo(() => {
    if (!read?.plate) return null;
    const n = normalizePlate(read.plate);
    const b = queue.find((x) => normalizePlate(x.plate) === n && x.status !== 'completed');
    if (!b) return { found: false };
    const sp = spaceById(st, b.spaceId);
    if (b.status === 'on-site') return { found: true, b, sp, exit: true };
    return { found: true, b, sp, exit: false, window: windowCheck(b) };
  }, [read, queue, st]);

  const scan = () => {
    if (phase !== 'ready' || !vehicle) return;
    setPhase('scanning');
    later(() => {
      if (vehicle.unclear) {
        setRead({ plate: null, confidence: 0.38 + Math.random() * 0.08 });
        setPhase('manual');
      } else {
        setRead({ plate: vehicle.plate, confidence: 0.95 + Math.random() * 0.04, method: 'scan' });
        setPhase('read');
      }
    }, 1500);
  };

  const submitManual = (e) => {
    e.preventDefault();
    const typed = normalizePlate(manual);
    const actual = normalizePlate(vehicle.plate);
    if (typed.length < 6 || !actual.endsWith(typed)) {
      setManualError('That does not match the plate in view. Check the last six digits.');
      return;
    }
    setRead({ plate: vehicle.plate, confidence: 1, method: 'manual' });
    setPhase('read');
  };

  const finish = (type, label) => {
    setTimings((t) => [...t, (performance.now() - started.current) / 1000].slice(-12));
    setOutcome({ type, label });
    setPhase('done');
    later(reset, type === 'denied' ? 2600 : 3200);
  };

  const admit = () => {
    const { b } = match;
    actions.gateCheckIn(b.ref, read.method, read.method === 'manual' ? 'Plate entered by guard' : `Plate matched · ${(read.confidence * 100).toFixed(0)}%`);
    finish('in', `Checked in · ${b.bay ?? 'proceed'}`);
  };
  const release = () => { actions.gateCheckOut(match.b.ref); finish('out', 'Departure recorded'); };
  const deny = (note) => { actions.gateDeny(fac, vehicle.plate, note); finish('denied', 'Entry refused'); };

  const primary = phase === 'ready' ? scan
    : phase === 'read' && match?.found && match.exit ? release
      : phase === 'read' && match?.found && match.window.ok ? admit
        : phase === 'read' && match && !match.found ? () => deny('No reservation at this gate') : null;

  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      if (/textarea|select/i.test(el?.tagName) || (el?.tagName === 'INPUT' && el.type !== 'checkbox')) return;
      if ((e.key === ' ' || e.key === 'Enter') && primary) {
        // Buttons inside the decision panel handle their own activation.
        if (el?.tagName === 'BUTTON' && el.closest('.decision')) return;
        e.preventDefault();
        primary();
      }
      else if (e.key === 'Escape') reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [primary, reset]);

  const avg = timings.length ? timings.reduce((a, b) => a + b, 0) / timings.length : null;
  const barrierOpen = phase === 'done' && outcome?.type !== 'denied';

  return (
    <div className="gate">
      <header className="gate-top">
        <a href="#/" className="gate-logo" aria-label="Spotto start"><Logo size={22} /></a>
        <span className="gate-badge mono">GATE CONSOLE</span>
        <Segmented size="sm" value={fac} onChange={(v) => { actions.setGateFacility(v); reset(); }} label="Facility"
          options={Object.values(FACILITIES).map((f) => ({ value: f.id, label: f.name }))} />
        <span className="grow" />
        <span className="gate-guard"><Icon name="user" size={15} />{st.gate.guard} · on duty</span>
        <Clock seconds className="gate-clock" />
        <button className="btn sm gate-exit" onClick={() => navigate('/host')}><Icon name="logout" size={15} />Exit</button>
      </header>

      <div className="gate-body">
        <aside className="gate-col gate-queue" aria-label="Expected today">
          <div className="gate-col-head"><span className="label">Expected today · {facility.gate}</span><span className="mono tiny">{queue.length}</span></div>
          <ul>
            <AnimatePresence initial={false}>
              {queue.map((b) => {
                const sp = spaceById(st, b.spaceId);
                const active = vehicle?.ref === b.ref;
                return (
                  <motion.li key={b.ref} layout initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(255,210,26,.35)' }} animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(255,210,26,0)' }} transition={{ duration: 0.6 }}>
                    <button className={cx('q-item', `q-${b.status}`, active && 'on')} disabled={b.status === 'completed'} onClick={() => load(b.plate, b.ref)}>
                      <div className="row between"><Plate plate={b.plate} size="sm" /><Status status={b.status} /></div>
                      <div className="q-meta"><span className="mono">{rangeLabel(b.from, b.to)}</span><span>{b.bay ?? sp.name}</span></div>
                      <div className="q-who">{b.renter === 'you' ? 'Rahman Apparel Sourcing' : b.renter} · <span className="mono">{b.ref}</span></div>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {queue.length === 0 && <li className="q-empty">No bookings for this gate today.</li>}
          </ul>
          <div className="walkup">
            <span className="label">Unbooked vehicle at the gate</span>
            <button className="btn sm gate-ghost block" onClick={() => load(WALK_UPS[Math.floor(Math.random() * WALK_UPS.length)])}><Icon name="truck" size={15} />Simulate a walk-up truck</button>
          </div>
        </aside>

        <main className="gate-col gate-stage">
          <div className={cx('viewfinder', `vf-${phase}`, outcome && `vf-${outcome.type}`)}>
            <div className="vf-hud mono"><span><i className="rec" />CAM 01 · ANPR</span><span>{facility.name.toUpperCase()} · {facility.gate.toUpperCase()}</span></div>
            <span className="vf-corner tl" /><span className="vf-corner tr" /><span className="vf-corner bl" /><span className="vf-corner br" />
            <AnimatePresence mode="wait">
              {vehicle ? (
                <motion.div key={vehicle.plate + (vehicle.ref ?? '')} className="vf-vehicle"
                  initial={{ y: 60, scale: 0.7, opacity: 0 }}
                  animate={outcome?.type === 'in' || outcome?.type === 'out' ? { y: 30, scale: 1.5, opacity: 0, transition: { delay: 1.1, duration: 1.4, ease: [0.55, 0, 0.75, 0.3] } }
                    : outcome?.type === 'denied' ? { y: 80, scale: 0.6, opacity: 0, transition: { delay: 1, duration: 1.2 } }
                      : { y: 0, scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 16 }}>
                  <TruckFront plate={vehicle.plate} unclear={vehicle.unclear} kind={vehicle.kind} />
                </motion.div>
              ) : (
                <motion.div key="empty" className="vf-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Icon name="scan" size={40} stroke={1.2} />
                  <strong>Lane clear</strong>
                  <span>Pick a vehicle from the queue, or simulate a walk-up.</span>
                </motion.div>
              )}
            </AnimatePresence>
            {phase === 'scanning' && <div className="vf-laser" />}
            {(phase === 'read' || phase === 'manual' || phase === 'scanning') && <motion.div className={cx('vf-lock', phase === 'manual' && 'weak')} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} />}
            <AnimatePresence>
              {outcome && (
                <motion.div className={cx('vf-outcome', outcome.type)} initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                  <Icon name={outcome.type === 'denied' ? 'close' : 'check'} size={30} stroke={3} />{outcome.label}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="vf-barrier"><Barrier open={barrierOpen} /></div>
          </div>

          <div className="decision">
            {phase === 'idle' && <p className="decision-hint">Waiting for a vehicle. Keyboard: <span className="kbd">Space</span> scan · <span className="kbd">Enter</span> confirm · <span className="kbd">Esc</span> clear</p>}
            {phase === 'ready' && (
              <div className="row between wrap">
                <div><span className="label">Vehicle in lane</span><p className="decision-big">Ready to read the plate</p></div>
                <div className="row">
                  <label className="glare"><input type="checkbox" checked={vehicle.unclear} onChange={(e) => { setGlare(e.target.checked); setVehicle({ ...vehicle, unclear: e.target.checked }); e.target.blur(); }} />Headlight glare</label>
                  <button className="btn signal lg" onClick={scan} autoFocus><Icon name="scan" />Scan plate <span className="kbd">Space</span></button>
                </div>
              </div>
            )}
            {phase === 'scanning' && <div><span className="label">Reading</span><p className="decision-big mono"><Scramble text={vehicle.plate} run className="bn" /></p></div>}
            {phase === 'manual' && (
              <form onSubmit={submitManual} className="manual">
                <div className="row between wrap">
                  <div><span className="label" style={{ color: 'var(--signal)' }}>Low confidence · {(read.confidence * 100).toFixed(0)}%</span><p className="decision-big">Plate unreadable. Enter it by hand.</p></div>
                  <span className="tag amber">Entry held</span>
                </div>
                <div className="row">
                  <input className="field mono gate-input" value={manual} onChange={(e) => { setManual(e.target.value); setManualError(''); }} placeholder="e.g. 11-2345 or ১১-২৩৪৫" aria-label="Plate digits" autoFocus />
                  <button className="btn signal">Verify<Icon name="arrow" /></button>
                  <button type="button" className="btn gate-ghost" onClick={() => { setVehicle({ ...vehicle, unclear: false }); setGlare(false); setPhase('ready'); }}>Rescan</button>
                </div>
                {manualError ? <p className="field-error">{manualError}</p> : <p className="tiny" style={{ opacity: 0.6 }}>Hint: the plate in view ends in {vehicle.plate.split(' ').at(-1)}</p>}
              </form>
            )}
            {phase === 'read' && match && (
              <div className="checks">
                <div className="check ok"><Icon name="check" size={16} stroke={2.6} /><span className="label">Plate</span><strong className="bn">{read.plate}</strong><span className="mono tiny">{read.method === 'manual' ? 'entered by guard' : `${(read.confidence * 100).toFixed(1)}%`}</span></div>
                {match.found ? <>
                  <div className="check ok"><Icon name="check" size={16} stroke={2.6} /><span className="label">Booking</span><strong>{match.b.ref} · {match.b.renter === 'you' ? 'Rahman Apparel Sourcing' : match.b.renter}</strong><span className="tiny">{match.sp.name}</span></div>
                  {match.exit
                    ? <div className="check ok"><Icon name="check" size={16} stroke={2.6} /><span className="label">On site since</span><strong className="mono">{clockTime(match.b.checkInAt)}</strong><span className="tiny">{match.b.bay}</span></div>
                    : <div className={cx('check', match.window.ok ? 'ok' : 'warn')}><Icon name={match.window.ok ? 'check' : 'alert'} size={16} stroke={2.6} /><span className="label">Window</span><strong>{match.window.text}</strong><span className="tiny">{match.b.bay ?? ''}</span></div>}
                  <div className="decision-actions">
                    {match.exit && <button className="btn go lg" onClick={release}><Icon name="logout" />Lift barrier · record departure <span className="kbd">Enter</span></button>}
                    {!match.exit && match.window.ok && <button className="btn go lg" onClick={admit}><Icon name="check" />Lift barrier · check in <span className="kbd">Enter</span></button>}
                    {!match.exit && !match.window.ok && <>
                      <button className="btn signal lg" onClick={() => { actions.gateCheckIn(match.b.ref, read.method, `Admitted outside window · ${match.window.text}`); finish('in', 'Admitted · logged as exception'); }}>Admit anyway · logged</button>
                      <button className="btn gate-ghost lg" onClick={() => deny(match.window.text)}>Ask to wait</button>
                    </>}
                  </div>
                </> : <>
                  <div className="check bad"><Icon name="close" size={16} stroke={2.6} /><span className="label">Booking</span><strong>No reservation at {facility.name} today</strong><span className="tiny">Plate is not on today’s list</span></div>
                  <div className="decision-actions">
                    <button className="btn stop lg" onClick={() => deny('No reservation at this gate')}><Icon name="close" />Refuse entry <span className="kbd">Enter</span></button>
                    <button className="btn gate-ghost lg" onClick={reset}>Let the host decide</button>
                  </div>
                </>}
              </div>
            )}
            {phase === 'done' && <p className="decision-hint">{outcome.type === 'denied' ? 'Event logged. Lane clears automatically.' : 'Event logged and sent to the renter and host.'}</p>}
          </div>
        </main>

        <aside className="gate-col gate-log" aria-label="Gate log">
          <div className="gate-stats">
            <div><span className="label">In</span><strong className="display">{stats.in}</strong></div>
            <div><span className="label">Out</span><strong className="display">{stats.out}</strong></div>
            <div><span className="label">Refused</span><strong className="display">{stats.denied}</strong></div>
          </div>
          <div className="gate-timing">
            <span className="label">Your verification time</span>
            <strong className="mono">{avg ? `${avg.toFixed(1)} s avg` : '—'}</strong>
            <span className="tiny">{timings.length ? `${timings.length} vehicle${timings.length > 1 ? 's' : ''} this session · measured live` : 'Measured from arrival to decision'}</span>
          </div>
          <div className="gate-col-head"><span className="label">Event log</span><span className="tiny"><span className="dot live" style={{ color: '#5cf08f', display: 'inline-block', marginRight: 6 }} />live</span></div>
          <ul className="events">
            <AnimatePresence initial={false}>
              {events.map((e) => (
                <motion.li key={e.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className={cx('ev', `ev-${e.kind}`)}>
                  <span className="ev-time mono">{clockTime(e.at)}</span>
                  <span className="ev-body">
                    <strong>{{ 'check-in': 'Checked in', 'check-out': 'Departed', denied: 'Refused', arrival: 'Approaching' }[e.kind] ?? e.kind}</strong>
                    <span className="bn">{e.plate}</span>
                    <span className="tiny">{e.ref ?? 'No booking'} · {e.note}{e.method === 'manual' ? ' · manual' : ''}</span>
                  </span>
                  <span className="tiny ev-ago">{relativeTime(e.at)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </aside>
      </div>
    </div>
  );
}
