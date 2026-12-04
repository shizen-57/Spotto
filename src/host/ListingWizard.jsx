import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { CATEGORIES, CATEGORY_NAMES, DETAIL_FIELDS, FACILITIES, openingDay } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { pinLabel } from '../lib/space.js';
import { actions, useApp } from '../lib/store.js';
import { addDays, dayKey } from '../lib/time.js';
import { CityMap } from '../map/CityMap.jsx';
import { Segmented } from '../ui/bits.jsx';
import { Blueprint } from '../ui/Blueprint.jsx';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';
import { SpaceCard } from '../ui/SpaceCard.jsx';
import './host.css';
import './listings.css';
import '../pages/explore.css';

const STEPS = ['Type', 'Basics', 'Location', 'Pricing', 'Review'];
const AMENITIES = ['24/7 guard', 'CCTV', 'Forklift', 'Generator backup', 'Dock leveller', 'Covered', 'Wash point', 'Driver rest area', 'Fibre internet', 'Gate pass'];
const HOURLY_OK = new Set(['Parking', 'Loading Bay', 'Truck Yard', 'Fulfilment Hub']);
const AREAS = [['Sector 7, Uttara', [790, 640]], ['Sector 10, Uttara', [700, 360]], ['Abdullahpur, Uttara', [860, 310]], ['Tongi, Gazipur', [1120, 150]], ['Diabari, Dhaka', [380, 480]], ['Airport Road, Uttara', [970, 700]]];

