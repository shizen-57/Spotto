import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_NAMES } from '../lib/data.js';
import { cx } from '../lib/format.js';
import { navigate, setQuery } from '../lib/router.js';
import { distanceKm, HOME_POINT, pinLabel, priceParts } from '../lib/space.js';
import { freeNow, useApp } from '../lib/store.js';
import { SpaceMap } from '../map/SpaceMap.jsx';
import { Empty, Segmented } from '../ui/bits.jsx';
import { SpacePhoto } from '../ui/Photo.jsx';
import { Icon } from '../ui/Icon.jsx';
import { SpaceCard } from '../ui/SpaceCard.jsx';
import './explore.css';

const SORTS = { recommended: 'Recommended', near: 'Nearest', low: 'Lowest price', rating: 'Top rated' };
const PAGE_SIZE = 5;

function MapPreview({ space, onClose }) {
  const price = priceParts(space);
  return (
    <motion.div className="map-preview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2 }}>
      <div className="map-preview-art"><SpacePhoto space={space} /></div>
      <div className="map-preview-body">
        <span className="small muted">{space.type} · {space.area}</span>
        <strong className="h3">{space.name}</strong>
        <div className="row between" style={{ marginTop: 6 }}>
          <span><strong>{price.amount}</strong> <span className="tiny muted">{price.unit}</span></span>
          <button className="btn sm signal" onClick={() => navigate(`/space/${space.id}`)}>View</button>
        </div>
      </div>
      <button className="btn icon sm quiet map-preview-close" onClick={onClose} aria-label="Close preview"><Icon name="close" size={16} /></button>
    </motion.div>
  );
}

