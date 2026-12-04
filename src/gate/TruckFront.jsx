import { motion } from 'motion/react';
import { hash } from '../lib/format.js';
import { splitPlate } from '../ui/bits.jsx';

const PALETTES = [
  ['#c8402f', '#f2c200', '#0b6b47', '#2a4d8f'],
  ['#2a4d8f', '#f2c200', '#c8402f', '#e8e3d3'],
  ['#0b6b47', '#e8e3d3', '#c8402f', '#f2c200'],
  ['#7a2f6b', '#f2c200', '#2a8f7c', '#e8e3d3'],
];

/**
 * Front view of a truck at the gate. The cab carries a painted band in the spirit of
 * Bangladeshi truck decoration; the pattern and colours are seeded from the plate.
 */
export function TruckFront({ plate, unclear, kind = 'truck' }) {
  const seed = hash(plate || 'none');
  const pal = PALETTES[seed % PALETTES.length];
  const [top, bottom] = splitPlate(plate);
  const car = kind === 'car';
  return (
    <svg viewBox="0 0 400 300" className="truck-front" aria-hidden="true">
      <defs>
        <linearGradient id="tf-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b4a4f" /><stop offset=".55" stopColor="#1d2326" /><stop offset="1" stopColor="#2c3639" /></linearGradient>
        <linearGradient id="tf-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={car ? '#d9d6cc' : pal[3]} /><stop offset="1" stopColor={car ? '#a9a69c' : '#6f6b5d'} /></linearGradient>
      </defs>
      {car ? (
        <g>
          <path d="M70 150 Q90 80 140 70 H260 Q310 80 330 150 Z" fill="url(#tf-body)" />
          <path d="M100 145 Q115 95 150 88 H250 Q285 95 300 145 Z" fill="url(#tf-glass)" />
          <rect x="60" y="145" width="280" height="85" rx="20" fill="url(#tf-body)" />
        </g>
      ) : (
        <g>
          <rect x="70" y="20" width="260" height="210" rx="14" fill="url(#tf-body)" />
          {/* painted band */}
          <rect x="70" y="20" width="260" height="34" rx="14" fill={pal[0]} />
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${80 + i * 19} 50 l9.5 -24 l9.5 24z`} fill={i % 2 ? pal[1] : pal[2]} />
          ))}
          {Array.from({ length: 12 }, (_, i) => <circle key={'c' + i} cx={89 + i * 19} cy="46" r="3" fill={pal[3]} />)}
          <rect x="88" y="62" width="224" height="92" rx="8" fill="url(#tf-glass)" />
          <path d="M100 70 L160 146" stroke="#fff" strokeOpacity=".12" strokeWidth="14" />
          <path d="M200 62 V154" stroke="#111" strokeWidth="4" />
        </g>
      )}
      {/* grille + lights */}
      <rect x="120" y={car ? 170 : 165} width="160" height="34" rx="4" fill="#1c1d18" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M126 ${(car ? 175 : 170) + i * 4.5}h148`} stroke="#3a3c33" strokeWidth="2" />)}
      <circle cx="95" cy={car ? 180 : 182} r="15" fill="#f6f1d8" stroke="#1c1d18" strokeWidth="4" />
      <circle cx="305" cy={car ? 180 : 182} r="15" fill="#f6f1d8" stroke="#1c1d18" strokeWidth="4" />
      <rect x="60" y="214" width="280" height="26" rx="5" fill="#26271f" />
      <rect x="66" y="240" width="40" height="40" rx="6" fill="#111" />
      <rect x="294" y="240" width="40" height="40" rx="6" fill="#111" />
      {/* plate */}
      <g className={unclear ? 'tf-plate tf-plate-unclear' : 'tf-plate'}>
        <rect x="140" y="206" width="120" height="44" rx="4" fill="#fbfaf5" stroke="#111" strokeWidth="2.5" />
        <rect x="143.5" y="209.5" width="113" height="37" rx="2.5" fill="none" stroke="#111" strokeWidth="1" />
        <text x="200" y="224" textAnchor="middle" className="tf-plate-top">{top}</text>
        <text x="200" y="243" textAnchor="middle" className="tf-plate-bottom">{bottom}</text>
      </g>
      {unclear && <ellipse cx="225" cy="222" rx="50" ry="22" fill="#fff" opacity=".85" filter="blur(6px)" className="tf-glare" />}
    </svg>
  );
}

export function Barrier({ open }) {
  return (
    <svg viewBox="0 0 400 60" className="barrier" aria-hidden="true">
      <rect x="6" y="18" width="22" height="42" fill="#1c1d18" />
      <rect x="4" y="12" width="26" height="12" rx="2" fill="#f2c200" />
      <motion.g initial={false} animate={{ rotate: open ? -78 : 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }} style={{ originX: 0, originY: 0.5 }}>
        <rect x="17" y="13" width="376" height="10" rx="3" fill="#f4f2ea" stroke="#1c1d18" strokeWidth="1.5" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={36 + i * 40} y="13" width="20" height="10" fill="#d93025" />)}
        <circle cx="388" cy="18" r="4" fill={open ? '#5cf08f' : '#ff5a4e'} />
      </motion.g>
      <circle cx="17" cy="18" r="5" fill="#1c1d18" stroke="#f2c200" strokeWidth="2" />
    </svg>
  );
}
