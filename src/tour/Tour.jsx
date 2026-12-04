import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { PLATES } from '../lib/data.js';
import { cx, normalizePlate } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions } from '../lib/store.js';
import { Plate, Scramble } from '../ui/bits.jsx';
import { Icon, Logo } from '../ui/Icon.jsx';
import { FacilityPlan } from './FacilityPlan.jsx';
import './tour.css';

const PLATE = PLATES.hero;

const STEPS = [
  {
    role: 'Facility manager', icon: 'warehouse', title: 'Publish idle dock time',
    intro: 'Tongi Garments has three loading bays. Its own trucks need one this shift; the other two would sit empty.',
    rows: [['Physical loading bays', '3'], ['Held for company trucks', '1'], ['Published to Spotto', '2']],
    action: 'Publish 2 bays',
  },
  {
    role: 'Dispatcher', icon: 'route', title: 'Find a slot for a supplier truck',
    intro: 'A fabric supplier needs one bay for one hour, around 10:00.',
    rows: [['Requested arrival', '10:00'], ['10:00–11:00 · Bay 2', 'Available'], ['11:00–12:00 · Bay 3', 'Alternative']],
    note: 'The company’s held bay never appears to outsiders, so internal work keeps priority.',
    action: 'Book Bay 2',
  },
  {
    role: 'Driver', icon: 'truck', title: 'Carry the pass, not a phone call',
    intro: 'The booking reference and plate travel together. No gate list to update by hand.',
    rows: [['Window', '10:00–11:00'], ['Vehicle', PLATE], ['Bay rate', '৳850 / hour']],
    action: 'Drive to the gate',
  },
  {
    role: 'Gate guard', icon: 'scan', title: 'Read the plate at arrival',
    intro: 'A phone or fixed camera reads the registration as the truck stops at the barrier.',
    rows: [['Booking reference', 'SP-DOCK-102'], ['Arrived', '10:04']],
    scan: true, action: 'Scan plate',
  },
  {
    role: 'Gate guard', icon: 'shield', title: 'Match, then lift the barrier',
    intro: 'The model suggests a match. Booking rules decide whether the truck may enter.',
    rows: [['Plate', PLATE], ['Booking and vehicle', 'Match'], ['Arrival window', 'Valid · 10:04']],
    action: 'Confirm check-in',
  },
  {
    role: 'Gate guard', icon: 'clock', title: 'Unload, then record departure',
    intro: 'The truck backs onto Bay 2. The guard scans it again on the way out.',
    rows: [['Check-in', '10:04'], ['At the dock', '43 min'], ['Departure', '10:47']],
    action: 'Confirm check-out',
  },
  {
    role: 'Facility manager', icon: 'chart', title: 'An idle bay earned its keep',
    intro: 'SP-DOCK-102 · Bay 2 · completed with both gate events on record.',
    rows: [['Operation', 'Entry and exit recorded'], ['Facility subscription', 'Recurring revenue'], ['Completed external rental', 'Commission revenue']],
    note: 'SDG 9.4 pilot measures: queue wait, engine-on idle minutes per visit, dock-hours used ÷ available, and manual vs scan-assisted verification time.',
    action: 'Replay walkthrough',
  },
];

