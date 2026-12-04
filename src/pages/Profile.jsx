import { useState } from 'react';
import { taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions, useApp } from '../lib/store.js';
import { Plate, Segmented, Ticker } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Confirm, toast } from '../ui/overlay.jsx';
import { PlateBuilder } from '../ui/PlateBuilder.jsx';
import './profile.css';

export default function Profile() {
  const st = useApp();
  const p = st.profile;
  const [form, setForm] = useState({ name: p.name, company: p.company, phone: p.phone, email: p.email });
  const [resetOpen, setResetOpen] = useState(false);
  const dirty = Object.keys(form).some((k) => form[k] !== p[k]);
  const mine = st.bookings.filter((b) => b.renter === 'you' && b.status !== 'cancelled');
  const spent = mine.reduce((s, b) => s + b.total, 0);
  const hours = mine.filter((b) => b.kind === 'hourly').reduce((s, b) => s + (b.to - b.from) / 60, 0);

  const save = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast('Your name can’t be empty', { tone: 'stop', icon: 'alert' });
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return toast('That email doesn’t look right', { tone: 'stop', icon: 'alert' });
    actions.updateProfile({ ...form, name: form.name.trim() });
    toast('Profile saved');
  };

  return (
    <div className="page profile">
      <header className="profile-hero">
        <span className="profile-avatar">{p.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>
        <div className="grow">
          <span className="label">Renter · verified business (sample)</span>
          <h1 className="h1">{p.name}</h1>
          <p className="muted">{p.company}</p>
        </div>
        <dl className="profile-stats">
          <div><dt className="label">Bookings</dt><dd className="display"><Ticker value={mine.length} /></dd></div>
          <div><dt className="label">Dock-hours</dt><dd className="display"><Ticker value={hours} /></dd></div>
          <div><dt className="label">Spent</dt><dd className="display"><Ticker value={spent} format={taka} /></dd></div>
        </dl>
      </header>

      <div className="profile-grid">
        <form className="profile-card" onSubmit={save}>
          <h2 className="h2">Details</h2>
          {[['name', 'Full name'], ['company', 'Company'], ['phone', 'Phone'], ['email', 'Email']].map(([k, label]) => (
            <label key={k} className="fieldset"><span className="label">{label}</span>
              <input className="field" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} type={k === 'email' ? 'email' : 'text'} />
            </label>
          ))}
          <div className="row">
            <button className="btn" disabled={!dirty}>Save changes</button>
            {dirty && <button type="button" className="btn quiet" onClick={() => setForm({ name: p.name, company: p.company, phone: p.phone, email: p.email })}>Discard</button>}
          </div>
        </form>

        <section className="profile-card">
          <h2 className="h2">Vehicles</h2>
          <p className="small muted">Gates match these plates against your bookings.</p>
          <ul className="vehicle-list">
            {p.vehicles.map((v) => (
              <li key={v}>
                <Plate plate={v} size="md" />
                <button className="btn icon sm quiet" aria-label={`Remove ${v}`} disabled={p.vehicles.length === 1}
                  onClick={() => { actions.removeVehicle(v); toast('Vehicle removed', { icon: 'trash', action: { label: 'Undo', run: () => actions.addVehicle(v) } }); }}>
                  <Icon name="trash" size={16} />
                </button>
              </li>
            ))}
          </ul>
          <PlateBuilder onAdd={(plate) => (actions.addVehicle(plate) ? toast('Vehicle added', { icon: 'truck' }) : toast('Already saved', { tone: 'stop', icon: 'alert' }))} />
        </section>

        <section className="profile-card">
          <h2 className="h2">Default payment</h2>
          <Segmented value={p.pay} onChange={(v) => { actions.updateProfile({ pay: v }); toast(`${v} set as default`); }} label="Payment method"
            options={['bKash', 'Nagad', 'Card', 'Invoice']} />
          <h2 className="h2" style={{ marginTop: 18 }}>Demo</h2>
          <div className="demo-links">
            <button className="pop-item" onClick={() => navigate('/host')}><span className="pop-icon"><Icon name="warehouse" /></span><span className="grow"><strong>Switch to the host desk</strong><span className="muted small">See your bookings from the other side</span></span><Icon name="chevron" /></button>
            <button className="pop-item" onClick={() => window.open('#/gate', '_blank')}><span className="pop-icon"><Icon name="barrier" /></span><span className="grow"><strong>Open the gate in a new tab</strong><span className="muted small">Both tabs stay in sync</span></span><Icon name="arrowUpRight" /></button>
            <button className="pop-item" onClick={() => setResetOpen(true)}><span className="pop-icon"><Icon name="refresh" /></span><span className="grow"><strong>Reset demo data</strong><span className="muted small">Restore sample bookings and listings</span></span><Icon name="chevron" /></button>
          </div>
        </section>
      </div>
      <Confirm open={resetOpen} onClose={() => setResetOpen(false)} title="Reset the demo?" confirmLabel="Reset"
        body="This clears your bookings, listings and camera alerts in this browser and restores the samples." onConfirm={() => { actions.reset(); toast('Demo data restored', { icon: 'refresh' }); }} />
    </div>
  );
}