export default function Explore({ query }) {
  const st = useApp();
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState('split');
  const [text, setText] = useState(query.q ?? '');
  const [page, setPage] = useState(0);
  const listRef = useRef(null);
  const cat = query.cat ?? 'All';
  const mode = query.mode ?? 'any';
  const sort = query.sort ?? 'recommended';

  useEffect(() => {
    const id = setTimeout(() => setQuery({ q: text.trim() }), 200);
    return () => clearTimeout(id);
  }, [text]);

  const results = useMemo(() => {
    const words = (query.q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const list = st.spaces.filter((s) => s.status === 'live'
      && (cat === 'All' || s.type === cat)
      && (mode === 'any' || (mode === 'hour' ? s.per === 'hour' : s.per === 'month'))
      && words.every((w) => [s.name, s.type, s.area, s.desc].some((f) => f.toLowerCase().includes(w))));
    const by = {
      recommended: (a, b) => (b.per === 'hour') - (a.per === 'hour') || (b.rating ?? 0) * Math.log(b.reviews + 2) - (a.rating ?? 0) * Math.log(a.reviews + 2),
      near: (a, b) => distanceKm(a) - distanceKm(b),
      low: (a, b) => a.rate - b.rate,
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    }[sort] ?? (() => 0);
    return [...list].sort(by);
  }, [st.spaces, cat, mode, sort, query.q]);

  const counts = useMemo(() => {
    const c = { All: 0 };
    for (const s of st.spaces) if (s.status === 'live') { c.All += 1; c[s.type] = (c[s.type] ?? 0) + 1; }
    return c;
  }, [st.spaces]);
  const openNow = st.spaces.filter((s) => s.status === 'live' && s.hourly && freeNow(st, s) > 0);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const paged = results.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  useEffect(() => { setPage(0); setSelected(null); setHovered(null); }, [cat, mode, sort, query.q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (selected != null) listRef.current?.querySelector(`[data-space="${selected}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selected]);

  const pickOnMap = (id) => {
    setSelected(id);
    const idx = results.findIndex((s) => s.id === id);
    if (idx >= 0) setPage(Math.floor(idx / PAGE_SIZE));
  };
  const showPage = (n) => {
    setPage(n);
    setSelected(null);
    setHovered(null);
    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedSpace = results.find((s) => s.id === selected);
  const fitKey = results.map((s) => s.id).join(',');
  const rangeFrom = results.length ? safePage * PAGE_SIZE + 1 : 0;
  const rangeTo = Math.min(results.length, (safePage + 1) * PAGE_SIZE);

  return (
    <div className={cx('explore', `view-${view}`)}>
      <aside className="explore-list" ref={listRef}>
        <div className="explore-controls">
          <label className="searchbox">
            <Icon name="search" />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search by name, area or type" aria-label="Search spaces" />
            {text && <button className="btn icon sm quiet" onClick={() => setText('')} aria-label="Clear search"><Icon name="close" size={15} /></button>}
          </label>
          <div className="cat-strip" role="toolbar" aria-label="Categories">
            {['All', ...CATEGORY_NAMES].map((c) => (
              <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setQuery({ cat: c === 'All' ? '' : c })}>
                {c === 'All' ? 'All' : c}<span className="count">{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="row between wrap" style={{ gap: 10 }}>
            <Segmented size="sm" label="Booking type" value={mode} onChange={(v) => setQuery({ mode: v === 'any' ? '' : v })}
              options={[{ value: 'any', label: 'Any' }, { value: 'hour', label: 'Hourly' }, { value: 'month', label: 'Monthly' }]} />
            <label className="sort"><span className="sr">Sort</span>
              <select className="field" value={sort} onChange={(e) => setQuery({ sort: e.target.value === 'recommended' ? '' : e.target.value })}>
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
        </div>

        {openNow.length > 0 && mode === 'any' && cat === 'All' && !query.q && (
          <button className="open-now" onClick={() => setQuery({ mode: 'hour' })}>
            <span className="dot live" />
            <span className="grow"><strong>{openNow.length === 1 ? '1 space has' : `${openNow.length} spaces have`} room right now</strong> <span className="small">· hold one for half the hourly rate</span></span>
            <Icon name="chevron" size={16} />
          </button>
        )}

        <p className="results-count small muted" aria-live="polite">
          {results.length === 0 ? 'No spaces' : `${rangeFrom}–${rangeTo} of ${results.length}`} {results.length === 1 ? 'space' : 'spaces'}{cat !== 'All' ? ` in ${cat}` : ''}
        </p>
        <div className="results">
          {paged.map((s, i) => <SpaceCard key={s.id} space={s} index={i} active={s.id === hovered || s.id === selected} onHover={setHovered} />)}
          {results.length === 0 && (
            <Empty icon="search" title="No spaces match" body="Try another category or clear the search."
              action={<button className="btn ghost sm" onClick={() => { setText(''); setQuery({ cat: '', mode: '', q: '' }); }}>Clear filters</button>} />
          )}
        </div>
        {pageCount > 1 && (
          <nav className="pager" aria-label="Results pages">
            <button type="button" className="pager-step" disabled={safePage === 0} onClick={() => showPage(safePage - 1)} aria-label="Previous page"><Icon name="chevron" size={15} style={{ transform: 'rotate(180deg)' }} /></button>
            {Array.from({ length: pageCount }, (_, i) => (
              <button type="button" key={i} className={cx('pager-num', i === safePage && 'on')} onClick={() => showPage(i)} aria-current={i === safePage ? 'page' : undefined}>{i + 1}</button>
            ))}
            <button type="button" className="pager-step" disabled={safePage === pageCount - 1} onClick={() => showPage(safePage + 1)} aria-label="Next page"><Icon name="chevron" size={15} /></button>
          </nav>
        )}
      </aside>

      <section className="explore-map" aria-label="Map of results">
        <SpaceMap spaces={results} selectedId={selected} hoveredId={hovered} onSelect={pickOnMap} onHover={setHovered}
          pinLabel={pinLabel} center={HOME_POINT} zoom={13} fitKey={`${fitKey}|${view}`} home={HOME_POINT}>
          <AnimatePresence>{selectedSpace && <MapPreview key={selectedSpace.id} space={selectedSpace} onClose={() => setSelected(null)} />}</AnimatePresence>
        </SpaceMap>
      </section>

      <div className="view-switch" role="group" aria-label="Layout">
        <button type="button" className={cx(view === 'list' && 'on')} onClick={() => setView('list')} aria-pressed={view === 'list'} title="List only"><Icon name="list" size={15} /><span>List</span></button>
        <button type="button" className={cx(view === 'split' && 'on')} onClick={() => setView('split')} aria-pressed={view === 'split'} title="List and map"><Icon name="grid" size={15} /><span>Split</span></button>
        <button type="button" className={cx(view === 'map' && 'on')} onClick={() => setView('map')} aria-pressed={view === 'map'} title="Map only"><Icon name="map" size={15} /><span>Map</span></button>
      </div>
    </div>
  );
}
