import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { CATEGORIES, CATEGORY_NAMES, DETAIL_FIELDS, openingDay, REQUEST_TYPES } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { pinLabel } from '../lib/space.js';
import { actions, useApp } from '../lib/store.js';
import { addDays, dayKey } from '../lib/time.js';
import { SpaceMap } from '../map/SpaceMap.jsx';
import { Segmented } from '../ui/bits.jsx';
import { categoryCover } from '../ui/Photo.jsx';
import { resizeImage } from '../lib/image.js';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import { SpaceCard } from '../ui/SpaceCard.jsx';
import './host.css';
import './listings.css';
import '../pages/explore.css';

const STEPS = ['Type', 'Basics', 'Location', 'Pricing', 'Review'];
const AMENITIES = ['24/7 guard', 'CCTV', 'Forklift', 'Generator backup', 'Dock leveller', 'Covered', 'Wash point', 'Driver rest area', 'Fibre internet', 'Gate pass'];
const AREAS = [['Sector 7, Uttara', [23.8728, 90.3994]], ['Sector 10, Uttara', [23.8820, 90.3940]], ['Abdullahpur, Uttara', [23.8890, 90.3905]], ['Tongi, Gazipur', [23.8990, 90.4080]], ['Diabari, Dhaka', [23.8790, 90.3700]], ['Airport Road, Uttara', [23.8700, 90.4010]]];

