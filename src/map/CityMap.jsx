import { animate } from 'motion/react';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx, seeded } from '../lib/format.js';
import { Icon } from '../ui/Icon.jsx';
import { MAP_H, MAP_W, labels, rail, roads, routes, runway, sectors, water, zones } from './geometry.js';

const MIN_W = 320;
const MAX_W = 1700;

/* ---------- static cartography (rendered once) ---------- */

const Sheds = () => {
  const r = seeded(42);
  return Array.from({ length: 22 }, (_, i) => {
    const x = 900 + (i % 11) * 40 + r() * 8;
    const y = 128 + Math.floor(i / 11) * 40 + r() * 6;
    const w = 26 + r() * 10;
    const teeth = Math.round(w / 6);
    let roof = `M${x} ${y + 6}`;
    for (let t = 0; t < teeth; t++) roof += ` l ${w / teeth / 2} -5 l ${w / teeth / 2} 5`;
    return <g key={i}><rect x={x} y={y + 6} width={w} height={20} className="m-shed" /><path d={roof} className="m-shed-roof" /></g>;
  });
};

const StreetGrid = () => {
  const lines = [];
  for (let y = 312; y < 920; y += 22) lines.push(`M470 ${y} L1016 ${y - 8}`);
  for (let x = 494; x < 1016; x += 24) lines.push(`M${x} 288 L${x + 8} 924`);
  return <path d={lines.join('')} className="m-street" clipPath="url(#clip-uttara)" />;
};

const Dots = () => {
  const r = seeded(7);
  let d = '';
  for (let i = 0; i < 260; i++) {
    const x = 310 + r() * 160;
    const y = 380 + r() * 260;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}h2.4v2.4h-2.4z`;
  }
  return <path d={d} className="m-dots" clipPath="url(#clip-diabari)" />;
};

const MapBase = memo(function MapBase() {
  const rx = runway;
  const angle = (Math.atan2(rx.y2 - rx.y1, rx.x2 - rx.x1) * 180) / Math.PI;
  const len = Math.hypot(rx.x2 - rx.x1, rx.y2 - rx.y1);
  return (
    <>
      <defs>
        <clipPath id="clip-uttara"><path d={zones.uttara} /></clipPath>
        <clipPath id="clip-diabari"><path d={zones.diabari} /></clipPath>
        <pattern id="m-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0v7" className="m-hatch-line" />
        </pattern>
        <pattern id="m-grid" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M100 0H0v100" className="m-gridline" />
        </pattern>
      </defs>
      <rect x={-400} y={-400} width={MAP_W + 800} height={MAP_H + 800} className="m-paper" />
      <rect x={-400} y={-400} width={MAP_W + 800} height={MAP_H + 800} fill="url(#m-grid)" />

      {Object.entries(zones).map(([k, d]) => <path key={k} d={d} className={`m-zone m-zone-${k}`} />)}
      <path d={zones.airport} fill="url(#m-hatch)" className="m-airport-hatch" />
      <StreetGrid />
      <Dots />
      <Sheds />

      {/* water lining: concentric strokes like an engraved map */}
      {[water.turag, water.khal].map((d, i) => (
        <g key={i} className="m-river">
          <path d={d} strokeWidth={i ? 30 : 46} className="m-water-edge" />
          <path d={d} strokeWidth={i ? 26 : 42} className="m-water" />
          <path d={d} strokeWidth={i ? 12 : 24} className="m-water-line" />
          <path d={d} strokeWidth={i ? 10 : 22} className="m-water" />
        </g>
      ))}
      <path d={water.lake} className="m-lake" />
      <path d={water.lake2} className="m-lake" />

      <g transform={`translate(${rx.x1} ${rx.y1}) rotate(${angle})`}>
        <rect x={-40} y={-26} width={len + 80} height={52} className="m-apron" />
        <rect x={0} y={-11} width={len} height={22} className="m-runway" />
        <path d={`M14 0H${len - 14}`} className="m-runway-mark" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${6 + i * 5} -8v16M${len - 6 - i * 5} -8v16`} className="m-runway-thr" />)}
      </g>

      {Object.entries(roads).map(([k, d]) => (
        <g key={k} className={k === 'highway' || k === 'ashulia' ? 'm-road m-road-major' : 'm-road'}>
          <path d={d} className="m-road-case" />
          <path d={d} className="m-road-fill" />
        </g>
      ))}
      <path d={rail} className="m-rail" />
      <path d={rail} className="m-rail-ties" />

      {sectors.map(([n, x, y]) => (
        <text key={n} x={x} y={y} className="m-sector" textAnchor="middle">{n}</text>
      ))}
      {labels.map((l) => (
        <text key={l.text} x={l.x} y={l.y} className={`m-label m-label-${l.kind}`} style={{ fontSize: l.size }} textAnchor="middle"
          transform={l.rotate ? `rotate(${l.rotate} ${l.x} ${l.y})` : undefined}>{l.text}</text>
      ))}
      <g transform="translate(1520 900)" className="m-compass">
        <circle r="34" />
        <path d="M0 -26 L7 6 L0 0 L-7 6Z" className="m-compass-n" />
        <text y="-40" textAnchor="middle">N</text>
      </g>
      <g transform="translate(1310 960)" className="m-scale">
        <path d="M0 0h160M0 -5v10M80 -4v8M160 -5v10" />
        <text x="0" y="-10">0</text><text x="80" y="-10" textAnchor="middle">1</text><text x="160" y="-10" textAnchor="end">2 KM</text>
      </g>
    </>
  );
});

