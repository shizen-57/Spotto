import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { FACILITIES } from '../lib/data.js';
import { cx, num } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { dayAvailability, slotStates, useApp } from '../lib/store.js';
import { clockTime, dayKey } from '../lib/time.js';
import { CityMap } from '../map/CityMap.jsx';
import { Clock, Ticker } from '../ui/bits.jsx';
import { Icon, Logo } from '../ui/Icon.jsx';
import './landing.css';

const DOORS = [
  { n: '01', title: 'Find space', sub: 'Book a dock, yard, shelf or parking bay by the hour or month.', icon: 'search', href: '/explore', cta: 'Open the map' },
  { n: '02', title: 'Host space', sub: 'Publish idle capacity. Let cameras tell you when a bay frees up.', icon: 'warehouse', href: '/host', cta: 'Open host desk' },
  { n: '03', title: 'Run the gate', sub: 'Read the plate, match the booking, lift the barrier.', icon: 'barrier', href: '/gate', cta: 'Open console' },
  { n: '04', title: 'Watch it work', sub: 'Follow one truck from free bay to departure in 7 steps.', icon: 'play', href: '/tour', cta: 'Play walkthrough' },
];

function DockDoor({ door, index }) {
  const [opening, setOpening] = useState(false);
  const go = () => {
    setOpening(true);
    setTimeout(() => navigate(door.href), 520);
  };
  return (
    <motion.li className={cx('dock', opening && 'opening')} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 + index * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
      <div className="dock-sign"><span className="mono">DOCK {door.n}</span><span className="dock-lamp" /></div>
      <button className="dock-frame" onClick={go} aria-label={`${door.title}. ${door.sub}`}>
        <span className="dock-inside">
          <span className="dock-icon"><Icon name={door.icon} size={26} stroke={1.5} /></span>
          <span className="dock-title">{door.title}</span>
          <span className="dock-sub">{door.sub}</span>
          <span className="dock-cta">{door.cta} <Icon name="arrow" size={16} /></span>
        </span>
        <span className="dock-shutter" aria-hidden="true">
          <span className="dock-shutter-label">{door.title}</span>
          <span className="dock-handle" />
        </span>
        <span className="dock-floor" aria-hidden="true" />
      </button>
      <div className="dock-bumpers" aria-hidden="true"><span /><span /></div>
    </motion.li>
  );
}

