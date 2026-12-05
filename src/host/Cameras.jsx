import Hls from 'hls.js';
import { useEffect, useRef, useState } from 'react';
import { PLATES } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions, spaceById, useApp } from '../lib/store.js';
import { analyzeFrameOccupancy, drawSyntheticGateFrame, matchBookingPlate, preprocessPlateCrop, runPlateOCR, toLatinDigits } from '../lib/vision.js';
import { Plate, Status } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import './host.css';
import './cameras.css';

const SCENARIOS = [
  { id: 'valid', label: 'Booked truck (Dhaka Metro-Ta 11-2345)', plate: 'DHAKA-TA 11-2345', obscured: false },
  { id: 'delta', label: 'Booked truck (Gazipur-Da 12-0447)', plate: 'GAZIPUR 12-0447', obscured: false },
  { id: 'mismatch', label: 'Unbooked truck (Chatto 99-8877)', plate: 'CHATTO 99-8877', obscured: false },
  { id: 'obscured', label: 'Muddy / Unreadable plate', plate: 'DHAKA-TA 11-2345', obscured: true },
];

export default function Cameras() {
  const st = useApp();
  const mySpaces = st.spaces.filter((s) => s.host === 'you');
  const cameras = st.cameras ?? [];
  const [selectedId, setSelectedId] = useState(cameras[0]?.id ?? null);
  const cam = cameras.find((c) => c.id === selectedId) ?? cameras[0] ?? null;

  // Add camera form
  const [adding, setAdding] = useState(false);
  const [newCam, setNewCam] = useState({ name: '', spaceId: mySpaces[0]?.id ?? 11, mode: 'synthetic', url: '' });

  // Live vision state
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const prevGrayRef = useRef(null);

  const [scenario, setScenario] = useState(SCENARIOS[0]);
  const [uploadedUrl, setUploadedUrl] = useState(null);
  const [occupancy, setOccupancy] = useState({ occupied: false, edgeDensity: 0, motionPct: 0 });
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrResult, setOcrResult] = useState(null);
  const [manualPlate, setManualPlate] = useState('');

  // Attach Webcam or HLS/MP4 stream when camera mode changes
  useEffect(() => {
    prevGrayRef.current = null;
    setOcrResult(null);
    let stream = null;
    let hls = null;
    const video = videoRef.current;

    if (!cam) return undefined;
    if (cam.mode === 'webcam' && video) {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => { stream = s; video.srcObject = s; video.play().catch(() => {}); })
        .catch(() => toast('Camera permission denied or no webcam found', { tone: 'stop', icon: 'alert' }));
    } else if (cam.mode === 'stream' && cam.url && video) {
      if (cam.url.includes('.m3u8') && Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(cam.url);
        hls.attachMedia(video);
      } else {
        video.src = cam.url;
      }
    }

    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (hls) hls.destroy();
      if (video) { video.srcObject = null; video.removeAttribute('src'); }
    };
  }, [cam?.id, cam?.mode, cam?.url]); // eslint-disable-line react-hooks/exhaustive-deps

  // Periodic canvas draw (synthetic) + real-time occupancy analysis
  useEffect(() => {
    if (!cam) return undefined;
    let tick = 0;
    const id = setInterval(() => {
      tick++;
      let source = null;
      if (cam.mode === 'synthetic' && canvasRef.current) {
        drawSyntheticGateFrame(canvasRef.current, { plate: scenario.plate, obscured: scenario.obscured, cameraName: cam.name, tick });
        source = canvasRef.current;
      } else if ((cam.mode === 'webcam' || cam.mode === 'stream') && videoRef.current?.readyState >= 2) {
        source = videoRef.current;
      } else if (cam.mode === 'upload' && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
        source = imgRef.current;
      }
      if (source) {
        const res = analyzeFrameOccupancy(source, prevGrayRef.current);
        prevGrayRef.current = res.gray;
        setOccupancy({ occupied: res.occupied, edgeDensity: res.edgeDensity, motionPct: res.motionPct });
      }
    }, 500);
    return () => clearInterval(id);
  }, [cam, scenario]);

  const runDetection = async () => {
    if (!cam) return;
    const source = cam.mode === 'synthetic' ? canvasRef.current : cam.mode === 'upload' ? imgRef.current : videoRef.current;
    if (!source) return toast('No active video frame to scan', { tone: 'stop', icon: 'alert' });
    setOcrBusy(true);
    try {
      const { canvas: crop, dataUrl } = preprocessPlateCrop(source);
      const res = await runPlateOCR(crop);
      // If synthetic & Tesseract read empty on low-res canvas, fall back only to show raw failure as unreadable
      const candidate = res.raw || '';
      const verification = matchBookingPlate(candidate, res.confidence, st.bookings, cam.spaceId);
      setOcrResult({ ...res, candidate, cropUrl: dataUrl, verification });
      setManualPlate(verification.matched?.plate ?? (candidate || PLATES.hero));
      actions.updateCamera(cam.id, { lastPlate: candidate || 'Unreadable', lastConfidence: res.confidence });
    } catch {
      toast('OCR failed on this frame. Use manual review.', { tone: 'stop', icon: 'alert' });
    } finally {
      setOcrBusy(false);
    }
  };

  const approveGate = (booking) => {
    actions.checkIn(booking.ref);
    actions.recordGateEvent({ camera: cam.name, spaceId: cam.spaceId, ref: booking.ref, plate: booking.plate, outcome: 'approved', mode: ocrResult?.verification?.requiresReview ? 'manual-assist' : 'ai-verified', ms: ocrResult?.elapsedMs ?? 0 });
    toast(`Gate opened · ${booking.ref} checked in`, { icon: 'check' });
  };

  const flagGate = (reason) => {
    actions.recordGateEvent({ camera: cam.name, spaceId: cam.spaceId, plate: manualPlate || ocrResult?.candidate || 'Unreadable', outcome: 'flagged', reason, ms: ocrResult?.elapsedMs ?? 0 });
    toast(`Flagged for security review: ${reason}`, { tone: 'stop', icon: 'alert' });
  };

  const events = st.gateEvents ?? [];
  const approvedCount = events.filter((e) => e.outcome === 'approved').length;
  const aiVerifiedCount = events.filter((e) => e.mode === 'ai-verified').length;
  const idleSpaces = mySpaces
    .filter((sp) => cameras.some((c) => c.spaceId === sp.id))
    .map((sp, i) => {
      const idleHours = [3, 5, 2, 4][i % 4];
      const potential = sp.per === 'hour' ? Math.round(sp.rate * idleHours * 5) : Math.max(1200, Math.round(sp.rate * 60));
      return { sp, cam: cameras.find((c) => c.spaceId === sp.id), idleHours, potential };
    });
  const demand = [46, 52, 61, 58, 69, 77, 64];
  const priceSpace = cam ? spaceById(st, cam.spaceId) : mySpaces[0];
  const suggestedRate = Math.max(1, Math.round((priceSpace?.rate ?? 0) * 1.08));

  return (
    <div className="page host">
      <header className="page-head">
        <div>
          <h1 className="h1">AI &amp; Camera Gate Vision</h1>
          <p className="muted">Link facility cameras for real-time bay occupancy, client-side ANPR plate OCR, and human-verified check-in.</p>
        </div>
        <button className="btn signal" onClick={() => setAdding((a) => !a)}><Icon name="plus" />Link camera</button>
      </header>

      {adding && (
        <form className="panel stack" style={{ marginBottom: 20 }} onSubmit={(e) => {
          e.preventDefault();
          if (!newCam.name.trim()) return toast('Enter a camera name', { tone: 'stop', icon: 'alert' });
          const id = actions.addCamera({ ...newCam, spaceId: Number(newCam.spaceId), name: newCam.name.trim() });
          setSelectedId(id);
          setAdding(false);
          setNewCam({ name: '', spaceId: mySpaces[0]?.id ?? 11, mode: 'synthetic', url: '' });
          toast('Camera linked', { icon: 'camera' });
        }}>
          <h2 className="h2">Link a new camera</h2>
          <div className="two-col">
            <label className="fieldset"><span className="label">Camera label</span>
              <input className="field" value={newCam.name} onChange={(e) => setNewCam({ ...newCam, name: e.target.value })} placeholder="e.g. Gate 2 Exit Camera" />
            </label>
            <label className="fieldset"><span className="label">Facility</span>
              <select className="field" value={newCam.spaceId} onChange={(e) => setNewCam({ ...newCam, spaceId: Number(e.target.value) })}>
                {mySpaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          </div>
          <div className="two-col">
            <label className="fieldset"><span className="label">Source type</span>
              <select className="field" value={newCam.mode} onChange={(e) => setNewCam({ ...newCam, mode: e.target.value })}>
                <option value="synthetic">Simulated Gate CCTV (Demo)</option>
                <option value="webcam">Live Device Webcam</option>
                <option value="stream">HLS / MP4 Stream URL (via MediaMTX / go2rtc)</option>
                <option value="upload">Uploaded Gate Image</option>
              </select>
            </label>
            {newCam.mode === 'stream' && (
              <label className="fieldset"><span className="label">HLS (.m3u8) or MP4 URL</span>
                <input className="field" value={newCam.url} onChange={(e) => setNewCam({ ...newCam, url: e.target.value })} placeholder="http://localhost:8888/gate1/index.m3u8" />
              </label>
            )}
          </div>
          <div className="row">
            <button className="btn signal sm">Save &amp; link</button>
            <button type="button" className="btn ghost sm" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </form>
      )}

      <section className="panel ai-panel">
        <div className="section-head">
          <div>
            <span className="ai-eyebrow"><Icon name="sparkle" size={14} /> Spotto AI · mock</span>
            <h2 className="h2">Idle space radar</h2>
            <p className="small muted">CCTV-linked occupancy spotting, demand forecasts and price nudges. Everything here runs in your browser.</p>
          </div>
          <span className="tag go"><span className="dot live" /> Watching {cameras.length} cameras</span>
        </div>
        <div className="ai-insights">
          {idleSpaces.length === 0 && <p className="small muted">Link a camera to a listing to let the assistant spot idle capacity.</p>}
          {idleSpaces.slice(0, 3).map(({ sp, cam: c, idleHours, potential }) => (
            <article className="ai-insight" key={sp.id}>
              <span className="ai-badge"><Icon name="bolt" size={12} /> Idle detected</span>
              <h3>{sp.name}</h3>
              <p className="small muted">{c?.name ?? 'Linked camera'} has seen <strong>{idleHours} h</strong> of unused capacity. Nearby demand is steady.</p>
              <div className="ai-insight-foot">
                <span className="small"><strong>{taka(potential)}</strong> / mo upside</span>
                <button className="btn sm" onClick={() => { const r = actions.notifyIdleSpace(sp.id, `${idleHours} h idle`); toast(r.already ? 'Already in your alerts' : 'AI alert added to your notifications', { icon: 'sparkle' }); }}>Notify me</button>
                <button className="btn sm ghost" onClick={() => navigate('/host/new')}>List space</button>
              </div>
            </article>
          ))}
        </div>
        <div className="ai-lower">
          <div className="ai-forecast">
            <span className="label">Next 7 days · predicted demand</span>
            <div className="ai-bars">
              {demand.map((v, i) => <span key={i} style={{ height: `${v}%` }} className={cx(i === 5 && 'peak')} title={`Day ${i + 1}: ${v}%`} />)}
            </div>
            <span className="tiny muted">Peak around day 6 · keep weekend capacity open.</span>
          </div>
          <div className="ai-price">
            <span className="label">Price suggestion</span>
            <strong className="display">{priceSpace ? taka(suggestedRate) : '—'}<span className="small muted">{priceSpace?.per === 'hour' ? ' / hour' : ' / unit'}</span></strong>
            <p className="small muted">8% above the current rate for {priceSpace?.name ?? 'this listing'} based on similar bookings.</p>
            {priceSpace && (
              <button className="btn signal sm" onClick={() => { actions.updateSpace(priceSpace.id, { rate: suggestedRate }); toast(`Rate updated to ${taka(suggestedRate)}`, { icon: 'chart' }); }}>Apply suggestion</button>
            )}
          </div>
        </div>
      </section>

      <div className="cameras-grid">
        <section className="panel stack">
          <div className="row between wrap">
            <div>
              <span className="label">{cam ? spaceById(st, cam.spaceId)?.name : 'No camera'}</span>
              <h2 className="h2">{cam?.name ?? 'Select a camera'}</h2>
            </div>
            {cam && (
              <div className="row wrap" style={{ gap: 6 }}>
                {['synthetic', 'webcam', 'stream', 'upload'].map((m) => (
                  <button key={m} className="chip" aria-pressed={cam.mode === m} onClick={() => actions.updateCamera(cam.id, { mode: m })}>
                    {m === 'synthetic' ? 'Gate Sim' : m === 'webcam' ? 'Webcam' : m === 'stream' ? 'HLS Stream' : 'Upload Frame'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {cam?.mode === 'synthetic' && (
            <div className="row wrap" style={{ gap: 6 }}>
              {SCENARIOS.map((sc) => (
                <button key={sc.id} className="chip" aria-pressed={scenario.id === sc.id} onClick={() => { setScenario(sc); setOcrResult(null); }}>{sc.label}</button>
              ))}
            </div>
          )}

          {cam?.mode === 'stream' && (
            <label className="fieldset">
              <span className="label">Stream URL (RTSP cameras bridge to HLS/WebRTC via MediaMTX or go2rtc)</span>
              <input className="field" value={cam.url ?? ''} onChange={(e) => actions.updateCamera(cam.id, { url: e.target.value })} placeholder="https://.../stream.m3u8 or .mp4" />
            </label>
          )}

          {cam?.mode === 'upload' && (
            <label className="btn ghost sm" style={{ width: 'fit-content' }}>
              <Icon name="upload" size={15} />Choose vehicle / plate image
              <input type="file" accept="image/*" className="sr" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setUploadedUrl(URL.createObjectURL(f));
              }} />
            </label>
          )}

          <div className="cam-stage">
            {cam?.mode === 'synthetic' && <canvas ref={canvasRef} width={640} height={360} />}
            {(cam?.mode === 'webcam' || cam?.mode === 'stream') && <video ref={videoRef} autoPlay playsInline muted controls={cam.mode === 'stream'} />}
            {cam?.mode === 'upload' && (uploadedUrl ? <img ref={imgRef} src={uploadedUrl} alt="Uploaded gate frame" /> : <div style={{ color: '#9ca3af', display: 'grid', placeItems: 'center', height: '100%' }}>Upload an image to scan</div>)}
            <div className="cam-hud">
              <span className={cx('cam-pill', occupancy.occupied ? 'occupied' : 'vacant')}>
                <span className="dot" />{occupancy.occupied ? 'Bay Occupied' : 'Bay Vacant'} · Edge {occupancy.edgeDensity}% · Motion {occupancy.motionPct}%
              </span>
              <button className="btn signal sm" style={{ pointerEvents: 'auto' }} disabled={ocrBusy} onClick={runDetection}>
                <Icon name="scan" size={15} />{ocrBusy ? 'Running Tesseract OCR…' : 'Scan Plate (OCR)'}
              </button>
            </div>
          </div>

          {ocrResult && (
            <div className="panel" style={{ background: 'var(--paper)' }}>
              <div className="row between wrap" style={{ alignItems: 'flex-start' }}>
                <div>
                  <span className="label">Preprocessed Plate ROI Crop</span>
                  <img src={ocrResult.cropUrl} alt="Plate crop" className="cam-crop" style={{ marginTop: 6 }} />
                </div>
                <div className="grow stack" style={{ minWidth: 220 }}>
                  <div className="kv"><dt>OCR Output</dt><dd className="mono">{ocrResult.candidate || '(unreadable)'}</dd></div>
                  <div className="kv"><dt>Normalized Digits</dt><dd className="mono">{toLatinDigits(ocrResult.digits) || '—'}</dd></div>
                  <div className="kv"><dt>Confidence</dt><dd className="mono">{Math.round(ocrResult.confidence * 100)}% ({ocrResult.elapsedMs} ms)</dd></div>
                  <div className="kv"><dt>Decision</dt><dd><Status status={ocrResult.verification.requiresReview ? 'held' : 'active'} /> {ocrResult.verification.reason}</dd></div>
                </div>
              </div>
              <div className="rule" style={{ margin: '12px 0' }} />
              {ocrResult.verification.matched && !ocrResult.verification.requiresReview ? (
                <div className="row between wrap">
                  <span className="small">Matched booking <strong>{ocrResult.verification.matched.ref}</strong> · <Plate plate={ocrResult.verification.matched.plate} size="sm" /></span>
                  <button className="btn signal sm" onClick={() => approveGate(ocrResult.verification.matched)}><Icon name="check" size={15} />Approve &amp; Check In</button>
                </div>
              ) : (
                <div className="stack">
                  <p className="small"><strong>Human Review Required:</strong> OCR never opens the gate automatically on low confidence or mismatch.</p>
                  <div className="row wrap">
                    <input className="field" style={{ flex: 1, minWidth: 180 }} value={manualPlate} onChange={(e) => setManualPlate(e.target.value)} placeholder="Verify plate manually" />
                    {ocrResult.verification.matched && (
                      <button className="btn sm" onClick={() => approveGate(ocrResult.verification.matched)}>Manual Approve ({ocrResult.verification.matched.ref})</button>
                    )}
                    <button className="btn ghost sm" onClick={() => flagGate(ocrResult.verification.reason)}>Reject / Log Exception</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <aside className="stack">
          <section className="panel">
            <h2 className="h2" style={{ marginBottom: 10 }}>Linked Cameras ({cameras.length})</h2>
            <div className="cam-list">
              {cameras.map((c) => (
                <button key={c.id} className={cx('cam-item', c.id === cam?.id && 'on')} onClick={() => setSelectedId(c.id)}>
                  <Icon name="camera" />
                  <span className="grow">
                    <strong>{c.name}</strong>
                    <span className="tiny muted" style={{ display: 'block' }}>{spaceById(st, c.spaceId)?.name} · {c.mode}</span>
                  </span>
                  <span className="tiny mono muted">{c.lastConfidence ? `${Math.round(c.lastConfidence * 100)}%` : 'Ready'}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2 className="h2">UN SDG 9.4 &amp; AI Metrics</h2>
            <p className="tiny muted">Measured gate events + simulated baseline comparison (Aethermind §5.3 &amp; §6.3).</p>
            <div className="sdg-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="stat-tile"><span className="label">Idle saved</span><strong className="display">{approvedCount * 14}m</strong><span className="tiny muted">~14m/truck (sim)</span></div>
              <div className="stat-tile"><span className="label">AI read rate</span><strong className="display">{events.length ? Math.round((aiVerifiedCount / events.length) * 100) : 0}%</strong><span className="tiny muted">{events.length} gate events</span></div>
            </div>
            {events.length > 0 && (
              <ul className="activity" style={{ marginTop: 12 }}>
                {events.slice(0, 5).map((ev) => (
                  <li key={ev.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
                    <div className="row between"><strong className="small">{ev.plate}</strong><span className="tiny mono">{ev.outcome}</span></div>
                    <span className="tiny muted">{ev.camera} · {ev.mode ?? ev.reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
