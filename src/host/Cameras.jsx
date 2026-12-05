import Hls from 'hls.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KIND_LABEL, OUTCOME, ROLE_LABEL, vehicleIndex, vehicleOf } from '../lib/anpr.js';
import { cx, normalizePlate, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions, spaceById, useApp, useNow } from '../lib/store.js';
import { relativeTime, stampTime } from '../lib/time.js';
import { analyzeFrameOccupancy, preprocessPlateCrop, runPlateOCR } from '../lib/vision.js';
import { Empty, Plate } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet, toast } from '../ui/overlay.jsx';
import { CameraFeed, VehicleDetail } from './anpr.jsx';
import './host.css';
import './cameras.css';

const MODE_LABEL = { synthetic: 'Demo traffic', webcam: 'Webcam', stream: 'HLS stream', upload: 'Uploaded image' };

// Round 1 boundary: the rulebook reserves camera integration and model work for the
// 11–20 Dec build window. The shipped prototype runs simulated traffic only. The real
// source code stays in the tree for that window, but is not offered or activated here.
const REAL_SOURCES = false;
const modeOf = (cam) => (REAL_SOURCES ? cam.mode : 'synthetic');
const SOURCES = [
  ['synthetic', 'Demo traffic'],
  ...(REAL_SOURCES ? [['webcam', 'This device’s webcam'], ['stream', 'HLS or MP4 stream'], ['upload', 'Uploaded image']] : []),
];
const FILTERS = [
  ['all', 'All'],
  ['car', 'Cars'],
  ['bike', 'Motorbikes'],
  ['goods', 'Trucks and vans'],
  ['inside', 'Inside now'],
  ['unbooked', 'No booking'],
  ['review', 'Needs review'],
];

/* ---------- a real camera (webcam, stream or image) read automatically ---------- */

/**
 * Real sources run the same pipeline as the demo cameras: watch for a vehicle in the frame,
 * read its plate with on-device OCR, and log the read. No button press is needed.
 */