export default function Landing() {
  const st = useApp();
  const today = dayKey();

  const stats = useMemo(() => {
    const hourly = st.spaces.filter((s) => s.hourly && s.status === 'live');
    const openHours = hourly.reduce((sum, s) => sum + slotStates(st, s, today).filter((x) => x === 'open').length * s.capacity, 0) / 2;
    const published = hourly.reduce((sum, s) => sum + [...dayAvailability(st, s, today)].filter((c) => c === '1').length * s.capacity, 0) / 2;
    const verified = st.gateEvents.filter((e) => (e.kind === 'check-in' || e.kind === 'check-out') && dayKey(new Date(e.at)) === today).length;
    return { openHours, published, verified, live: st.spaces.filter((s) => s.status === 'live').length };
  }, [st, today]);

  const feed = useMemo(() => {
    const items = st.gateEvents.slice(0, 8).map((e) => {
      const f = FACILITIES[e.facility]?.name ?? 'Gate';
      const verb = { 'check-in': 'checked in at', 'check-out': 'departed', denied: 'was turned away at', arrival: 'is approaching' }[e.kind] ?? e.kind;
      return `${clockTime(e.at)}  ${e.ref ?? 'UNBOOKED'} ${verb} ${f}`;
    });
    const published = st.alerts.filter((a) => a.status === 'published').map((a) => `Camera-detected vacancy published · ${a.published.length / 2} h`);
    return [...items, ...published, 'Every plate shown is fictional', 'Prices in Bangladeshi taka'];
  }, [st]);

  return (
    <div className="landing">
      <header className="landing-top">
        <Logo size={26} />
        <div className="landing-meta">
          <span className="mono tiny">23.87°N 90.40°E</span>
          <span className="landing-clock mono"><span className="dot live" style={{ color: 'var(--go-2)' }} />DHAKA <Clock /></span>
          <button className="btn sm ghost" onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}>
            <Icon name="search" size={15} />Jump to <span className="kbd">Ctrl K</span>
          </button>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <motion.p className="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            North Dhaka · Prototype · Sample data
          </motion.p>
          <h1 className="landing-title display" aria-label="Idle space, moving again.">
            {['Idle space,', 'moving', 'again.'].map((line, i) => (
              <span className="line-mask" key={line}>
                <motion.span className={cx('line', i === 1 && 'line-mark')} initial={{ y: '105%' }} animate={{ y: '0%' }}
                  transition={{ delay: 0.05 + i * 0.09, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{line}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="lede" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.6 }}>
            Spotto turns empty loading docks, yards, shelves and parking across Uttara, Tongi and Gazipur into space you can book by the hour.
            At the gate, it reads the plate and checks the booking before the barrier goes up.
          </motion.p>
          <motion.dl className="landing-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <div><dt className="label">Dock-hours open now</dt><dd className="display"><Ticker value={stats.openHours} /></dd></div>
            <div><dt className="label">Published today</dt><dd className="display"><Ticker value={stats.published} /><small>h</small></dd></div>
            <div><dt className="label">Gate checks today</dt><dd className="display"><Ticker value={stats.verified} /></dd></div>
            <div><dt className="label">Spaces live</dt><dd className="display"><Ticker value={stats.live} /></dd></div>
          </motion.dl>
        </div>

        <motion.div className="landing-map" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <CityMap mode="ambient" spaces={st.spaces.filter((s) => s.status === 'live')} center={[860, 470]} width={1180} trafficDensity={1.5}
            pinLabel={(s) => (s.per === 'hour' ? `৳${num(s.rate)}/h` : s.type === 'Warehouse' || s.type === 'Cold Storage' || s.type === 'Open Storage' || s.type === 'Fulfilment Hub' ? `৳${s.rate}/ft²` : `৳${num(s.rate)}`)}
            livePins={st.spaces.filter((s) => s.hourly)} onSelect={(id) => id && navigate(`/space/${id}`)} />
          <span className="reg reg-tl" /><span className="reg reg-tr" /><span className="reg reg-bl" /><span className="reg reg-br" />
          <div className="map-legend">
            <span><i className="lg-truck" />Truck on a Spotto booking</span>
            <span><i className="lg-truck lg-other" />Other traffic</span>
            <span><i className="lg-live" />Bookable by the hour</span>
          </div>
          <p className="map-sheet mono">SHEET 01 · UTTARA–TONGI · ILLUSTRATIVE</p>
        </motion.div>
      </section>

      <section className="docks-wrap" aria-labelledby="docks-heading">
        <div className="docks-head">
          <h2 id="docks-heading" className="label">Choose a door</h2>
          <span className="tiny muted">All four workspaces share one live demo. Open two tabs and watch a booking reach the gate.</span>
        </div>
        <ul className="docks">
          {DOORS.map((d, i) => <DockDoor key={d.n} door={d} index={i} />)}
        </ul>
      </section>

      <div className="marquee hazard-band" aria-label="Recent activity">
        <div className="marquee-track mono">
          {[...feed, ...feed].map((f, i) => <span key={i}>{f}<i>◆</i></span>)}
        </div>
      </div>

      <footer className="landing-foot">
        <p className="tiny muted">Round 1 prototype. Facilities, people, plates, prices and bookings are fictional, and the map is illustrative. Data stays in this browser.</p>
        <p className="tiny muted mono">SDG 9.4 · RESOURCE-EFFICIENT INDUSTRY</p>
      </footer>
    </div>
  );
}
