import { useEffect, useMemo, useRef, useState } from 'react';
import { CLIP_SECONDS, drawCameraFrame, KIND_LABEL, OUTCOME, ROLE_LABEL, samePlate, vehicleOf } from '../lib/anpr.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions, getState, liveBill, liveSnapshots, spaceById, useApp, useNow } from '../lib/store.js';
import { clockTime, durationLabel, hhmm, stampTime } from '../lib/time.js';
import { Plate } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import './cameras.css';

const CLIP_MS = CLIP_SECONDS * 1000;
const READ_AT = 0.375; // the plate is read 3 s into each 8 s clip

/** Vehicles currently parked at a space, for bay cameras. */
function parkedAt(st, spaceId) {
  const space = spaceById(st, spaceId);
  return st.bookings.filter((b) => b.spaceId === spaceId && b.status === 'active' && b.plate)
    .map((b) => ({ ...vehicleOf(b.plate, space), plate: b.plate }));
}

function passFor(st, s) {
  const space = spaceById(st, s.spaceId);
  return { ...vehicleOf(s.plate, space), plate: s.plate, outcome: s.outcome, confidence: s.confidence };
}

/* ---------- live feed ---------- */

/** Live view of one demo camera, redrawn about 12 times a second. */
export function CameraFeed({ camera, focusPlate, className }) {
  const ref = useRef(null);
  useEffect(() => {
    let raf;
    let last = 0;
    const draw = (time) => {
      raf = requestAnimationFrame(draw);
      if (time - last < 80 || !ref.current) return;
      last = time;
      const st = getState();
      const now = Date.now();
      if ((camera.role ?? 'entry') === 'bay') {
        drawCameraFrame(ref.current, { camera, at: now, parked: parkedAt(st, camera.spaceId), focus: focusPlate });
        return;
      }
      const s = (st.sightings ?? []).find((x) => x.cameraId === camera.id);
      const t = s ? READ_AT + (now - s.at) / CLIP_MS : 1;
      drawCameraFrame(ref.current, { camera, at: now, pass: s && t < 1 ? passFor(st, s) : null, t });
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [camera, focusPlate]);
  return <canvas ref={ref} width={640} height={360} className={cx('cam-canvas', className)} aria-label={`Live view: ${camera.name}`} />;
}

/* ---------- recordings ---------- */

/** Plays back the recording kept for one plate read. */
export function ClipPlayer({ sighting, camera }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const snapshot = liveSnapshots.get(sighting.id);

  useEffect(() => { setT(0); setPlaying(true); }, [sighting.id]);

  useEffect(() => {
    if (!playing || snapshot) return undefined;
    let raf;
    let prev = performance.now();
    const step = (now) => {
      const dt = now - prev;
      prev = now;
      setT((x) => {
        const n = x + dt / CLIP_MS;
        if (n >= 1) { setPlaying(false); return 1; }
        return n;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, snapshot]);

  useEffect(() => {
    if (!ref.current || snapshot || !camera) return;
    const st = getState();
    const at = sighting.at - READ_AT * CLIP_MS + t * CLIP_MS;
    const v = passFor(st, sighting);
    if ((camera.role ?? 'entry') === 'bay') drawCameraFrame(ref.current, { camera, at, live: false, parked: [v], focus: v.plate });
    else drawCameraFrame(ref.current, { camera, at, live: false, pass: v, t: Math.min(0.999, Math.max(0.001, t)) });
  }, [t, sighting, camera, snapshot]);

  if (snapshot) {
    return (
      <div className="clip">
        <img src={snapshot} alt={`Frame from ${camera?.name ?? 'camera'} at ${clockTime(sighting.at)}`} className="cam-canvas" />
        <p className="tiny muted">Frame captured when the plate was read.</p>
      </div>
    );
  }
  return (
    <div className="clip">
      <canvas ref={ref} width={640} height={360} className="cam-canvas" aria-label={`Recording from ${camera?.name ?? 'camera'} at ${clockTime(sighting.at)}`} />
      <div className="clip-bar">
        <button type="button" className="btn icon sm" onClick={() => { if (t >= 1) setT(0); setPlaying((p) => !p || t >= 1); }} aria-label={playing ? 'Pause' : 'Play'}>
          <Icon name={playing ? 'pause' : 'play'} size={15} />
        </button>
        <input type="range" min={0} max={1000} value={Math.round(t * 1000)} aria-label="Position in recording"
          onChange={(e) => { setPlaying(false); setT(Number(e.target.value) / 1000); }} />
        <span className="tiny mono">{`0:0${Math.min(CLIP_SECONDS, Math.floor(t * CLIP_SECONDS))}`} / 0:0{CLIP_SECONDS}</span>
      </div>
    </div>
  );
}

/* ---------- one vehicle ---------- */

export function OutcomeTag({ outcome }) {
  const o = OUTCOME[outcome] ?? OUTCOME.booked;
  return <span className={`tag ${o.tone}`}>{o.label}</span>;
}

/** Make, colour, type and driver for a plate. */
export function VehicleFacts({ plate, space, booking }) {
  const v = vehicleOf(plate, space);
  return (
    <dl className="veh-facts">
      <div className="kv"><dt>Type</dt><dd>{KIND_LABEL[v.kind] ?? 'Vehicle'}</dd></div>
      <div className="kv"><dt>Make and colour</dt><dd>{v.make ? `${v.make} · ${v.colour}` : 'Not on record'}</dd></div>
      <div className="kv"><dt>Driver</dt><dd>{v.driver ?? (booking ? (booking.renter === 'you' ? 'Renter' : booking.renter) : 'Unknown')}</dd></div>
      {v.phone && <div className="kv"><dt>Phone</dt><dd><a href={`tel:${v.phone}`} className="mono">{v.phone}</a></dd></div>}
    </dl>
  );
}

/**
 * Every camera that read this plate, newest first. Pick a read to play its recording.
 * Pass `spaceId` to limit it to one facility.
 */
export function PlateRecordings({ plate, spaceId }) {
  const st = useApp();
  const list = useMemo(() => (st.sightings ?? []).filter((s) => samePlate(s.plate, plate) && (spaceId == null || s.spaceId === spaceId)), [st.sightings, plate, spaceId]);
  const [picked, setPicked] = useState(null);
  const current = list.find((s) => s.id === picked) ?? list[0];
  const camOf = (id) => (st.cameras ?? []).find((c) => c.id === id);
  const camCount = new Set(list.map((s) => s.cameraId)).size;
  if (!list.length) return <p className="small muted">No camera has read this plate yet.</p>;
  return (
    <div className="rec">
      {current && <ClipPlayer sighting={current} camera={camOf(current.cameraId)} />}
      <p className="tiny muted">{list.length} {list.length === 1 ? 'recording' : 'recordings'} from {camCount} {camCount === 1 ? 'camera' : 'cameras'}</p>
      <ul className="rec-list">
        {list.map((s) => {
          const c = camOf(s.cameraId);
          return (
            <li key={s.id}>
              <button type="button" className={cx('rec-item', s.id === current?.id && 'on')} onClick={() => setPicked(s.id)}>
                <Icon name={s.id === current?.id ? 'pause' : 'play'} size={14} />
                <span className="grow">
                  <strong className="small">{c?.name ?? 'Removed camera'}</strong>
                  <span className="tiny muted">{ROLE_LABEL[c?.role ?? 'entry']} · {stampTime(s.at)} · {Math.round(s.confidence * 100)}% read</span>
                </span>
                <OutcomeTag outcome={s.outcome} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Full record for one plate: the vehicle, its booking here, and every recording. */
export function VehicleDetail({ plate }) {
  const st = useApp();
  const reads = (st.sightings ?? []).filter((s) => samePlate(s.plate, plate));
  const spaceId = reads[0]?.spaceId;
  const space = spaceById(st, spaceId);
  const booking = st.bookings.filter((b) => b.plate && samePlate(b.plate, plate) && reads.some((s) => s.spaceId === b.spaceId))
    .sort((a, b) => (b.checkInAt ?? b.createdAt ?? 0) - (a.checkInAt ?? a.createdAt ?? 0))[0];
  const review = reads.find((s) => s.outcome === 'review');
  return (
    <div className="stack">
      <div className="row between wrap">
        <Plate plate={plate} />
        {booking ? <button type="button" className="btn sm ghost" onClick={() => navigate(`/host/reservations?ref=${booking.ref}`)}>Booking {booking.ref}<Icon name="arrow" size={14} /></button>
          : <span className="tag stop">No booking</span>}
      </div>
      <VehicleFacts plate={plate} space={space} booking={booking} />
      {booking?.kind === 'hourly' && <MeterCard b={booking} space={spaceById(st, booking.spaceId)} />}
      {review && <ReviewRead sighting={review} />}
      <h3 className="h3">Recordings</h3>
      <PlateRecordings plate={plate} />
    </div>
  );
}

/** For an unclear read: the host types the plate they can see, and it is matched again. */
export function ReviewRead({ sighting }) {
  const [plate, setPlate] = useState('');
  return (
    <form className="review-read" onSubmit={(e) => {
      e.preventDefault();
      if (plate.trim().length < 4) return;
      const r = actions.reviewSighting(sighting.id, plate.trim());
      toast(r?.outcome === 'checked-in' ? `Matched ${r.ref} · checked in` : r?.ref ? `Matched ${r.ref}` : 'Saved · no booking for that plate', { icon: 'check' });
    }}>
      <p className="small"><strong>The camera couldn’t read this plate clearly ({Math.round(sighting.confidence * 100)}%).</strong> Play the recording, then type the plate you can see.</p>
      <div className="row wrap">
        <input className="field bn" style={{ flex: 1, minWidth: 180 }} value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="e.g. ঢাকা মেট্রো-গ ৩৪-১১০৯" aria-label="Plate you can see" />
        <button className="btn signal sm" disabled={plate.trim().length < 4}>Confirm plate</button>
      </div>
    </form>
  );
}

/* ---------- meter ---------- */

/** Live meter for an hourly booking: time parked, billed so far, and what is due on exit. */
export function MeterCard({ b, space }) {
  const now = useNow(1000);
  if (b.status === 'held') {
    return (
      <div className="meter meter-wait">
        <div className="row between"><span className="label">Meter</span><span className="tag amber">Not started</span></div>
        <p className="small">Arriving {hhmm(b.from)} · spot held until {hhmm(b.from + 30)}. The meter starts when a gate camera reads the plate.</p>
        <dl><div className="kv"><dt>Advance paid</dt><dd>{taka(b.advance ?? 0)}</dd></div><div className="kv"><dt>Rate</dt><dd>{taka(space.rate)} / hour, in 30-minute steps</dd></div></dl>
      </div>
    );
  }
  if (b.status === 'completed') {
    return (
      <div className="meter">
        <div className="row between"><span className="label">Meter</span><span className="tag outline">Stopped</span></div>
        <dl>
          <div className="kv"><dt>In · out</dt><dd>{clockTime(b.checkInAt)} – {clockTime(b.endedAt)}</dd></div>
          <div className="kv"><dt>Parked</dt><dd>{durationLabel(b.usedMinutes ?? 0)} · billed {durationLabel(b.billedMinutes ?? 0)}</dd></div>
          <div className="kv"><dt>Total</dt><dd>{taka(b.total ?? 0)}</dd></div>
          <div className="kv"><dt>Advance · paid on exit</dt><dd>{taka(b.advance ?? 0)} · {taka(b.duePaid ?? 0)}</dd></div>
        </dl>
      </div>
    );
  }
  if (b.status !== 'active') return null;
  const bill = liveBill(b, space, now);
  const secs = Math.max(0, Math.floor((now - b.checkInAt) / 1000));
  const clock = `${Math.floor(secs / 3600)}:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const nextStep = 30 * 60 - (secs % (30 * 60));
  return (
    <div className="meter meter-live">
      <div className="row between"><span className="label">Meter running</span><span className="tag go"><span className="dot live" />Since {clockTime(b.checkInAt)}</span></div>
      <strong className="meter-clock mono" aria-live="off">{clock}</strong>
      <dl>
        <div className="kv"><dt>Billed so far</dt><dd>{taka(bill.total)} <span className="muted small">({bill.blocks} × 30 min + fee)</span></dd></div>
        <div className="kv"><dt>Advance paid</dt><dd>− {taka(b.advance ?? 0)}</dd></div>
        <div className="kv"><dt>Due if they leave now</dt><dd><strong>{taka(bill.due)}</strong></dd></div>
        <div className="kv"><dt>Next 30 minutes start in</dt><dd className="mono">{Math.floor(nextStep / 60)}:{String(nextStep % 60).padStart(2, '0')}</dd></div>
      </dl>
    </div>
  );
}

/** Host booking sheet: the vehicle, the live camera on its bay or gate, and its recordings here. */
export function BookingVehicle({ b, space }) {
  const st = useApp();
  const cams = (st.cameras ?? []).filter((c) => c.spaceId === b.spaceId);
  const live = cams.find((c) => c.role === (b.status === 'active' ? 'bay' : b.status === 'completed' ? 'exit' : 'entry')) ?? cams[0];
  return (
    <section className="stack booking-vehicle" aria-label="Vehicle">
      <div className="row between wrap"><h3 className="h3">Vehicle</h3><Plate plate={b.plate} size="sm" /></div>
      <VehicleFacts plate={b.plate} space={space} booking={b} />
      {cams.length === 0 ? (
        <p className="small muted">No camera is linked to {space.name}. <button type="button" className="link-btn" onClick={() => navigate('/host/cameras')}>Link one</button> to read plates and record arrivals automatically.</p>
      ) : (
        <>
          <div className="row between"><h3 className="h3">Camera</h3><span className="tiny muted">{live.name}</span></div>
          {b.status === 'active' || b.status === 'held'
            ? <div className="cam-tile-stage"><CameraFeed camera={live} focusPlate={b.plate} /></div>
            : null}
          <h3 className="h3">Recordings of this vehicle</h3>
          <PlateRecordings plate={b.plate} spaceId={b.spaceId} />
        </>
      )}
    </section>
  );
}
