import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { SAMPLE_CAMERAS } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { navigate, setQuery } from '../lib/router.js';
import { actions, dayAvailability, occupancy, spaceById, useApp } from '../lib/store.js';
import { relativeTime, slotLabel } from '../lib/time.js';
import { Empty } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';
import { CctvFeed } from './CctvFeed.jsx';
import './host.css';
import './cameras.css';

function AlertReview({ alert }) {
  const st = useApp();
  const sp = spaceById(st, alert.spaceId);
  const avail = dayAvailability(st, sp, alert.date);
  const occ = occupancy(st, sp.id, alert.date);
  const slots = Array.from({ length: alert.to - alert.from }, (_, k) => alert.from + k);
  const isFull = (i) => occ[i] >= sp.capacity;
  const [chosen, setChosen] = useState(() => new Set(slots.filter((i) => !isFull(i))));
  const toggle = (i) => setChosen((c) => { const n = new Set(c); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const hours = chosen.size / 2;

  if (alert.status !== 'new') {
    return (
      <div className={cx('alert-done', alert.status)}>
        <Icon name={alert.status === 'published' ? 'check' : 'close'} size={20} stroke={2.4} />
        <div><strong>{alert.status === 'published' ? `Published ${alert.published.length / 2} h at ${sp.name}` : 'Dismissed'}</strong>
          <p className="small muted">{alert.status === 'published' ? 'Renters can book these slots now.' : 'Nothing was published.'}</p></div>
        {alert.status === 'published' && <button className="btn sm ghost" onClick={() => navigate(`/space/${sp.id}`)}>See it as a renter</button>}
      </div>
    );
  }
  return (
    <div className="alert-review">
      <div className="row between wrap">
        <div><span className="label">Detected {relativeTime(alert.at)} · confidence {(alert.confidence * 100).toFixed(0)}%</span><h3 className="h3">{sp.name} looks idle</h3></div>
        <span className="tag amber">Needs your approval</span>
      </div>
      <p className="small muted">Choose which half-hours to open. Slots where every bay is already booked stay locked. Spotto never publishes on its own.</p>
      <div className="slot-pick" role="group" aria-label="Slots to publish">
        {slots.map((i) => (
          <button key={i} className={cx('slot-btn', chosen.has(i) && 'on', isFull(i) && 'full')} aria-pressed={chosen.has(i)} disabled={isFull(i)} onClick={() => toggle(i)}
            title={isFull(i) ? 'Every bookable bay is already reserved at this time' : undefined}>
            <span className="mono">{slotLabel(i)}</span>
            {chosen.has(i) && <Icon name="check" size={12} stroke={3} />}
            {isFull(i) && <span className="tiny">BOOKED</span>}
          </button>
        ))}
      </div>
      <div className="row between wrap" style={{ marginTop: 4 }}>
        <span className="small">Up to <strong className="mono">{taka(hours * sp.rate)}</strong> if booked</span>
        <div className="row">
          <button className="btn ghost sm" onClick={() => { actions.dismissAlert(alert.id); toast('Alert dismissed', { icon: 'close' }); }}>Dismiss</button>
          <button className="btn go sm" disabled={!chosen.size} onClick={() => { actions.publishAlert(alert.id, [...chosen].sort((a, b) => a - b)); toast(`${hours} h published · renters can book now`, { tone: 'go', icon: 'check' }); }}>
            Publish {hours} h
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Cameras({ query }) {
  const st = useApp();
  const hourlySpaces = st.spaces.filter((s) => s.host === 'you' && s.hourly);
  const [selected, setSelected] = useState(SAMPLE_CAMERAS[0].id);
  const [phase, setPhase] = useState('occupied');
  const [linking, setLinking] = useState(null);
  const [log, setLog] = useState([]);
  const camera = SAMPLE_CAMERAS.find((c) => c.id === selected);
  const link = st.cameras.find((c) => c.cameraId === selected);
  const linkedSpace = link && spaceById(st, link.spaceId);
  const alerts = st.alerts;
  const activeAlert = alerts.find((a) => a.id === query.alert) ?? alerts.find((a) => a.status === 'new');

  useEffect(() => { setPhase('occupied'); setLog([]); }, [selected]);

  const push = (line) => setLog((l) => [{ t: new Date().toTimeString().slice(0, 8), line }, ...l].slice(0, 6));

  const simulate = () => {
    if (!link) return;
    setPhase('leaving');
    push(`Motion in ${camera.watches} · tracking vehicle`);
    setTimeout(() => push('Vehicle left frame · exit lane'), 1700);
    setTimeout(() => { setPhase('vacant'); push(`${camera.watches} clear for 3 consecutive frames`); }, 2700);
    setTimeout(() => {
      const alert = actions.raiseVacancy(selected);
      push(`Alert raised · ${slotLabel(alert.from)}–${slotLabel(alert.to)} suggested`);
      setQuery({ alert: alert.id });
      toast('Camera alert sent to your notifications', { icon: 'camera' });
    }, 3600);
  };

  const counts = useMemo(() => ({ new: alerts.filter((a) => a.status === 'new').length }), [alerts]);

  return (
    <div className="page cameras">
      <header className="page-head">
        <div>
          <span className="label">Vacancy detection · simulated</span>
          <h1 className="h1">Cameras</h1>
          <p className="muted" style={{ maxWidth: '60ch', marginTop: 8 }}>Link a CCTV camera to a bookable space. When it sees a bay sit empty, Spotto suggests publishing the gap. Nothing goes live until you approve it.</p>
        </div>
      </header>

      <div className="cam-grid">
        <aside className="cam-list" aria-label="Cameras">
          {SAMPLE_CAMERAS.map((c) => {
            const l = st.cameras.find((x) => x.cameraId === c.id);
            return (
              <button key={c.id} className={cx('cam-item', c.id === selected && 'on')} onClick={() => setSelected(c.id)}>
                <span className={cx('cam-led', l && 'live')} />
                <span className="grow"><strong>{c.name}</strong><span className="small muted">{l ? `→ ${spaceById(st, l.spaceId)?.name}` : `Watches ${c.watches} · not linked`}</span></span>
                <Icon name="chevron" size={15} />
              </button>
            );
          })}
          <p className="tiny muted" style={{ padding: '10px 4px' }}>Sample cameras. A pilot would run an on-site detector and send only vacancy events, never video.</p>
        </aside>

        <section className="cam-main">
          <CctvFeed camera={camera} phase={phase} linked={!!link} label={linkedSpace ? `${linkedSpace.name} · ${camera.watches}`.toUpperCase() : 'UNASSIGNED'} />
          <div className="cam-controls">
            {link ? (
              <>
                <div className="grow"><span className="label">Linked to</span><strong>{linkedSpace.name}</strong></div>
                <button className="btn ghost sm" onClick={() => { actions.unlinkCamera(selected); toast('Camera unlinked', { icon: 'link' }); }}>Unlink</button>
                {phase === 'vacant'
                  ? <button className="btn sm" onClick={() => { setPhase('occupied'); push('Vehicle entered · bay occupied'); }}><Icon name="refresh" size={15} />Truck returns</button>
                  : <button className="btn signal" disabled={phase === 'leaving'} onClick={simulate}><Icon name="play" size={15} />Simulate vacancy</button>}
              </>
            ) : (
              <>
                <div className="grow"><span className="label">Step 1</span><strong>Link this camera to a space you rent by the hour</strong></div>
                <button className="btn signal" onClick={() => setLinking(selected)} disabled={!hourlySpaces.length}><Icon name="link" size={15} />Link camera</button>
              </>
            )}
          </div>
          <div className="cam-log mono" aria-live="polite">
            {log.length === 0 ? <span className="muted">Detector idle. {link ? 'Press Simulate vacancy to drive the truck out.' : 'Link the camera to begin.'}</span>
              : log.map((l, i) => <motion.div key={l.t + l.line} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1 - i * 0.14, x: 0 }}><span>{l.t}</span>{l.line}</motion.div>)}
          </div>
        </section>
      </div>

      <section className="section">
        <div className="section-head"><div><span className="label">{counts.new} awaiting review</span><h2 className="h2">Vacancy alerts</h2></div></div>
        {alerts.length === 0 ? (
          <Empty icon="camera" title="No alerts yet" body="Link a camera and simulate a vacancy. The alert appears here and in your notifications." />
        ) : (
          <div className="alert-layout">
            <ul className="alert-list">
              {alerts.map((a) => {
                const sp = spaceById(st, a.spaceId);
                return (
                  <li key={a.id}>
                    <button className={cx('alert-item', activeAlert?.id === a.id && 'on')} onClick={() => setQuery({ alert: a.id })}>
                      <span className={cx('alert-status', a.status)} />
                      <span className="grow"><strong>{sp.name}</strong><span className="small muted mono">{slotLabel(a.from)}–{slotLabel(a.to)} · {relativeTime(a.at)}</span></span>
                      <span className={cx('tag', a.status === 'new' ? 'amber' : a.status === 'published' ? 'go' : 'outline')}>{a.status}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <AnimatePresence mode="wait">
              {activeAlert && (
                <motion.div key={activeAlert.id + activeAlert.status} className="panel alert-panel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <AlertReview alert={activeAlert} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>

      <Sheet open={!!linking} onClose={() => setLinking(null)} title="Link camera" eyebrow={camera.name} width={460}>
        <p className="muted small" style={{ marginBottom: 14 }}>Which space does {camera.name} watch?</p>
        <div className="stack">
          {hourlySpaces.map((sp) => (
            <button key={sp.id} className="pop-item" style={{ border: '1px solid var(--line-2)' }} onClick={() => { actions.linkCamera(linking, sp.id); setLinking(null); toast(`${camera.name} now watches ${sp.name}`, { icon: 'camera' }); }}>
              <span className="pop-icon"><Icon name="warehouse" /></span>
              <span className="grow"><strong>{sp.name}</strong><span className="muted small">{sp.capacity} bookable · {sp.area}</span></span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