function RealCamera({ cam }) {
  const videoRef = useRef(null);
  const imgRef = useRef(null);
  const prevGray = useRef(null);
  const lastRead = useRef(0);
  const busy = useRef(false);
  const [uploadedUrl, setUploadedUrl] = useState(null);
  const [status, setStatus] = useState({ occupied: false, text: 'Waiting for a vehicle' });

  useEffect(() => {
    let stream = null;
    let hls = null;
    const video = videoRef.current;
    if (cam.mode === 'webcam' && video) {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => { stream = s; video.srcObject = s; video.play().catch(() => {}); })
        .catch(() => toast('Camera permission denied or no webcam found', { tone: 'stop', icon: 'alert' }));
    } else if (cam.mode === 'stream' && cam.url && video) {
      if (cam.url.includes('.m3u8') && Hls.isSupported()) { hls = new Hls(); hls.loadSource(cam.url); hls.attachMedia(video); } else video.src = cam.url;
    }
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
      hls?.destroy();
      if (video) { video.srcObject = null; video.removeAttribute('src'); }
    };
  }, [cam.mode, cam.url]);

  useEffect(() => {
    const id = setInterval(async () => {
      const source = cam.mode === 'upload' ? imgRef.current : videoRef.current;
      const ready = cam.mode === 'upload' ? source?.complete && source.naturalWidth > 0 : source?.readyState >= 2;
      if (!ready) return;
      const res = analyzeFrameOccupancy(source, prevGray.current);
      prevGray.current = res.gray;
      if (!res.occupied) { setStatus({ occupied: false, text: 'Lane clear' }); return; }
      if (busy.current || Date.now() - lastRead.current < 5000) return;
      busy.current = true;
      setStatus({ occupied: true, text: 'Vehicle in frame · reading plate…' });
      try {
        const { canvas } = preprocessPlateCrop(source);
        const ocr = await runPlateOCR(canvas);
        const plate = (ocr.raw || '').replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
        lastRead.current = Date.now();
        if (ocr.digits.length >= 4) {
          const frame = document.createElement('canvas');
          frame.width = 480; frame.height = 270;
          frame.getContext('2d').drawImage(source, 0, 0, 480, 270);
          const s = actions.recordSighting({ cameraId: cam.id, spaceId: cam.spaceId, plate, confidence: ocr.confidence, dir: cam.role === 'exit' ? 'out' : 'in', snapshot: frame.toDataURL('image/jpeg', 0.7) });
          setStatus({ occupied: true, text: `Read ${plate} · ${OUTCOME[s.outcome].label}` });
        } else {
          setStatus({ occupied: true, text: 'Vehicle in frame · no plate found yet' });
        }
      } catch {
        setStatus({ occupied: true, text: 'Couldn’t read this frame · trying again' });
      } finally {
        busy.current = false;
      }
    }, 700);
    return () => clearInterval(id);
  }, [cam.id, cam.mode, cam.spaceId, cam.role]);

  return (
    <div className="stack">
      {cam.mode === 'stream' && (
        <label className="fieldset">
          <span className="label">Stream URL (bridge RTSP cameras to HLS with MediaMTX or go2rtc)</span>
          <input className="field" value={cam.url ?? ''} onChange={(e) => actions.updateCamera(cam.id, { url: e.target.value })} placeholder="https://…/stream.m3u8 or .mp4" />
        </label>
      )}
      {cam.mode === 'upload' && (
        <label className="btn ghost sm" style={{ width: 'fit-content' }}>
          <Icon name="upload" size={15} />Choose a photo of a vehicle
          <input type="file" accept="image/*" className="sr" onChange={(e) => { const f = e.target.files?.[0]; if (f) setUploadedUrl(URL.createObjectURL(f)); }} />
        </label>
      )}
      <div className="cam-stage">
        {cam.mode === 'upload'
          ? (uploadedUrl ? <img ref={imgRef} src={uploadedUrl} alt="Uploaded frame" /> : <div className="cam-empty">Upload a photo to test plate reading</div>)
          : <video ref={videoRef} autoPlay playsInline muted controls={cam.mode === 'stream'} />}
        <div className="cam-hud">
          <span className={cx('cam-pill', status.occupied ? 'occupied' : 'vacant')}><span className="dot" />{status.text}</span>
        </div>
      </div>
      <p className="tiny muted">On-device OCR reads Latin characters and digits. Bengali plates need a plate-trained model on the server; reads under 70% confidence go to review.</p>
    </div>
  );
}

/* ---------- page ---------- */

