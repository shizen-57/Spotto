import { useMemo, useState } from 'react';
import { CATEGORY_NAMES } from '../lib/data.js';
import { taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { distanceKm, HOME_POINT, pinLabel } from '../lib/space.js';
import { freeNow, spaceById, useApp } from '../lib/store.js';
import { SpaceMap } from '../map/SpaceMap.jsx';
import { categoryCover } from '../ui/Photo.jsx';
import { Icon } from '../ui/Icon.jsx';
import { SpaceCard } from '../ui/SpaceCard.jsx';
import { BookingStrip } from './Trips.jsx';
import './home.css';
import './explore.css';

export default function Home() {
  const st = useApp();
  const [q, setQ] = useState('');
  const live = st.spaces.filter((s) => s.status === 'live');
  const nearby = useMemo(() => [...live].sort((a, b) => distanceKm(a) - distanceKm(b)).slice(0, 8), [live]);
  const openNow = live.filter((s) => s.hourly && freeNow(st, s) > 0);
  const attention = st.bookings.filter((b) => b.renter === 'you' && (b.status === 'active' || b.status === 'held' || b.status === 'quoted'))
    .sort((a, b) => ['active', 'quoted', 'held'].indexOf(a.status) - ['active', 'quoted', 'held'].indexOf(b.status)).slice(0, 2);
  const first = st.profile.name.split(' ')[0];

  return (
    <div className="page home">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="label">Hi {first}</p>
          <h1 className="h1">Find parking, storage and loading space near you</h1>
          <form className="home-search" onSubmit={(e) => { e.preventDefault(); navigate(`/explore${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); }}>
            <Icon name="search" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “warehouse Uttara” or “truck parking”" aria-label="Search spaces" />
            <button className="btn signal">Search</button>
          </form>
          <div className="home-cats" aria-label="Browse by category">
            {CATEGORY_NAMES.map((c) => (
              <button key={c} className="home-cat" onClick={() => navigate(`/explore?cat=${encodeURIComponent(c)}`)}>
                <span className="home-cat-art"><img className="photo photo-ill" src={categoryCover(c)} alt="" loading="lazy" /></span>
                <span>{c}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {attention.length > 0 && (
        <section className="home-section">
          <div className="section-head"><h2 className="h2">Your bookings</h2><a className="link" href="#/trips">See all</a></div>
          <div className="stack">
            {attention.map((b) => <BookingStrip key={b.ref} b={b} space={spaceById(st, b.spaceId)} />)}
          </div>
        </section>
      )}

      <section className="home-section home-split">
        <div className="home-map-card">
          <div className="section-head"><div><h2 className="h2">Near Sector 7, Uttara</h2><p className="small muted">{live.length} spaces · {openNow.length} with room right now</p></div>
            <button className="btn ghost sm" onClick={() => navigate('/explore')}><Icon name="map" size={15} />Open map</button></div>
          <SpaceMap spaces={live} pinLabel={pinLabel} center={HOME_POINT} zoom={13} home={HOME_POINT} onSelect={(id) => id && navigate(`/space/${id}`)} className="home-map" />
        </div>
        <div className="home-now">
          <h2 className="h2">Available by the hour</h2>
          <p className="small muted">Pay half the hourly rate to hold a spot for 30 min. Settle the rest when you leave.</p>
          <ul className="now-list">
            {live.filter((s) => s.hourly).map((s) => {
              const free = freeNow(st, s);
              return (
                <li key={s.id}>
                  <a href={`#/space/${s.id}`} className="now-item">
                    <span className={free ? 'now-dot on' : 'now-dot'} />
                    <span className="grow"><strong>{s.name}</strong><span className="small muted">{s.area} · {distanceKm(s).toFixed(1)} km</span></span>
                    <span className="now-meta"><strong>{taka(s.rate)}/h</strong><span className="tiny muted">{free ? `${free} of ${s.capacity} free now` : 'Full or closed now'}</span></span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="home-section">
        <div className="section-head"><h2 className="h2">Closest to you</h2><a className="link" href="#/explore?sort=near">See all {live.length}</a></div>
        <div className="saved-grid">
          {nearby.map((s, i) => <SpaceCard key={s.id} space={s} layout="tile" index={i} />)}
        </div>
      </section>

      <section className="home-section home-entry">
        <a href="#/explore" className="entry-card">
          <span className="entry-icon"><Icon name="search" size={22} /></span>
          <span className="grow"><strong>Need space?</strong><span className="small muted">Parking by the hour, warehouses and shops by the month, and quotes for open yards.</span></span>
          <Icon name="arrow" />
        </a>
        <a href="#/host" className="entry-card dark">
          <span className="entry-icon"><Icon name="warehouse" size={22} /></span>
          <span className="grow"><strong>Have idle space?</strong><span className="small">List a dock, yard or parking and choose when it’s available.</span></span>
          <Icon name="arrow" />
        </a>
      </section>
      <p className="tiny muted home-foot">Prototype with sample spaces, people and prices. Payments are simulated.</p>
    </div>
  );
}
