import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { cx } from '../lib/format.js';

/**
 * A stylised CCTV view of one bay. `phase`: 'occupied' | 'leaving' | 'vacant'.
 * Everything is drawn: there is no real camera or model behind it.
 */
export function CctvFeed({ camera, phase, linked, label }) {
  const [ts, setTs] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTs(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const vehicle = camera.kind === 'garage' ? 'car' : camera.kind === 'hub' ? 'van' : 'truck';
  const stamp = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, '0')}-${String(ts.getDate()).padStart(2, '0')} ${ts.toTimeString().slice(0, 8)}`;
  const target = camera.watches.toUpperCase();

  return (
    <div className={cx('cctv', `cctv-${phase}`, !linked && 'cctv-off')}>
      <svg viewBox="0 0 640 360" className="cctv-scene" aria-hidden="true">
        <defs>
          <linearGradient id="cctv-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3d33" /><stop offset="1" stopColor="#23261f" /></linearGradient>
          <linearGradient id="cctv-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b4f44" /><stop offset="1" stopColor="#3b3e35" /></linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#cctv-floor)" />
        <path d="M0 0H640V120H0z" fill="url(#cctv-wall)" />
        <path d="M0 120H640" stroke="#6b6f60" strokeWidth="2" />
        {/* three doors on the back wall */}
        {[0, 1, 2].map((i) => {
          const x = 90 + i * 170;
          const isTarget = i === 1;
          return (
            <g key={i}>
              <rect x={x} y="30" width="120" height="90" fill={isTarget && phase === 'vacant' ? '#5d604f' : '#2c2e27'} />
              {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${x} ${38 + k * 9}h120`} stroke="#55594b" strokeWidth="1" opacity={isTarget && phase === 'vacant' ? 0.9 : 0.4} />)}
              <rect x={x - 6} y="120" width="132" height="8" fill="#d9b200" opacity=".7" />
              <text x={x + 60} y="22" textAnchor="middle" className="cctv-wall-label">{camera.kind === 'garage' ? `P${i + 1}` : `BAY ${i + 1}`}</text>
            </g>
          );
        })}
        {/* lane markings converging towards the wall */}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${75 + i * 170} 128 L${-80 + i * 265} 360`} stroke="#d9b200" strokeWidth="3" opacity=".55" strokeDasharray="18 12" />)}
        <path d="M0 300 L640 300" stroke="#8a8d7c" strokeWidth="1" opacity=".25" />
        {/* parked vehicles in bays 1 and 3 never move */}
        <Vehicle kind={vehicle} x={150} scale={0.92} />
        <Vehicle kind={vehicle} x={490} scale={0.92} tone="#6e7262" />
        {/* the vehicle in the watched bay */}
        <motion.g initial={false}
          animate={phase === 'occupied' ? { y: 0, scale: 1, opacity: 1 } : phase === 'leaving' ? { y: 320, scale: 1.55, opacity: 1 } : { y: 340, scale: 1.6, opacity: 0 }}
          transition={phase === 'occupied' ? { duration: 1.6, ease: [0.4, 0, 0.2, 1] } : { duration: 2.6, ease: [0.55, 0, 0.75, 0.3] }}
          style={{ transformOrigin: '320px 200px', transformBox: 'view-box' }}>
          <Vehicle kind={vehicle} x={320} scale={1} tone="#c9cbbf" />
        </motion.g>
      </svg>

      {/* detection overlay */}
      <div className="cctv-overlay">
        <AnimatePresence>
          {linked && phase === 'occupied' && (
            <motion.div key="occ" className="det det-occ" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span>{vehicle.toUpperCase()} · 0.97</span>
            </motion.div>
          )}
          {linked && phase === 'leaving' && (
            <motion.div key="move" className="det det-move" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              <span>MOTION · TRACKING</span>
            </motion.div>
          )}
          {linked && phase === 'vacant' && (
            <motion.div key="vac" className="det det-vac" initial={{ opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
              <span>{target} · VACANT · 0.94</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="cctv-hud">
        <span className="cctv-rec"><i />{linked ? 'REC' : 'NO LINK'}</span>
        <span>{camera.name.toUpperCase()}</span>
        <span className="grow" />
        <span>{stamp}</span>
      </div>
      <div className="cctv-hud cctv-hud-bottom">
        <span>{label}</span><span className="grow" /><span>SIMULATED FEED</span>
      </div>
      {!linked && <div className="cctv-nolink"><strong>Camera not linked</strong><span>Link it to a bookable space to start watching for idle time.</span></div>}
    </div>
  );
}

function Vehicle({ kind, x, scale = 1, tone = '#9fa294' }) {
  const t = `translate(${x} 200) scale(${scale})`;
  if (kind === 'car') {
    return (
      <g transform={t}>
        <rect x="-48" y="-20" width="96" height="120" rx="20" fill={tone} />
        <rect x="-38" y="0" width="76" height="34" rx="8" fill="#2a2c25" />
        <rect x="-38" y="58" width="76" height="22" rx="6" fill="#2a2c25" />
        <rect x="-44" y="92" width="18" height="6" fill="#ff5a4e" /><rect x="26" y="92" width="18" height="6" fill="#ff5a4e" />
      </g>
    );
  }
  const w = kind === 'van' ? 100 : 124;
  return (
    <g transform={t}>
      <rect x={-w / 2} y="-70" width={w} height="170" rx="4" fill={tone} />
      <path d={`M${-w / 2 + 8} -60 V92 M${w / 2 - 8} -60 V92 M0 -60 V92`} stroke="#00000033" strokeWidth="2" />
      <rect x={-w / 2} y="88" width={w} height="14" fill="#2a2c25" />
      <rect x={-w / 2 + 4} y="92" width="16" height="6" fill="#ff5a4e" /><rect x={w / 2 - 20} y="92" width="16" height="6" fill="#ff5a4e" />
      <rect x="-22" y="70" width="44" height="14" fill="#f4f2ea" stroke="#111" strokeWidth="1.5" />
    </g>
  );
}