export default function Cameras() {
  const st = useApp();
  const now = useNow(5000);
  const mySpaces = st.spaces.filter((s) => s.host === 'you');
  const cameras = st.cameras ?? [];
  const sightings = st.sightings ?? [];
  const paused = !!st.anpr?.paused;
  const [focusId, setFocusId] = useState(null);
  const focus = cameras.find((c) => c.id === focusId) ?? null;
  const [adding, setAdding] = useState(false);
  const [newCam, setNewCam] = useState({ name: '', spaceId: mySpaces[0]?.id ?? 11, role: 'entry', mode: 'synthetic', url: '' });
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [openPlate, setOpenPlate] = useState(null);

  const vehicles = useMemo(() => vehicleIndex(sightings).map((v) => {
    const space = spaceById(st, v.last.spaceId);
    const info = vehicleOf(v.plate, space);
    const booking = st.bookings.find((b) => b.plate && normalizePlate(b.plate) === normalizePlate(v.plate) && b.spaceId === v.last.spaceId && ['held', 'confirmed', 'active', 'completed'].includes(b.status));
    const inside = booking?.status === 'active';
    const review = v.sightings.some((s) => s.outcome === 'review');
    return { ...v, space, info, booking, inside, review };
  }), [sightings, st]);

  const counts = {
    all: vehicles.length,
    car: vehicles.filter((v) => v.info.kind === 'car').length,
    bike: vehicles.filter((v) => v.info.kind === 'bike').length,
    goods: vehicles.filter((v) => ['truck', 'van', 'pickup'].includes(v.info.kind)).length,
    inside: vehicles.filter((v) => v.inside).length,
    unbooked: vehicles.filter((v) => !v.booking).length,
    review: vehicles.filter((v) => v.review).length,
  };
  const needle = normalizePlate(q);
  const shown = vehicles.filter((v) => {
    if (needle && !normalizePlate(v.plate).includes(needle) && !(v.info.make ?? '').toLowerCase().includes(q.trim().toLowerCase())) return false;
    if (filter === 'car') return v.info.kind === 'car';
    if (filter === 'bike') return v.info.kind === 'bike';
    if (filter === 'goods') return ['truck', 'van', 'pickup'].includes(v.info.kind);
    if (filter === 'inside') return v.inside;
    if (filter === 'unbooked') return !v.booking;
    if (filter === 'review') return v.review;
    return true;
  });

  const todayStart = new Date().setHours(0, 0, 0, 0);
  const readsToday = sightings.filter((s) => s.at >= todayStart).length;
  const autoToday = sightings.filter((s) => s.at >= todayStart && ['checked-in', 'checked-out'].includes(s.outcome)).length;
  const lastRead = sightings[0];

  const idleSpaces = mySpaces.filter((sp) => cameras.some((c) => c.spaceId === sp.id)).map((sp, i) => {
    const idleHours = [3, 5, 2, 4][i % 4];
    const potential = sp.per === 'hour' ? Math.round(sp.rate * idleHours * 5) : Math.max(1200, Math.round(sp.rate * 60));
    return { sp, idleHours, potential };
  });
  const priceSpace = mySpaces.find((s) => cameras.some((c) => c.spaceId === s.id)) ?? mySpaces[0];
  const suggestedRate = Math.max(1, Math.round((priceSpace?.rate ?? 0) * 1.08));

  return (
    <div className="page host">
      <header className="page-head">
        <div>
          <h1 className="h1">AI and cameras</h1>
          <p className="muted">Your gate cameras read every number plate on their own. Booked vehicles are checked in when they arrive and billed when they leave. Unclear plates and vehicles without a booking are listed for you. This Round 1 build shows simulated demo traffic only.</p>
        </div>
        <button className="btn signal" onClick={() => setAdding((a) => !a)}><Icon name="plus" />Link camera</button>
      </header>

      {adding && (
        <form className="panel stack" style={{ marginBottom: 20 }} onSubmit={(e) => {
          e.preventDefault();
          if (!newCam.name.trim()) return toast('Enter a camera name', { tone: 'stop', icon: 'alert' });
          const id = actions.addCamera({ ...newCam, spaceId: Number(newCam.spaceId), name: newCam.name.trim() });
          setFocusId(id);
          setAdding(false);
          setNewCam({ name: '', spaceId: mySpaces[0]?.id ?? 11, role: 'entry', mode: 'synthetic', url: '' });
          toast('Camera linked · reading plates automatically', { icon: 'camera' });
        }}>
          <h2 className="h2">Link a camera</h2>
          <div className="two-col">
            <label className="fieldset"><span className="label">Camera name</span>
              <input className="field" value={newCam.name} onChange={(e) => setNewCam({ ...newCam, name: e.target.value })} placeholder="e.g. Gate 2 · Exit" />
            </label>
            <label className="fieldset"><span className="label">Listing</span>
              <select className="field" value={newCam.spaceId} onChange={(e) => setNewCam({ ...newCam, spaceId: Number(e.target.value) })}>
                {mySpaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          </div>
          <div className="two-col">
            <label className="fieldset"><span className="label">Where it points</span>
              <select className="field" value={newCam.role} onChange={(e) => setNewCam({ ...newCam, role: e.target.value })}>
                <option value="entry">Entrance · checks vehicles in</option>
                <option value="exit">Exit · checks vehicles out and bills them</option>
                <option value="bay">Bays · watches parked vehicles</option>
              </select>
            </label>
            <label className="fieldset"><span className="label">Video source</span>
              <select className="field" value={newCam.mode} onChange={(e) => setNewCam({ ...newCam, mode: e.target.value })}>
                {SOURCES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              {!REAL_SOURCES && <span className="field-hint">Round 1 uses simulated gate traffic. Live camera sources open in the 11–20 Dec build window.</span>}
            </label>
          </div>
          <div className="row">
            <button className="btn signal sm">Link camera</button>
            <button type="button" className="btn ghost sm" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </form>
      )}

      <section className="anpr-status panel" aria-label="Automatic plate reading">
        <div className="anpr-state">
          <span className={cx('anpr-dot', !paused && 'on')} />
          <div>
            <strong>{paused ? 'Plate reading paused' : 'Reading plates automatically'}</strong>
            <span className="small muted">{cameras.length} {cameras.length === 1 ? 'camera' : 'cameras'} · last read {lastRead ? relativeTime(lastRead.at) : 'never'}{lastRead ? ` (${lastRead.plate})` : ''}</span>
          </div>
        </div>
        <div className="anpr-stats">
          <div><strong className="display">{readsToday}</strong><span className="tiny muted">plates read today</span></div>
          <div><strong className="display">{autoToday}</strong><span className="tiny muted">auto check-ins and outs</span></div>
          <div><strong className="display">{counts.inside}</strong><span className="tiny muted">vehicles inside</span></div>
          <div><strong className={cx('display', counts.review && 'warn')}>{counts.review}</strong><span className="tiny muted">need review</span></div>
        </div>
        <button className="btn sm ghost" onClick={() => { actions.setAnprPaused(!paused); toast(paused ? 'Plate reading resumed' : 'Plate reading paused', { icon: paused ? 'play' : 'pause' }); }}>
          <Icon name={paused ? 'play' : 'pause'} size={15} />{paused ? 'Resume' : 'Pause'}
        </button>
      </section>

      <section className="cam-wall" aria-label="Live cameras">
        {cameras.map((c) => {
          const last = sightings.find((s) => s.cameraId === c.id);
          return (
            <article key={c.id} className={cx('cam-tile', focusId === c.id && 'on')}>
              <button type="button" className="cam-tile-stage" onClick={() => setFocusId(focusId === c.id ? null : c.id)} aria-label={`${c.name}: open camera settings`}>
                {modeOf(c) === 'synthetic' ? <CameraFeed camera={c} /> : <div className="cam-empty"><Icon name="camera" />{MODE_LABEL[modeOf(c)]} · tap to open</div>}
              </button>
              <div className="cam-tile-foot">
                <div className="grow">
                  <strong className="small">{c.name}</strong>
                  <span className="tiny muted">{ROLE_LABEL[c.role ?? 'entry']} · {spaceById(st, c.spaceId)?.name} · {MODE_LABEL[modeOf(c)] ?? modeOf(c)}</span>
                </div>
                {last && (
                  <button type="button" className="cam-last" onClick={() => setOpenPlate(last.plate)} title="Last plate read">
                    <Plate plate={last.plate} size="sm" />
                    <span className="tiny muted">{relativeTime(last.at)}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {cameras.length === 0 && <Empty icon="camera" title="No cameras linked" body="Link a gate camera to read plates and check vehicles in automatically." />}
      </section>

      {focus && (
        <section className="panel stack" style={{ marginTop: 16 }}>
          <div className="row between wrap">
            <div>
              <span className="label">{spaceById(st, focus.spaceId)?.name} · {ROLE_LABEL[focus.role ?? 'entry']}</span>
              <h2 className="h2">{focus.name}</h2>
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              <div className="cam-sources" role="group" aria-label="Video source">
                {SOURCES.map(([m, label]) => (
                  <button key={m} className="chip" aria-pressed={modeOf(focus) === m} onClick={() => actions.updateCamera(focus.id, { mode: m })}>{label}</button>
                ))}
              </div>
              <button className="btn sm ghost" onClick={() => { actions.removeCamera(focus.id); setFocusId(null); toast('Camera removed', { icon: 'trash' }); }}><Icon name="trash" size={15} />Remove</button>
            </div>
          </div>
          {modeOf(focus) === 'synthetic'
            ? <div className="cam-stage"><CameraFeed camera={focus} /></div>
            : <RealCamera key={focus.id + focus.mode} cam={focus} />}
        </section>
      )}

      <section className="panel vehicles-panel" aria-labelledby="veh-h">
        <div className="row between wrap">
          <div>
            <h2 className="h2" id="veh-h">Vehicles seen</h2>
            <p className="small muted">Every plate your cameras read. Tap one to see its details and the recording from each camera that saw it.</p>
          </div>
          <label className="searchbox">
            <Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Plate or make" aria-label="Search plates" />
          </label>
        </div>
        <div className="veh-filters" role="group" aria-label="Filter vehicles">
          {FILTERS.map(([id, label]) => (
            <button key={id} className="chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}<span className="count">{counts[id]}</span></button>
          ))}
        </div>
        {shown.length === 0 ? <p className="small muted" style={{ padding: '16px 0' }}>No vehicles match.</p> : (
          <ul className="veh-list">
            {shown.map((v) => (
              <li key={v.plate}>
                <button type="button" className={cx('veh-row', v.review && 'needs-review')} onClick={() => setOpenPlate(v.plate)}>
                  <Plate plate={v.plate} size="sm" />
                  <span className="veh-main">
                    <strong className="small">{KIND_LABEL[v.info.kind]}{v.info.make ? ` · ${v.info.make}` : ''}</strong>
                    <span className="tiny muted">{v.info.colour ? `${v.info.colour} · ` : ''}{v.space?.name}</span>
                  </span>
                  <span className="veh-state">
                    {v.review ? <span className="tag amber">Needs review</span>
                      : v.inside ? <span className="tag go"><span className="dot live" />Inside · {v.booking.ref}</span>
                        : v.booking ? <span className="tag outline">{v.booking.status === 'held' ? 'Booked' : 'Left'} · {v.booking.ref}</span>
                          : <span className="tag stop">No booking</span>}
                  </span>
                  <span className="veh-cams tiny muted"><Icon name="camera" size={14} />{v.cameras.size} {v.cameras.size === 1 ? 'camera' : 'cameras'} · {v.sightings.length} {v.sightings.length === 1 ? 'read' : 'reads'}</span>
                  <span className="veh-time tiny muted">{stampTime(v.last.at)}</span>
                  <Icon name="chevron" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel ai-panel" style={{ marginTop: 20 }}>
        <div className="section-head">
          <div>
            <span className="ai-eyebrow"><Icon name="sparkle" size={14} /> Spotto AI · demo</span>
            <h2 className="h2">Idle space and pricing</h2>
            <p className="small muted">The same cameras show when bays sit empty. The assistant turns that into listing and pricing suggestions.</p>
          </div>
        </div>
        <div className="ai-insights">
          {idleSpaces.slice(0, 3).map(({ sp, idleHours, potential }) => (
            <article className="ai-insight" key={sp.id}>
              <span className="ai-badge"><Icon name="bolt" size={12} /> Idle detected</span>
              <h3>{sp.name}</h3>
              <p className="small muted">Cameras saw <strong>{idleHours} h</strong> of unused capacity today.</p>
              <div className="ai-insight-foot">
                <span className="small"><strong>{taka(potential)}</strong> / mo upside</span>
                <button className="btn sm" onClick={() => { const r = actions.notifyIdleSpace(sp.id, `${idleHours} h idle`); toast(r.already ? 'Already in your alerts' : 'AI alert added to your notifications', { icon: 'sparkle' }); }}>Notify me</button>
                <button className="btn sm ghost" onClick={() => navigate(`/host/listing/${sp.id}`)}>Open listing</button>
              </div>
            </article>
          ))}
          {priceSpace && (
            <article className="ai-insight">
              <span className="ai-badge"><Icon name="chart" size={12} /> Price suggestion</span>
              <h3>{priceSpace.name}</h3>
              <p className="small muted">Demand is up this week. Suggested {taka(suggestedRate)}{priceSpace.per === 'hour' ? ' / hour' : ''}, 8% above today’s rate.</p>
              <div className="ai-insight-foot">
                <span className="small muted">Now {taka(priceSpace.rate)}</span>
                <button className="btn sm signal" onClick={() => { actions.updateSpace(priceSpace.id, { rate: suggestedRate }); toast(`Rate updated to ${taka(suggestedRate)}`, { icon: 'chart' }); }}>Apply</button>
              </div>
            </article>
          )}
        </div>
      </section>

      <Sheet open={!!openPlate} onClose={() => setOpenPlate(null)} title="Vehicle" eyebrow={openPlate ? `Last seen ${relativeTime(vehicles.find((v) => v.plate === openPlate)?.last.at ?? now)}` : ''} width={640}>
        {openPlate && <VehicleDetail plate={openPlate} />}
      </Sheet>
    </div>
  );
}