export default function Tour() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [unclear, setUnclear] = useState(false);
  const [manual, setManual] = useState('');
  const [manualMsg, setManualMsg] = useState('');
  const [manualDone, setManualDone] = useState(false);
  const s = STEPS[step];

  const go = useCallback((n) => {
    const next = (n + STEPS.length) % STEPS.length;
    setStep(next);
    setUnclear(false);
    setManual('');
    setManualMsg('');
    if (next < 4) setManualDone(false);
    if (next === STEPS.length - 1) actions.markTourSeen();
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    if (step === STEPS.length - 1) { setPlaying(false); return undefined; }
    const id = setTimeout(() => go(step + 1), step === 4 || step === 5 ? 4200 : 3600);
    return () => clearTimeout(id);
  }, [playing, step, go]);

  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea/i.test(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') { setPlaying(false); go(step + 1); }
      else if (e.key === 'ArrowLeft') { setPlaying(false); go(step - 1); }
      else if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, go]);

  const review = (e) => {
    e.preventDefault();
    const typed = normalizePlate(manual);
    if (typed.length < 6 || !normalizePlate(PLATE).endsWith(typed)) { setManualMsg('Plate mismatch. Entry stays pending.'); return; }
    setManualDone(true);
    go(4);
  };

  return (
    <div className="tour">
      <header className="tour-top">
        <a href="#/" aria-label="Spotto start" className="tour-logo"><Logo size={22} /></a>
        <span className="tour-badge mono">FACTORY LOGISTICS · SIMULATED</span>
        <span className="grow" />
        <button className="btn sm tour-ghost" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
          <Icon name={playing ? 'pause' : 'play'} size={14} />{playing ? 'Pause' : 'Autoplay'}<span className="kbd">Space</span>
        </button>
        <button className="btn sm tour-ghost" onClick={() => navigate('/host')}><Icon name="logout" size={14} />Exit</button>
      </header>

      <div className="tour-body">
        <section className="tour-stage">
          <FacilityPlan step={step} unclear={unclear} barrierUp={step >= 4} />
          <AnimatePresence>
            {step === 2 && (
              <motion.div key="pass" className="tour-float tour-pass" initial={{ opacity: 0, y: 20, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: -2 }} exit={{ opacity: 0, y: -10 }}>
                <span className="label">Gate pass</span>
                <strong className="mono">SP-DOCK-102</strong>
                <Plate plate={PLATE} size="sm" />
                <span className="tiny">Bay 2 · 10:00–11:00</span>
              </motion.div>
            )}
            {(step === 3 || step === 4) && (
              <motion.div key="anpr" className={cx('tour-float tour-anpr', unclear && 'weak')} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <span className="label">ANPR · Gate 1</span>
                <Plate plate={PLATE} size="lg" state={unclear ? 'blur' : step === 4 ? 'match' : undefined} />
                <span className="mono small">{unclear ? 'Confidence 41% · unclear' : step === 4 ? (manualDone ? 'Entered by guard · matched' : 'Read 97% · matched') : <Scramble text={PLATE} run className="bn" />}</span>
              </motion.div>
            )}
            {step === 5 && (
              <motion.div key="dock" className="tour-float tour-dock" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 2.4 }}>
                <span className="dot live" /> Unloading at Bay 2 · <span className="mono">43 min</span>
              </motion.div>
            )}
            {step === 6 && (
              <motion.div key="kpi" className="tour-kpis" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 1.6 }}>
                {[['Dock-hours used', '0.7 / 1', 'Bay 2 today'], ['Gate checks', '2', 'entry + exit'], ['Verification', '6 s', 'scan-assisted'], ['Idle bay earned', '৳867', 'incl. 2% fee']].map(([k, v, sub]) => (
                  <div key={k}><span className="label">{k}</span><strong className="display">{v}</strong><span className="tiny">{sub}</span></div>
                ))}
                <p className="tiny tour-kpi-note">Simulated sample, not measured results.</p>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="tour-clock mono">{['09:12', '09:31', '09:48', '10:04', '10:04', '10:47', '10:52'][step]} · SAMPLE SHIFT</div>
        </section>

        <aside className="tour-panel">
          <AnimatePresence mode="wait">
            <motion.div key={step + (unclear ? 'u' : '')} className="tour-copy" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              <div className="row between">
                <span className="tour-role"><Icon name={s.icon} size={15} />{s.role}</span>
                <span className="mono small tour-count">{String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</span>
              </div>
              <h1 className="tour-title">{s.title}</h1>
              <p className="tour-intro">{step === 4 && manualDone ? 'The guard matched the plate to the booking by hand. Same rules, same record.' : s.intro}</p>
              <dl className="tour-rows">
                {s.rows.map(([k, v]) => (
                  <div key={k} className="tour-row"><dt>{step === 4 && manualDone && k === 'Plate' ? 'Plate entered by staff' : k}</dt><dd className={/[০-৯]/.test(v) ? 'bn' : undefined}>{v}</dd></div>
                ))}
              </dl>
              {s.note && <p className="tour-note">{s.note}</p>}

              {s.scan && unclear ? (
                <form onSubmit={review} className="tour-manual">
                  <label className="label" htmlFor="tour-plate">Plate observed at the gate</label>
                  <div className="row">
                    <input id="tour-plate" className="field mono" value={manual} onChange={(e) => { setManual(e.target.value); setManualMsg(''); }} placeholder="Last digits, e.g. 11-2345" autoFocus />
                    <button className="btn signal">Review<Icon name="arrow" /></button>
                  </div>
                  <p className={cx('tiny', manualMsg && 'field-error')} role="status">{manualMsg || 'Use the sample plate ঢাকা মেট্রো-ট ১১-২৩৪৫.'}</p>
                </form>
              ) : (
                <button className="btn signal lg block tour-cta" onClick={() => { setPlaying(false); go(step + 1); }}>{s.action}<Icon name="arrow" /></button>
              )}
              <div className="row wrap" style={{ gap: 6 }}>
                {s.scan && !unclear && <button className="btn sm tour-ghost" onClick={() => setUnclear(true)}><Icon name="alert" size={14} />Try an unreadable plate</button>}
                {s.scan && unclear && <button className="btn sm tour-ghost" onClick={() => setUnclear(false)}><Icon name="refresh" size={14} />Retry with a clear plate</button>}
                {step > 0 && <button className="btn sm tour-ghost" onClick={() => go(step - 1)}><Icon name="arrowLeft" size={14} />Previous</button>}
                {step === STEPS.length - 1 && <>
                  <button className="btn sm tour-ghost" onClick={() => navigate('/gate')}><Icon name="barrier" size={14} />Try the real gate console</button>
                  <button className="btn sm tour-ghost" onClick={() => navigate('/host')}><Icon name="warehouse" size={14} />Open the host desk</button>
                </>}
              </div>
            </motion.div>
          </AnimatePresence>

          <ol className="tour-rail" aria-label="Steps">
            {STEPS.map((x, i) => (
              <li key={i}>
                <button className={cx('rail-step', i === step && 'on', i < step && 'done')} onClick={() => { setPlaying(false); go(i); }} aria-label={`Step ${i + 1}: ${x.title}`} aria-current={i === step ? 'step' : undefined}>
                  <span className="rail-bar">{i === step && playing && <motion.span key={step} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: step === 4 || step === 5 ? 4.2 : 3.6, ease: 'linear' }} />}</span>
                  <span className="rail-role">{x.role.split(' ')[0]}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="tiny tour-keys"><span className="kbd">←</span><span className="kbd">→</span> step · <span className="kbd">Space</span> autoplay</p>
        </aside>
      </div>
    </div>
  );
}
