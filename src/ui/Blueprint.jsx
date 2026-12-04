import { memo, useId } from 'react';
import { seeded } from '../lib/format.js';

// Plan-view drawings generated per listing: every space gets its own technical sheet
// instead of a stock photo. Seeded by id so a listing always draws the same way.

const W = 400;
const H = 260;
const INK = 'var(--bp-ink, #15140f)';
const SIG = 'var(--bp-signal, #ffd21a)';
// Pattern ids must be unique per SVG; set synchronously before each drawing renders.
let HATCH = 'url(#bp-hatch)';

function Dim({ x1, x2, y, label }) {
  return (
    <g className="bp-dim">
      <path d={`M${x1} ${y}H${x2}M${x1} ${y - 4}v8M${x2} ${y - 4}v8`} />
      <rect x={(x1 + x2) / 2 - label.length * 3.2 - 5} y={y - 6} width={label.length * 6.4 + 10} height={12} className="bp-dim-bg" />
      <text x={(x1 + x2) / 2} y={y + 3.2} textAnchor="middle">{label}</text>
    </g>
  );
}

function North({ x, y }) {
  return (
    <g className="bp-north" transform={`translate(${x} ${y})`}>
      <circle r="11" />
      <path d="M0 -8 4 5 0 2 -4 5z" fill={INK} stroke="none" />
      <text y="-14" textAnchor="middle">N</text>
    </g>
  );
}

function Car({ x, y, r = 0, hi }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} className={hi ? 'bp-hi' : undefined}>
      <rect x="-9" y="-17" width="18" height="34" rx="5" fill={hi ? SIG : 'var(--bp-fill)'} />
      <path d="M-7 -8h14M-7 7h14" />
    </g>
  );
}

function Truck({ x, y, r = 0, len = 70, hi }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} className={hi ? 'bp-hi' : undefined}>
      <rect x={-12} y={-len / 2} width="24" height={len - 16} rx="1.5" fill={hi ? SIG : 'var(--bp-fill)'} />
      <rect x={-11} y={len / 2 - 14} width="22" height="14" rx="3" fill="var(--bp-fill)" />
      <path d={`M-12 ${-len / 2 + 8}h24M-12 ${-len / 2 + 16}h24`} opacity=".5" />
    </g>
  );
}