export default function ListingWizard() {
  const st = useApp();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState({ type: null, name: '', area: AREAS[0][0], at: null, capacity: '', desc: '', detail: '', amenities: ['CCTV'], per: 'month', rate: '', opens: 8, closes: 20, gate: false, photo: null });
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const facility = FACILITIES[st.host.facility];
  const peers = d.type ? st.spaces.filter((s) => s.type === d.type && s.per === d.per) : [];
  const suggestion = peers.length ? Math.round(peers.reduce((s, p) => s + p.rate, 0) / peers.length) : null;

  const valid = [
    !!d.type,
    d.name.trim().length >= 4 && Number(d.capacity) > 0 && d.desc.trim().length >= 20,
    !!d.at,
    Number(d.rate) > 0 && (d.per === 'month' || d.closes > d.opens),
    true,
  ];
  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const preview = {
    id: 999, type: d.type ?? 'Warehouse', name: d.name || 'Your space', area: d.area, at: d.at ?? [800, 500], rate: Number(d.rate) || 0, per: d.per,
    capacity: Number(d.capacity) || 1, desc: d.desc, specs: [], amenities: d.amenities, host: 'you', rating: null, reviews: 0, status: 'live', gate: d.gate ? st.host.facility : undefined,
  };

  const publish = () => {
    const initialAvailability = {};
    if (d.per === 'hour') for (let i = 0; i < 14; i++) initialAvailability[addDays(dayKey(), i)] = openingDay(d.opens, d.closes);
    const id = actions.addSpace({
      ...preview, id: undefined, desc: d.desc.trim(), name: d.name.trim(), photo: d.photo ?? undefined,
      specs: [['Capacity', d.capacity], ...(d.detail ? [[DETAIL_FIELDS[d.type][0], d.detail]] : []), ...(d.per === 'hour' ? [['Hours', `${String(d.opens).padStart(2, '0')}–${d.closes}`]] : [])],
      hourly: d.per === 'hour' ? { opens: d.opens, closes: d.closes, vehicle: 'Any' } : undefined,
      instant: d.per === 'hour', initialAvailability,
    });
    toast('Your listing is live on the map', { icon: 'sparkle', action: { label: 'View', run: () => navigate(`/space/${id}`) } });
    navigate(d.per === 'hour' ? `/host/listing/${id}?tab=availability` : `/host/listing/${id}`);
  };

  const onPhoto = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Choose an image file', { tone: 'stop', icon: 'alert' });
    if (file.size > 900_000) return toast('Use an image under 900 KB for this demo', { tone: 'stop', icon: 'alert' });
    const reader = new FileReader();
    reader.onload = () => set({ photo: reader.result });
    reader.readAsDataURL(file);
  };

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
                    {CATEGORY_NAMES.map((t, i) => (
                      <button key={t} className={cx('type-tile', d.type === t && 'on')} onClick={() => { set({ type: t, per: HOURLY_OK.has(t) && d.per === 'hour' ? 'hour' : HOURLY_OK.has(t) && t === 'Loading Bay' ? 'hour' : 'month' }); setTimeout(() => go(1), 260); }}>
                        <span className="type-art"><Blueprint type={t} seed={i + 40} /></span>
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
                  <label className="fieldset"><span className="label">Description · {d.desc.trim().length}/20 min</span><textarea className="field" value={d.desc} onChange={(e) => set({ desc: e.target.value })} placeholder="Access hours, what fits, how trucks get in…" maxLength={400} /></label>
                  <div className="fieldset"><span className="label">Amenities</span>
                    <div className="row wrap" style={{ gap: 6 }}>
                      {AMENITIES.map((a) => <button type="button" key={a} className="chip" aria-pressed={d.amenities.includes(a)} onClick={() => set({ amenities: d.amenities.includes(a) ? d.amenities.filter((x) => x !== a) : [...d.amenities, a] })}>{d.amenities.includes(a) && <Icon name="check" size={13} stroke={2.4} />}{a}</button>)}
                    </div>
                  </div>
                  <div className="fieldset"><span className="label">Photo (optional)</span>
                    <label className={cx('drop', d.photo && 'has')} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onPhoto(e.dataTransfer.files[0]); }}>
                      {d.photo ? <img src={d.photo} alt="Upload preview" /> : <><Icon name="upload" size={22} /><span><strong>Drop an image</strong> or click to choose</span><span className="tiny muted">JPG or PNG under 900 KB · stays in this browser</span></>}
                      <input type="file" accept="image/*" className="sr" onChange={(e) => onPhoto(e.target.files[0])} />
                    </label>
                    {d.photo && <button type="button" className="btn sm quiet" onClick={() => set({ photo: null })}><Icon name="trash" size={14} />Remove photo</button>}
                  </div>
                </section>
              )}

              {step === 2 && (
                <section className="stack">
                  <h2 className="h2">Where is it?</h2>
                  <p className="muted">Pick an area, then click the map to drop the pin on your gate.</p>
                  <div className="row wrap" style={{ gap: 6 }}>
                    {AREAS.map(([name, at]) => <button key={name} className="chip" aria-pressed={d.area === name} onClick={() => set({ area: name, at })}>{name}</button>)}
                  </div>
                  <div className="pick-map">
                    <CityMap className="picking" spaces={st.spaces.filter((s) => s.status === 'live')} pinLabel={pinLabel} onPick={(at) => set({ at })} picked={d.at} center={d.at ?? [820, 480]} width={1100} trafficDensity={0.7} />
                    {!d.at && <div className="pick-hint mono">CLICK TO DROP YOUR PIN</div>}
                  </div>
                  {facility && (
                    <label className="gate-toggle">
                      <input type="checkbox" checked={d.gate} onChange={(e) => set({ gate: e.target.checked })} />
                      <span><strong>Verify arrivals at {facility.name} · {facility.gate}</strong><span className="small muted">Renters get a gate pass and the guard checks their plate. Linked from your sticker code.</span></span>
                    </label>
                  )}
                </section>
              )}

              {step === 3 && (
                <section className="stack">
                  <h2 className="h2">Pricing & schedule</h2>
                  <div className="fieldset"><span className="label">How do renters book?</span>
                    <Segmented value={d.per} onChange={(per) => set({ per, rate: '' })} label="Term" options={[{ value: 'hour', label: 'By the hour', icon: 'clock' }, { value: 'month', label: 'Monthly', icon: 'calendar' }]} />
                    <span className="field-hint">{d.per === 'hour' ? 'Best for docks, yards and parking that sit idle between your own shifts.' : 'Best for storage and shopfronts with longer stays.'}</span>
                  </div>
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
                    {[['Type', d.type], ['Name', d.name], ['Capacity', `${d.capacity} ${CATEGORIES[d.type].unit}`], ['Location', d.area], ['Rate', `${taka(Number(d.rate))} per ${CATEGORIES[d.type].unit} · ${d.per === 'hour' ? 'hour' : 'month'}`],
                      ...(d.per === 'hour' ? [['Hours', `${String(d.opens).padStart(2, '0')}:00–${String(d.closes).padStart(2, '0')}:00 daily for 14 days`]] : []),
                      ['Gate check', d.gate ? `${facility.name} · plate verified` : 'Not linked'], ['Amenities', d.amenities.join(', ') || '—']].map(([k, v]) => (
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
