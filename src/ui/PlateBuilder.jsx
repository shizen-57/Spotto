import { useState } from 'react';
import { toBangla } from '../lib/format.js';
import { Plate } from './bits.jsx';

const CITIES = ['ঢাকা মেট্রো', 'চট্ট মেট্রো', 'গাজীপুর', 'নারায়ণগঞ্জ', 'খুলনা মেট্রো', 'সিলেট মেট্রো'];
const CLASSES = ['ট', 'ড', 'ন', 'গ', 'খ', 'চ', 'ঠ', 'শ'];
const CLASS_HINT = { 'ট': 'Heavy truck', 'ড': 'Medium truck', 'ন': 'Covered van', 'গ': 'Private car', 'খ': 'Private car', 'চ': 'Microbus', 'ঠ': 'Prime mover', 'শ': 'Delivery van' };

/** Compose a Bangladeshi registration from its parts and preview it live. */
export function PlateBuilder({ onAdd }) {
  const [city, setCity] = useState(CITIES[0]);
  const [cls, setCls] = useState('ট');
  const [series, setSeries] = useState('');
  const [number, setNumber] = useState('');
  const valid = series.length === 2 && number.length === 4;
  const plate = `${city}-${cls} ${toBangla(series || '00')}-${toBangla(number || '0000')}`;
  return (
    <div className="plate-builder">
      <div className="plate-builder-preview"><Plate plate={plate} size="lg" /></div>
      <div className="plate-builder-fields">
        <label className="fieldset"><span className="label">Area</span>
          <select className="field bn" value={city} onChange={(e) => setCity(e.target.value)}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="fieldset"><span className="label">Class</span>
          <select className="field bn" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c} value={c}>{c} · {CLASS_HINT[c]}</option>)}</select>
        </label>
        <label className="fieldset"><span className="label">Series</span>
          <input className="field mono" inputMode="numeric" maxLength={2} placeholder="11" value={series} onChange={(e) => setSeries(e.target.value.replace(/\D/g, ''))} />
        </label>
        <label className="fieldset"><span className="label">Number</span>
          <input className="field mono" inputMode="numeric" maxLength={4} placeholder="2345" value={number} onChange={(e) => setNumber(e.target.value.replace(/\D/g, ''))} />
        </label>
      </div>
      <button type="button" className="btn" disabled={!valid} onClick={() => { onAdd(plate); setSeries(''); setNumber(''); }}>Add vehicle</button>
      <p className="tiny muted">Digits convert to Bangla numerals automatically. Use a fictional registration.</p>
    </div>
  );
}
