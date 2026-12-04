import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY_NAMES } from '../lib/data.js';
import { cx } from '../lib/format.js';
import { navigate, setQuery } from '../lib/router.js';
import { distanceKm, HOME_POINT, pinLabel, priceParts } from '../lib/space.js';
import { slotStates, useApp } from '../lib/store.js';
import { dayKey } from '../lib/time.js';
import { CityMap } from '../map/CityMap.jsx';
import { Empty, Segmented } from '../ui/bits.jsx';
import { Blueprint } from '../ui/Blueprint.jsx';
import { Icon } from '../ui/Icon.jsx';
import { SpaceCard } from '../ui/SpaceCard.jsx';
import './explore.css';

const SORTS = { recommended: 'Recommended', near: 'Nearest', low: 'Price: low to high', rating: 'Top rated' };

function MapPreview({ space, onClose }) {
  const price = priceParts(space);
  return (
    <motion.div className="map-preview" initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
      <div className="map-preview-art"><Blueprint type={space.type} seed={space.id} label={space.name} /></div>
      <div className="map-preview-body">
        <p className="label">{space.type} · {space.area}</p>
        <h3 className="h3">{space.name}</h3>
        <p className="small muted">{space.desc.split('. ')[0]}.</p>
        <div className="row between" style={{ marginTop: 10 }}>
          <span><strong className="mono" style={{ fontSize: 18 }}>{price.amount}</strong> <span className="tiny muted">{price.unit}</span></span>
          <button className="btn sm signal" onClick={() => navigate(`/space/${space.id}`)}>View space<Icon name="arrow" size={15} /></button>
        </div>
      </div>
      <button className="btn icon sm quiet map-preview-close" onClick={onClose} aria-label="Close preview"><Icon name="close" size={16} /></button>
    </motion.div>
  );
}

export default function Explore({ query }) {
  const st = useApp();
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(query.space ? Number(query.space) : null);
  const [view, setView] = useState('split');
  const [text, setText] = useState(query.q ?? '');
  const listRef = useRef(null);
  const cat = query.cat ?? 'All';
  const mode = query.mode ?? 'any';
  const sort = query.sort ?? 'recommended';

  useEffect(() => {
    const id = setTimeout(() => setQuery({ q: text.trim() }), 180);
    return () => clearTimeout(id);
  }, [text]);

  const today = dayKey();
  const results = useMemo(() => {
    const needle = (query.q ?? '').toLowerCase();
    let list = st.spaces.filter((s) => s.status === 'live'
      && (cat === 'All' || s.type === cat)
      && (mode === 'any' || (mode === 'hour' ? s.per === 'hour' : s.per === 'month'))
      && (!needle || [s.name, s.type, s.area, s.desc].some((f) => f.toLowerCase().includes(needle))));
    const by = {
      recommended: (a, b) => (b.per === 'hour') - (a.per === 'hour') || (b.rating ?? 0) * Math.log(b.reviews + 2) - (a.rating ?? 0) * Math.log(a.reviews + 2),
      near: (a, b) => distanceKm(a) - distanceKm(b),
      low: (a, b) => a.rate - b.rate,
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    }[sort];
    list = [...list].sort(by);
    return list;
  }, [st.spaces, cat, mode, sort, query.q]);

  const counts = useMemo(() => {
    const c = { All: 0 };
    for (const s of st.spaces) if (s.status === 'live') { c.All += 1; c[s.type] = (c[s.type] ?? 0) + 1; }
    return c;
  }, [st.spaces]);

  const openNow = useMemo(() => st.spaces.filter((s) => s.hourly && s.status === 'live' && slotStates(st, s, today).some((x) => x === 'open')), [st, today]);

  // Selecting a pin scrolls its card into view.
  useEffect(() => {
    if (selected == null) return;
    listRef.current?.querySelector(`[data-space="${selected}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selected]);

  const selectedSpace = results.find((s) => s.id === selected);

  return (
    <div className={cx('explore', `view-${view}`)}>
      <aside className="explore-list" ref={listRef}>
        <div className="explore-controls">
          <div className="explore-title">
            <h1 className="h1">Find space</h1>
            <p className="muted small"><Icon name="pin" size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> Near Sector 7, Uttara · sample location</p>
          </div>
          <label className="searchbox">
            <Icon name="search" />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Warehouse, dock, Tongi, cold…" aria-label="Search spaces" />
            {text && <button className="btn icon sm quiet" onClick={() => setText('')} aria-label="Clear search"><Icon name="close" size={15} /></button>}
          </label>
          <div className="cat-strip" role="toolbar" aria-label="Categories">
            {['All', ...CATEGORY_NAMES].map((c) => (
              <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setQuery({ cat: c === 'All' ? '' : c })} title={c === 'All' ? undefined : CATEGORIES[c].blurb}>
                {c === 'All' ? 'All spaces' : c}<span className="count">{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="row between wrap" style={{ gap: 10 }}>
            <Segmented size="sm" label="Booking type" value={mode} onChange={(v) => setQuery({ mode: v === 'any' ? '' : v })}
              options={[{ value: 'any', label: 'Any term' }, { value: 'hour', label: 'By the hour' }, { value: 'month', label: 'Monthly' }]} />
            <label className="sort">
              <span className="sr">Sort</span>
              <select className="field" value={sort} onChange={(e) => setQuery({ sort: e.target.value === 'recommended' ? '' : e.target.value })}>
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
        </div>

        {openNow.length > 0 && mode !== 'month' && cat === 'All' && !query.q && (
          <button className="open-now" onClick={() => setQuery({ mode: 'hour' })}>
            <span className="dot live" />
            <span className="grow"><strong>{openNow.length === 1 ? '1 space has' : `${openNow.length} spaces have`} open slots right now</strong><span className="small"> · book and drive in today</span></span>
            <Icon name="arrow" size={16} />
          </button>
        )}

        <p className="label results-count" aria-live="polite">{results.length} {results.length === 1 ? 'space' : 'spaces'}{cat !== 'All' ? ` · ${cat}` : ''}</p>
        <div className="results">
          {results.map((s, i) => (
            <SpaceCard key={s.id} space={s} index={i} active={s.id === hovered || s.id === selected} onHover={setHovered} />
          ))}
          {results.length === 0 && (
            <Empty icon="search" title="Nothing matches yet" body="Try another category or clear the search. Hosts publish new space every day."
              action={<button className="btn ghost sm" onClick={() => { setText(''); setQuery({ cat: '', mode: '', q: '' }); }}>Clear filters</button>} />
          )}
        </div>
      </aside>

      <section className="explore-map" aria-label="Map of results">
        <CityMap spaces={results} selectedId={selected} hoveredId={hovered} onSelect={setSelected} onHover={setHovered}
          pinLabel={pinLabel} center={[820, 520]} width={1050} livePins={openNow} home={HOME_POINT}>
          <AnimatePresence>{selectedSpace && <MapPreview key={selectedSpace.id} space={selectedSpace} onClose={() => setSelected(null)} />}</AnimatePresence>
          <div className="map-hint mono">DRAG TO PAN · SCROLL TO ZOOM</div>
        </CityMap>
      </section>

      <button className="btn view-toggle" onClick={() => setView(view === 'map' ? 'split' : 'map')}>
        <Icon name={view === 'map' ? 'list' : 'map'} size={16} />{view === 'map' ? 'Show list' : 'Show map'}
      </button>
    </div>
  );
}