/* ---------- live traffic ---------- */

const Traffic = memo(function Traffic({ density = 1, paused }) {
  const pathRefs = useRef([]);
  const truckRefs = useRef([]);
  const trucks = useRef(
    routes.flatMap((route, ri) => Array.from({ length: Math.max(1, Math.round(2 * density)) }, (_, k) => ({
      route: ri, offset: (k / Math.max(1, Math.round(2 * density))) + ri * 0.13, spotto: (ri + k) % 3 === 0,
    }))),
  ).current;

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lengths = pathRefs.current.map((p) => p?.getTotalLength() ?? 0);
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) / 1000;
      trucks.forEach((truck, i) => {
        const node = truckRefs.current[i];
        const path = pathRefs.current[truck.route];
        if (!node || !path) return;
        const L = lengths[truck.route];
        const f = ((t / routes[truck.route].dur + truck.offset) % 1 + 1) % 1;
        const p = path.getPointAtLength(f * L);
        const q = path.getPointAtLength(Math.min(L, f * L + 2));
        const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
        const fade = Math.min(1, f * 14, (1 - f) * 14);
        node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)})`);
        node.style.opacity = fade;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, trucks]);

  return (
    <g className="m-traffic">
      {routes.map((r, i) => <path key={i} ref={(el) => { pathRefs.current[i] = el; }} d={r.d} fill="none" stroke="none" />)}
      {trucks.map((t, i) => (
        <g key={i} ref={(el) => { truckRefs.current[i] = el; }} className={t.spotto ? 'm-truck m-truck-spotto' : 'm-truck'} style={{ opacity: 0 }}>
          <rect x="-9" y="-4" width="13" height="8" rx="1" />
          <rect x="4.5" y="-3.6" width="5" height="7.2" rx="1.4" className="m-truck-cab" />
        </g>
      ))}
    </g>
  );
});

/* ---------- interactive map ---------- */

export function CityMap({
  spaces = [], selectedId, hoveredId, onSelect, onHover, pinLabel, mode = 'interactive',
  center = [800, 520], width = 1250, trafficDensity = 1, className, children, livePins = [], home, onPick, picked,
}) {
  const wrap = useRef(null);
  const [size, setSize] = useState({ w: 1, h: 1 });
  const [view, setView] = useState({ cx: center[0], cy: center[1], w: width });
  const viewRef = useRef(view);
  viewRef.current = view;
  const drag = useRef(null);
  const interactive = mode === 'interactive';

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width || 1, h: entry.contentRect.height || 1 }));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  const vh = view.w * (size.h / size.w);
  const vb = { x: view.cx - view.w / 2, y: view.cy - vh / 2, w: view.w, h: vh };
  const toScreen = (x, y) => [((x - vb.x) / vb.w) * size.w, ((y - vb.y) / vb.h) * size.h];

  const clampView = useCallback((v) => ({
    w: Math.min(MAX_W, Math.max(MIN_W, v.w)),
    cx: Math.min(MAP_W + 100, Math.max(-100, v.cx)),
    cy: Math.min(MAP_H + 60, Math.max(-60, v.cy)),
  }), []);

  const flyTo = useCallback((cx, cy, w) => {
    const from = viewRef.current;
    const to = clampView({ cx, cy, w: w ?? from.w });
    animate(0, 1, {
      duration: 0.9, ease: [0.22, 1, 0.36, 1],
      onUpdate: (k) => setView({ cx: from.cx + (to.cx - from.cx) * k, cy: from.cy + (to.cy - from.cy) * k, w: from.w + (to.w - from.w) * k }),
    });
  }, [clampView]);

  // Bring the selected space into view if it sits near the edge.
  useEffect(() => {
    if (!interactive || selectedId == null) return;
    const sp = spaces.find((s) => s.id === selectedId);
    if (!sp) return;
    const v = viewRef.current;
    const h = v.w * (size.h / size.w);
    const dx = Math.abs(sp.at[0] - v.cx) / v.w;
    const dy = Math.abs(sp.at[1] - v.cy) / h;
    if (dx > 0.32 || dy > 0.32) flyTo(sp.at[0], sp.at[1]);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (mode !== 'interactive') setView((v) => ({ ...v, cx: center[0], cy: center[1], w: width }));
  }, [center[0], center[1], width, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const node = wrap.current;
    if (!interactive) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = node.getBoundingClientRect();
      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      setView((v) => {
        const h = v.w * (rect.height / rect.width);
        const px = v.cx - v.w / 2 + fx * v.w;
        const py = v.cy - h / 2 + fy * h;
        const w = Math.min(MAX_W, Math.max(MIN_W, v.w * Math.exp(e.deltaY * 0.0016)));
        const nh = w * (rect.height / rect.width);
        return clampView({ w, cx: px - fx * w + w / 2, cy: py - fy * nh + nh / 2 });
      });
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [interactive, clampView]);

  const onPointerDown = (e) => {
    if (!interactive || e.button !== 0 || e.target.closest('.pin, .map-controls')) return;
    drag.current = { x: e.clientX, y: e.clientY, v: viewRef.current, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    const scale = d.v.w / size.w;
    setView(clampView({ w: d.v.w, cx: d.v.cx - dx * scale, cy: d.v.cy - dy * scale }));
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) {
      if (onPick) {
        const rect = wrap.current.getBoundingClientRect();
        onPick([Math.round(vb.x + ((d.x - rect.left) / rect.width) * vb.w), Math.round(vb.y + ((d.y - rect.top) / rect.height) * vb.h)]);
      } else onSelect?.(null);
    }
  };

  const zoom = (factor) => flyTo(view.cx, view.cy, view.w * factor);

  return (
    <div ref={wrap} className={cx('citymap', `citymap-${mode}`, drag.current && 'dragging', className)}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <svg className="citymap-svg" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <MapBase />
        <Traffic density={trafficDensity} />
        {home && (
          <g transform={`translate(${home[0]} ${home[1]})`} className="m-home">
            <circle r="16" className="m-home-halo" />
            <circle r="6" className="m-home-dot" />
            <text y="30" textAnchor="middle" className="m-home-label">YOU</text>
          </g>
        )}
        {picked && (
          <g transform={`translate(${picked[0]} ${picked[1]})`} className="m-picked">
            <circle r="26" className="m-picked-ring" />
            <path d="M-14 0h28M0 -14v28" />
          </g>
        )}
        {livePins.map((p) => (
          <g key={p.id} transform={`translate(${p.at[0]} ${p.at[1]})`} className="m-live">
            <circle r="10" className="m-live-ring" />
            <circle r="10" className="m-live-ring m-live-ring-2" />
          </g>
        ))}
      </svg>

      <div className="pins">
        {spaces.map((sp) => {
          const [x, y] = toScreen(sp.at[0], sp.at[1]);
          if (x < -80 || y < -40 || x > size.w + 80 || y > size.h + 60) return null;
          const active = sp.id === selectedId;
          const hover = sp.id === hoveredId;
          return (
            <button key={sp.id} type="button" className={cx('pin', active && 'pin-active', hover && 'pin-hover', sp.per === 'hour' && 'pin-hourly', sp.host === 'you' && 'pin-mine')}
              style={{ transform: `translate(${x}px, ${y}px)`, zIndex: active ? 30 : hover ? 20 : 1 }}
              onClick={(e) => { e.stopPropagation(); onSelect?.(sp.id); }}
              onMouseEnter={() => onHover?.(sp.id)} onMouseLeave={() => onHover?.(null)}
              aria-label={`${sp.name}, ${pinLabel ? pinLabel(sp) : ''}`} aria-pressed={active} tabIndex={interactive ? 0 : -1}>
              <span className="pin-label">{pinLabel ? pinLabel(sp) : sp.name}</span>
              <span className="pin-stem" />
            </button>
          );
        })}
      </div>

      {interactive && (
        <div className="map-controls">
          <button type="button" className="btn icon sm" onClick={() => zoom(0.7)} aria-label="Zoom in"><Icon name="plus" /></button>
          <button type="button" className="btn icon sm" onClick={() => zoom(1.4)} aria-label="Zoom out"><Icon name="minus" /></button>
          <button type="button" className="btn icon sm" onClick={() => flyTo(center[0], center[1], width)} aria-label="Reset view"><Icon name="target" /></button>
        </div>
      )}
      {children}
    </div>
  );
}