export default function ListingWizard() {
  const st = useApp();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState({ type: null, name: '', area: AREAS[0][0], ll: null, address: '', landmark: '', capacity: '', desc: '', detail: '', amenities: ['CCTV'], per: 'month', rate: '', opens: 8, closes: 20, photos: [] });
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const request = REQUEST_TYPES.has(d.type);
  const peers = d.type ? st.spaces.filter((s) => s.type === d.type && s.per === d.per) : [];
  const suggestion = peers.length ? Math.round(peers.reduce((s, p) => s + p.rate, 0) / peers.length) : null;

  const valid = [
    !!d.type,
    d.name.trim().length >= 4 && Number(d.capacity) > 0 && d.desc.trim().length >= 20,
    !!d.ll && d.address.trim().length >= 8,
    Number(d.rate) > 0 && (d.per === 'month' || d.closes > d.opens),
    true,
  ];
  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const writeWithAi = () => {
    const type = d.type ?? 'space';
    const unit = CATEGORIES[type].unit;
    const amenities = d.amenities.slice(0, 3).join(', ').toLowerCase();
    const detail = d.detail ? ` ${d.detail}.` : '';
    const capacity = d.capacity ? `${d.capacity} ${unit}` : 'flexible capacity';
    set({
      desc: `${d.name.trim() || `${d.area} ${type.toLowerCase()}`} is a ${type.toLowerCase()} in ${d.area} with ${capacity}.${detail} Suited to ${type === 'Parking' ? 'cars, vans and small fleets' : type === 'Truck Yard' ? 'rigid trucks and trailers' : 'storage, dispatch and seasonal overflow'}${amenities ? `, with ${amenities}` : ''}. Clear access and straightforward check-in make it easy to move in.`,
    });
    toast('AI draft added · edit it before publishing', { icon: 'sparkle' });
  };

  const preview = {
    id: 999, type: d.type ?? 'Warehouse', name: d.name || 'Your space', area: d.area, address: d.address.trim(), landmark: d.landmark.trim(), ll: d.ll ?? AREAS[0][1], rate: Number(d.rate) || 0, per: d.per,
    capacity: Number(d.capacity) || 1, desc: d.desc, specs: [], amenities: d.amenities, host: 'you', rating: null, reviews: 0, status: 'live', photos: d.photos,
  };

  const publish = () => {
    const initialAvailability = {};
    if (d.per === 'hour') for (let i = 0; i < 14; i++) initialAvailability[addDays(dayKey(), i)] = openingDay(d.opens, d.closes);
    const id = actions.addSpace({
      ...preview, id: undefined, desc: d.desc.trim(), name: d.name.trim(), photos: d.photos,
      specs: [['Capacity', d.capacity], ...(d.detail ? [[DETAIL_FIELDS[d.type][0], d.detail]] : []), ...(d.per === 'hour' ? [['Hours', `${String(d.opens).padStart(2, '0')}–${d.closes}`]] : [])],
      hourly: d.per === 'hour' ? { opens: d.opens, closes: d.closes, vehicle: 'Any' } : undefined,
      instant: d.per === 'hour', initialAvailability,
    });
    toast('Your listing is live on the map', { icon: 'sparkle', action: { label: 'View', run: () => navigate(`/space/${id}`) } });
    navigate(d.per === 'hour' ? `/host/listing/${id}?tab=availability` : `/host/listing/${id}`);
  };

  const MAX_PHOTOS = 5;
  const onPhotos = async (files) => {
    const images = [...files].filter((f) => f.type.startsWith('image/'));
    if (!images.length) return toast('Choose image files (JPG or PNG)', { tone: 'stop', icon: 'alert' });
    const room = MAX_PHOTOS - d.photos.length;
    if (room <= 0) return toast(`Up to ${MAX_PHOTOS} photos per listing`, { tone: 'stop', icon: 'alert' });
    try {
      const added = await Promise.all(images.slice(0, room).map((f) => resizeImage(f)));
      setD((x) => ({ ...x, photos: [...x.photos, ...added].slice(0, MAX_PHOTOS) }));
      if (images.length > room) toast(`Only the first ${room} were added. Up to ${MAX_PHOTOS} photos.`, { icon: 'info' });
    } catch {
      toast('Couldn’t read that image. Try a JPG or PNG.', { tone: 'stop', icon: 'alert' });
    }
  };
  const movePhoto = (i, to) => setD((x) => { const p = [...x.photos]; const [m] = p.splice(i, 1); p.splice(to, 0, m); return { ...x, photos: p }; });
  const removePhoto = (i) => setD((x) => ({ ...x, photos: x.photos.filter((_, k) => k !== i) }));

  return (
    <div className="page wizard">
      <nav className="crumbs" aria-label="Breadcrumb"><a href="#/host/listings">Listings</a><Icon name="chevron" size={12} /><span aria-current="page">New listing</span></nav>
      <div className="wizard-grid">
        <aside className="wizard-rail" aria-label="Steps">
          <h1 className="h1">List a space</h1>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s}>
                <button className={cx('wz-step', i === step && 'on', i < step && 'done')} disabled={i > step && !valid.slice(0, i).every(Boolean)} onClick={() => go(i)}>
                  <span className="wz-num mono">{i < step ? <Icon name="check" size={13} stroke={3} /> : String(i + 1).padStart(2, '0')}</span>{s}
                </button>
              </li>
            ))}
          </ol>
          <div className="wizard-preview">
            <span className="label">Live preview</span>
            <SpaceCard space={preview} layout="tile" />
          </div>
        </aside>

        <div className="wizard-body">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div key={step} custom={dir} initial={{ opacity: 0, x: 30 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 * dir }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              {step === 0 && (
                <section>
                  <h2 className="h2">What are you lending?</h2>
                  <p className="muted" style={{ margin: '6px 0 20px' }}>Pick the closest match. Renters filter by these categories.</p>
                  <div className="type-grid">
                    {CATEGORY_NAMES.map((t) => (
                      <button key={t} className={cx('type-tile', d.type === t && 'on')} onClick={() => { set({ type: t, per: t === 'Parking' || t === 'Loading Bay' ? 'hour' : 'month' }); setTimeout(() => go(1), 260); }}>
                        <span className="type-art"><img className="photo photo-ill" src={categoryCover(t)} alt="" loading="lazy" /></span>
                        <span className="type-meta"><strong>{t}</strong><span className="small muted">{CATEGORIES[t].blurb}</span></span>
                        <span className="type-code mono">{CATEGORIES[t].code}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {step === 1 && (
                <section className="stack">
                  <h2 className="h2">The basics</h2>
                  <label className="fieldset"><span className="label">Listing name</span><input className="field" value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder={`e.g. Tongi ${d.type ?? 'Warehouse'} North`} maxLength={60} data-autofocus /></label>
                  <div className="two-col">
                    <label className="fieldset"><span className="label">Capacity ({CATEGORIES[d.type].unit}{CATEGORIES[d.type].unit === 'sq ft' ? '' : 's'})</span><input className="field mono" inputMode="numeric" value={d.capacity} onChange={(e) => set({ capacity: e.target.value.replace(/\D/g, '') })} placeholder={CATEGORIES[d.type].unit === 'sq ft' ? '2500' : '4'} /></label>
                    <label className="fieldset"><span className="label">{DETAIL_FIELDS[d.type][0]}</span><input className="field" value={d.detail} onChange={(e) => set({ detail: e.target.value })} placeholder={DETAIL_FIELDS[d.type][1]} /></label>
                  </div>
                  <div className="fieldset">
                    <div className="row between" style={{ marginBottom: 6 }}>
                      <label className="label" htmlFor="listing-desc">Description · {d.desc.trim().length}/20 min</label>
                      <button type="button" className="btn sm ghost" onClick={writeWithAi}><Icon name="sparkle" size={14} />Write with AI</button>
                    </div>
                    <textarea id="listing-desc" className="field" value={d.desc} onChange={(e) => set({ desc: e.target.value })} placeholder="Access hours, what fits, how trucks get in…" maxLength={400} />
                    <span className="field-hint">Mock AI drafts in your browser. Edit the wording before publishing.</span>
                  </div>
                  <div className="fieldset"><span className="label">Amenities</span>
                    <div className="row wrap" style={{ gap: 6 }}>
                      {AMENITIES.map((a) => <button type="button" key={a} className="chip" aria-pressed={d.amenities.includes(a)} onClick={() => set({ amenities: d.amenities.includes(a) ? d.amenities.filter((x) => x !== a) : [...d.amenities, a] })}>{d.amenities.includes(a) && <Icon name="check" size={13} stroke={2.4} />}{a}</button>)}
                    </div>
                  </div>
                  <div className="fieldset"><span className="label">Photos (optional) · {d.photos.length}/{MAX_PHOTOS}</span>
                    <span className="field-hint">AI-generated 3D icons are shown by default. Optionally upload custom photos.</span>
                    <div className="photo-grid">
                      {d.photos.map((src, i) => (
                        <figure key={src.slice(-40) + i} className={cx('photo-slot', i === 0 && 'cover')}>
                          <img src={src} alt={`Upload ${i + 1}`} />
                          {i === 0 && <span className="photo-cover-tag">Cover</span>}
                          <div className="photo-actions">
                            {i > 0 && <button type="button" className="btn sm" onClick={() => movePhoto(i, 0)}>Make cover</button>}
                            <button type="button" className="btn icon sm" onClick={() => removePhoto(i)} aria-label={`Remove photo ${i + 1}`}><Icon name="trash" size={14} /></button>
                          </div>
                        </figure>
                      ))}
                      {d.photos.length < MAX_PHOTOS && (
                        <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onPhotos(e.dataTransfer.files); }}>
                          <Icon name="upload" size={22} /><span><strong>Add photos</strong></span><span className="tiny muted">Drop or click · JPG or PNG</span>
                          <input type="file" accept="image/*" multiple className="sr" onChange={(e) => { onPhotos(e.target.files); e.target.value = ''; }} />
                        </label>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {step === 2 && (
                <section className="stack">
                  <h2 className="h2">Where is it?</h2>
                  <p className="muted">Pick an area, type the full address, then tap the map on your entrance. Renters see the address, a Google Maps link and directions.</p>
                  <div className="row wrap" style={{ gap: 6 }}>
                    {AREAS.map(([name, ll]) => <button key={name} className="chip" aria-pressed={d.area === name} onClick={() => set({ area: name, ll })}>{name}</button>)}
                  </div>
                  <div className="pick-map">
                    <SpaceMap key={d.area} spaces={[]} onPick={(ll) => set({ ll })} picked={d.ll} center={d.ll ?? AREAS.find(([n]) => n === d.area)[1]} zoom={15} />
                    {!d.ll && <div className="pick-hint">Tap the map to drop your pin</div>}
                  </div>
                  {d.ll && <p className="small muted">Pin at {d.ll[0].toFixed(5)}, {d.ll[1].toFixed(5)}</p>}
                  <label className="fieldset"><span className="label">Street address</span>
                    <input className="field" value={d.address} onChange={(e) => set({ address: e.target.value })} placeholder={`e.g. Plot 14, Road 7, ${d.area}, ${d.area.includes('Gazipur') ? 'Gazipur 1710' : 'Dhaka 1230'}`} maxLength={120} autoComplete="street-address" />
                    <span className="field-hint">House or plot, road, area and postcode, as a driver would need it.</span>
                  </label>
                  <label className="fieldset"><span className="label">Landmark or gate (optional)</span>
                    <input className="field" value={d.landmark} onChange={(e) => set({ landmark: e.target.value })} placeholder="e.g. Blue gate beside the pharmacy" maxLength={80} />
                  </label>
                </section>
              )}

              {step === 3 && (
                <section className="stack">
                  <h2 className="h2">Pricing & schedule</h2>
                  {d.type === 'Parking' ? (
                    <p className="request-note"><Icon name="info" size={16} /><span>Parking is booked by the hour. Drivers pay 50% of your hourly rate up front to hold a space for 30 min, and pay for the hours used on exit.</span></p>
                  ) : request ? (
                    <p className="request-note"><Icon name="info" size={16} /><span>Renters describe what they need to store and you reply with a monthly price. The rate below is shown as a starting price.</span></p>
                  ) : (
                  <div className="fieldset"><span className="label">How do renters book?</span>
                    <Segmented value={d.per} onChange={(per) => set({ per, rate: '' })} label="Term" options={[{ value: 'hour', label: 'By the hour', icon: 'clock' }, { value: 'month', label: 'Weekly / Monthly', icon: 'calendar' }]} />
                    <span className="field-hint">{d.per === 'hour' ? 'Renters pay half of one hour’s rate to hold a spot for 30 min, then pay for the time used when they leave.' : 'Renters book weekly or monthly. They pay a 20% advance, settle the balance at checkout, and get a 12-hour arrival window with QR check-in.'}</span>
                  </div>
                  )}
                  <label className="fieldset rate-field"><span className="label">Rate · per {CATEGORIES[d.type].unit} · {d.per === 'hour' ? 'hour' : 'month'}</span>
                    <span className="rate-input"><span className="mono">৳</span><input className="mono" inputMode="numeric" value={d.rate} onChange={(e) => set({ rate: e.target.value.replace(/\D/g, '') })} placeholder={suggestion ? String(suggestion) : '0'} /></span>
                    {suggestion && <button type="button" className="suggest" onClick={() => set({ rate: String(suggestion) })}><Icon name="sparkle" size={14} />Nearby average {taka(suggestion)} · use it</button>}
                  </label>
                  {d.per === 'hour' && (
                    <div className="two-col">
                      <label className="fieldset"><span className="label">Opens</span><select className="field mono" value={d.opens} onChange={(e) => set({ opens: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}</select></label>
                      <label className="fieldset"><span className="label">Closes</span><select className="field mono" value={d.closes} onChange={(e) => set({ closes: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => h + 1).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}</select></label>
                    </div>
                  )}
                  {d.per === 'hour' && d.closes <= d.opens && <p className="field-error">Closing time must be after opening time.</p>}
                  {Number(d.rate) > 0 && Number(d.capacity) > 0 && (
                    <div className="projection">
                      <span className="label">If half your capacity books</span>
                      <strong className="display">{taka((d.per === 'hour' ? (d.closes - d.opens) * 26 : 1) * Number(d.rate) * Number(d.capacity) * 0.5 * 0.9)}</strong>
                      <span className="small">per month, after a 10% sample commission</span>
                    </div>
                  )}
                </section>
              )}

              {step === 4 && (
                <section className="stack">
                  <h2 className="h2">Ready to publish</h2>
                  <dl className="review">
                    {[['Type', d.type], ['Name', d.name], ['Capacity', `${d.capacity} ${CATEGORIES[d.type].unit}`], ['Location', d.address || d.area], ['Rate', `${taka(Number(d.rate))} per ${CATEGORIES[d.type].unit} · ${d.per === 'hour' ? 'hour' : 'month'}`],
                      ...(d.per === 'hour' ? [['Hours', `${String(d.opens).padStart(2, '0')}:00–${String(d.closes).padStart(2, '0')}:00 daily for 14 days`]] : []),
                      ['Photos', `${d.photos.length} uploaded`], ['Booking', request ? 'On request: you reply with a price' : d.per === 'hour' ? 'Half of one hour’s rate to hold, pay for time used on exit' : 'Weekly or monthly · 20% advance, balance at checkout'], ['Amenities', d.amenities.join(', ') || '—']].map(([k, v]) => (
                      <div className="kv" key={k}><dt>{k}</dt><dd>{v}</dd></div>
                    ))}
                  </dl>
                  <p className="small muted">You can pause, reprice or repaint availability any time from Listings.</p>
                </section>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="wizard-foot">
            <button className="btn ghost" onClick={() => (step ? go(step - 1) : navigate('/host/listings'))}><Icon name="arrowLeft" />{step ? 'Back' : 'Cancel'}</button>
            <span className="mono small muted">{step + 1} / {STEPS.length}</span>
            {step < 4
              ? <button className="btn signal" disabled={!valid[step]} onClick={() => go(step + 1)}>Continue<Icon name="arrow" /></button>
              : <button className="btn go" onClick={publish}><Icon name="sparkle" />Publish listing</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