const drawings = {
  Warehouse(r) {
    const racks = 4 + Math.floor(r() * 3);
    const doors = 2 + Math.floor(r() * 2);
    const hi = Math.floor(r() * racks);
    return (
      <>
        <rect x="40" y="40" width="300" height="170" className="bp-wall" />
        {Array.from({ length: 6 }, (_, i) => Array.from({ length: 3 }, (_, j) => (
          <rect key={`${i}${j}`} x={40 + i * 60 - 2.5} y={40 + j * 85 - 2.5} width="5" height="5" fill={INK} />
        )))}
        {Array.from({ length: racks }, (_, i) => {
          const x = 62 + i * (256 / racks);
          return (
            <g key={i} className={i === hi ? 'bp-hi' : undefined}>
              <rect x={x} y="58" width={256 / racks - 22} height="112" fill={i === hi ? SIG : HATCH} />
              <rect x={x} y="58" width={256 / racks - 22} height="112" fill="none" />
            </g>
          );
        })}
        {Array.from({ length: doors }, (_, i) => (
          <g key={i}>
            <rect x={70 + i * 70} y="205" width="40" height="10" fill="var(--bp-bg)" stroke="none" />
            <path d={`M${70 + i * 70} 210h40`} strokeDasharray="3 3" />
            <path d={`M${80 + i * 70} 222l10 -8 10 8`} className="bp-thin" />
          </g>
        ))}
        <Dim x1={40} x2={340} y={24} label={`${100 + Math.floor(r() * 80)} FT`} />
        <text x="350" y="130" className="bp-note" transform="rotate(90 350 130)">CLEAR SPAN</text>
        <North x={370} y={226} />
      </>
    );
  },
  Parking(r) {
    const hi = Math.floor(r() * 9);
    const filled = new Set(Array.from({ length: 6 }, () => Math.floor(r() * 18)));
    return (
      <>
        <rect x="24" y="30" width="352" height="196" className="bp-wall" />
        <path d="M24 128h352" strokeDasharray="10 8" className="bp-thin" />
        {Array.from({ length: 10 }, (_, i) => <path key={'t' + i} d={`M${40 + i * 36} 30v60`} className="bp-thin" />)}
        {Array.from({ length: 10 }, (_, i) => <path key={'b' + i} d={`M${40 + i * 36} 166v60`} className="bp-thin" />)}
        {Array.from({ length: 9 }, (_, i) => (filled.has(i) || i === hi) && <Car key={'ct' + i} x={58 + i * 36} y={62} hi={i === hi} />)}
        {Array.from({ length: 9 }, (_, i) => filled.has(i + 9) && <Car key={'cb' + i} x={58 + i * 36} y={194} />)}
        <path d="M60 128h60m-10-7 10 7-10 7" className="bp-flow" />
        <path d="M340 128h-60m10-7-10 7 10 7" className="bp-flow" />
        <text x="200" y="124" textAnchor="middle" className="bp-note">DRIVE AISLE · ONE WAY</text>
        <Dim x1={24} x2={376} y={16} label="2.1 M CLEAR" />
        <North x={384} y={244} />
      </>
    );
  },
  'Loading Bay'(r) {
    const bays = 3;
    const hi = 1 + Math.floor(r() * 2);
    return (
      <>
        <rect x="30" y="20" width="340" height="56" className="bp-wall" fill={HATCH} />
        <text x="200" y="52" textAnchor="middle" className="bp-note bp-on-hatch">FACTORY FLOOR</text>
        {Array.from({ length: bays }, (_, i) => {
          const x = 90 + i * 110;
          return (
            <g key={i}>
              <rect x={x - 22} y="72" width="44" height="10" fill={i === hi ? SIG : 'var(--bp-bg)'} />
              <text x={x} y="98" textAnchor="middle" className="bp-note">BAY {i + 1}</text>
              {i !== hi && i !== 0 && <Truck x={x} y={160} len={96} />}
              {i === 0 && <text x={x} y="150" textAnchor="middle" className="bp-note">HELD</text>}
              {i === hi && <path d={`M${x - 18} 112h36v96h-36z`} strokeDasharray="4 4" className="bp-hi-line" />}
              <path d={`M${x - 26} 104v120M${x + 26} 104v120`} className="bp-thin" />
            </g>
          );
        })}
        <path d="M30 236h340" strokeDasharray="12 6" className="bp-thin" />
        <text x="44" y="250" className="bp-note">APRON → GATE 1</text>
        <North x={380} y={244} />
      </>
    );
  },
  'Truck Yard'(r) {
    return (
      <>
        <rect x="24" y="24" width="352" height="210" strokeDasharray="6 5" className="bp-wall" />
        <rect x="170" y="228" width="60" height="12" fill="var(--bp-bg)" stroke="none" />
        <path d="M170 234h60" strokeWidth="3" />
        <text x="200" y="252" textAnchor="middle" className="bp-note">GUARDED GATE</text>
        {Array.from({ length: 7 }, (_, i) => <Truck key={i} x={62 + i * 46} y={88} r={20} len={84} hi={i === Math.floor(r() * 7)} />)}
        {Array.from({ length: 5 }, (_, i) => <Truck key={'b' + i} x={90 + i * 56} y={180} r={-20} len={70} />)}
        <Dim x1={24} x2={376} y={12} label="38,000 SQ FT" />
      </>
    );
  },
  'Cold Storage'(r) {
    const temps = ['2°C', '4°C', '−18°C'];
    return (
      <>
        <rect x="30" y="30" width="340" height="180" className="bp-wall" />
        {[0, 1, 2].map((i) => (
          <g key={i} className={i === 1 ? 'bp-hi' : undefined}>
            <rect x={30 + i * 113.3} y="30" width="113.3" height="130" fill={i === 1 ? SIG : 'none'} />
            <g transform={`translate(${86 + i * 113.3} 84)`} className="bp-thin">
              {[0, 60, 120].map((a) => <path key={a} d="M0 -16v32M-5 -12l5 4 5 -4M-5 12l5 -4 5 4" transform={`rotate(${a})`} />)}
            </g>
            <text x={86 + i * 113.3} y="134" textAnchor="middle" className="bp-temp">{temps[i]}</text>
          </g>
        ))}
        <path d="M30 160h340" />
        <text x="200" y="190" textAnchor="middle" className="bp-note">ANTE-ROOM · INSULATED DOORS</text>
        <Dim x1={30} x2={370} y={16} label={`${1200 + Math.floor(r() * 9) * 100} SQ FT`} />
        <North x={384} y={236} />
      </>
    );
  },
  'Open Storage'(r) {
    const hi = Math.floor(r() * 24);
    return (
      <>
        <rect x="24" y="24" width="352" height="212" strokeDasharray="2 4" className="bp-wall" />
        {Array.from({ length: 24 }, (_, i) => {
          const x = 52 + (i % 8) * 40;
          const y = 50 + Math.floor(i / 8) * 54;
          return r() > 0.25 || i === hi ? (
            <g key={i} className={i === hi ? 'bp-hi' : undefined}>
              <rect x={x} y={y} width="30" height="30" fill={i === hi ? SIG : 'var(--bp-fill)'} />
              <path d={`M${x} ${y + 10}h30M${x} ${y + 20}h30`} className="bp-thin" />
            </g>
          ) : <rect key={i} x={x} y={y} width="30" height="30" strokeDasharray="2 3" className="bp-thin" fill="none" />;
        })}
        <path d="M24 214h352" strokeDasharray="10 6" className="bp-thin" />
        <text x="36" y="228" className="bp-note">FLATBED TURNING CIRCLE · 14 M</text>
      </>
    );
  },
  'Container Storage'(r) {
    const hi = Math.floor(r() * 10);
    return (
      <>
        <rect x="20" y="20" width="360" height="220" strokeDasharray="6 5" className="bp-wall" />
        {Array.from({ length: 10 }, (_, i) => {
          const x = 44 + (i % 5) * 66;
          const y = i < 5 ? 48 : 150;
          return (
            <g key={i} className={i === hi ? 'bp-hi' : undefined}>
              <rect x={x} y={y} width="54" height="62" fill={i === hi ? SIG : 'var(--bp-fill)'} />
              {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${x + 4} ${y + 6 + k * 10}h46`} className="bp-thin" />)}
              <text x={x + 27} y={y + 76} textAnchor="middle" className="bp-note">C-{String(i + 1).padStart(2, '0')}</text>
            </g>
          );
        })}
      </>
    );
  },
  'Fulfilment Hub'(r) {
    return (
      <>
        <rect x="24" y="24" width="352" height="212" className="bp-wall" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x={48 + i * 48} y="52" width="34" height="70" fill="var(--bp-fill)" />
            <circle cx={65 + i * 48} cy="134" r="5" className="bp-thin" />
          </g>
        ))}
        <path d="M40 160h290" strokeWidth="9" className="bp-conveyor" />
        <path d="M40 160h290" strokeDasharray="4 10" stroke="var(--bp-bg)" strokeWidth="9" className="bp-belt" />
        <rect x="292" y="180" width="70" height="44" fill={SIG} className="bp-hi" />
        <text x="327" y="206" textAnchor="middle" className="bp-note">DISPATCH</text>
        <text x="48" y="44" className="bp-note">PACKING BENCHES ×{6 + Math.floor(r() * 6)}</text>
        <North x={60} y={206} />
      </>
    );
  },
  'Shop Space'() {
    return (
      <>
        <path d="M60 40h280v40H60z" fill="var(--bp-fill)" />
        <text x="200" y="66" textAnchor="middle" className="bp-sign">YOUR NAME HERE</text>
        <rect x="70" y="80" width="260" height="140" className="bp-wall" />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M74 ${92 + i * 9}h252`} className={i > 7 ? 'bp-thin bp-shutter-up' : 'bp-thin'} />)}
        <rect x="186" y="200" width="28" height="6" fill={SIG} />
        <path d="M40 220h320" strokeWidth="2" />
        <Dim x1={70} x2={330} y={244} label="12 FT FRONTAGE" />
        <text x="350" y="150" className="bp-note" transform="rotate(90 350 150)">ELEVATION</text>
      </>
    );
  },
};

export const Blueprint = memo(function Blueprint({ type, seed = 1, label, className = '' }) {
  const r = seeded(seed * 7919);
  const draw = drawings[type] ?? drawings.Warehouse;
  const uid = useId().replace(/:/g, '');
  HATCH = `url(#h${uid})`;
  return (
    <svg className={`blueprint ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Plan drawing of ${label ?? type}`}>
      <defs>
        <pattern id={`h${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0v6" stroke={INK} strokeWidth="0.8" opacity=".35" />
        </pattern>
        <pattern id={`g${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0v20" fill="none" stroke={INK} strokeWidth="0.4" opacity=".09" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="var(--bp-bg)" />
      <rect width={W} height={H} fill={`url(#g${uid})`} />
      <g className="bp-lines">{draw(r)}</g>
    </svg>
  );
});
