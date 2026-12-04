import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORIES } from '../lib/data.js';
import { cx, normalizePlate, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { actions, spaceById, useApp } from '../lib/store.js';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';

const PAGES = [
  ['Explore the map', '/explore', 'map', 'Renter'],
  ['My bookings', '/trips', 'ticket', 'Renter'],
  ['Saved spaces', '/saved', 'heart', 'Renter'],
  ['Profile and vehicles', '/me', 'user', 'Renter'],
  ['Host overview', '/host', 'chart', 'Host'],
  ['List a new space', '/host/new', 'plus', 'Host'],
  ['My listings', '/host/listings', 'grid', 'Host'],
  ['Incoming reservations', '/host/reservations', 'calendar', 'Host'],
  ['Camera vacancy alerts', '/host/cameras', 'camera', 'Host'],
  ['Open the gate console', '/gate', 'barrier', 'Gate'],
  ['Play the factory walkthrough', '/tour', 'play', 'Walkthrough'],
  ['Start screen', '/', 'door', 'Spotto'],
];

export function CommandPalette({ open, onClose }) {
  const st = useApp();
  const [q, setQ] = useState('');
  const [index, setIndex] = useState(0);
  const input = useRef(null);
  const list = useRef(null);

  useEffect(() => {
    if (open) { setQ(''); setIndex(0); setTimeout(() => input.current?.focus(), 30); }
  }, [open]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const plateNeedle = normalizePlate(q);
    const hit = (...fields) => !needle || fields.some((f) => String(f).toLowerCase().includes(needle));
    const groups = [];
    const spaces = st.spaces.filter((s) => s.status === 'live' && hit(s.name, s.type, s.area)).slice(0, needle ? 6 : 4)
      .map((s) => ({ key: 's' + s.id, icon: 'pin', title: s.name, meta: `${s.type} · ${s.area}`, right: `${taka(s.rate)}/${s.per === 'hour' ? 'h' : 'mo'}`, run: () => navigate(`/space/${s.id}`) }));
    if (spaces.length) groups.push(['Spaces', spaces]);
    const cats = needle ? Object.keys(CATEGORIES).filter((c) => hit(c)).map((c) => ({ key: 'c' + c, icon: 'filter', title: `All ${c.toLowerCase()} listings`, meta: CATEGORIES[c].blurb, run: () => navigate(`/explore?cat=${encodeURIComponent(c)}`) })) : [];
    if (cats.length) groups.push(['Categories', cats]);
    const bookings = st.bookings.filter((b) => needle && (hit(b.ref, b.renter) || (plateNeedle.length > 2 && normalizePlate(b.plate).includes(plateNeedle)))).slice(0, 5)
      .map((b) => {
        const sp = spaceById(st, b.spaceId);
        const mine = b.renter === 'you';
        return { key: 'b' + b.ref, icon: 'ticket', title: `${b.ref} · ${sp.name}`, meta: `${mine ? 'Your booking' : b.renter} · ${b.status}`, run: () => navigate(mine ? `/trips/${b.ref}` : '/host/reservations') };
      });
    if (bookings.length) groups.push(['Bookings', bookings]);
    const pages = PAGES.filter(([t, , , ws]) => hit(t, ws)).map(([t, href, icon, ws]) => ({ key: 'p' + href, icon, title: t, meta: ws, run: () => navigate(href) }));
    if (pages.length) groups.push(['Go to', pages]);
    const acts = [
      ['Reset demo data', 'refresh', () => { actions.reset(); toast('Demo data restored', { icon: 'refresh' }); }],
      ['Open the gate console in a new tab', 'arrowUpRight', () => window.open('#/gate', '_blank')],
    ].filter(([t]) => hit(t)).map(([t, icon, run]) => ({ key: 'a' + t, icon, title: t, meta: 'Action', run }));
    if (acts.length) groups.push(['Actions', acts]);
    return groups;
  }, [q, st]);

  const flat = results.flatMap(([, items]) => items);
  const safeIndex = Math.min(index, Math.max(0, flat.length - 1));

  useEffect(() => {
    list.current?.querySelector(`[data-i="${safeIndex}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [safeIndex]);

  const run = (item) => { onClose(); setTimeout(item.run, 10); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(flat.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter' && flat[safeIndex]) { e.preventDefault(); run(flat[safeIndex]); }
    else if (e.key === 'Escape') onClose();
  };

  let i = -1;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="scrim scrim-top" onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <motion.div className="cmdk" role="dialog" aria-modal="true" aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}>
            <div className="cmdk-input">
              <Icon name="search" />
              <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setIndex(0); }} onKeyDown={onKey}
                placeholder="Search spaces, bookings, plates, pages…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmdk-list"
                aria-activedescendant={flat[safeIndex] ? `cmdk-${flat[safeIndex].key}` : undefined} />
              <span className="kbd">Esc</span>
            </div>
            <div className="cmdk-list" id="cmdk-list" role="listbox" ref={list}>
              {flat.length === 0 && <p className="cmdk-empty muted">No matches for “{q}”. Try a plate like ১১-২৩৪৫ or a category.</p>}
              {results.map(([group, items]) => (
                <div key={group} role="group" aria-label={group}>
                  <p className="label cmdk-group">{group}</p>
                  {items.map((item) => {
                    i += 1;
                    const n = i;
                    return (
                      <button key={item.key} id={`cmdk-${item.key}`} data-i={n} role="option" aria-selected={n === safeIndex}
                        className={cx('cmdk-item', n === safeIndex && 'on')} onMouseMove={() => setIndex(n)} onClick={() => run(item)}>
                        <span className="cmdk-icon"><Icon name={item.icon} size={16} /></span>
                        <span className="grow truncate"><strong>{item.title}</strong> <span className="muted">{item.meta}</span></span>
                        {item.right && <span className="mono small">{item.right}</span>}
                        {n === safeIndex && <Icon name="arrow" size={15} />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="cmdk-foot"><span><span className="kbd">↑</span><span className="kbd">↓</span> move</span><span><span className="kbd">↵</span> open</span><span className="grow" /><span className="tiny muted">Searches Bangla plates too</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
