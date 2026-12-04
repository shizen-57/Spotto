import { motion } from 'motion/react';
import { cx } from '../lib/format.js';

// Top-down plan of the sample factory. The visiting truck's position is driven by the step.
const POSES = {
  0: { x: -120, y: 522, rotate: 90 },
  1: { x: 110, y: 522, rotate: 90 },
  2: { x: 290, y: 522, rotate: 90 },
  3: { x: 420, y: 520, rotate: 0 },
  4: { x: 420, y: 520, rotate: 0 },
  5: { x: [420, 420, 470, 400], y: [520, 370, 340, 282], rotate: [0, 0, -90, -180] },
  6: { x: [400, 420, 420, 600, 920], y: [282, 360, 500, 528, 528], rotate: [-180, -180, -180, -270, -270] },
};

function Truck({ fill = '#ffd21a', label }) {
  return (
    <g>
      <rect x="-17" y="-34" width="34" height="78" rx="2" fill={fill} stroke="#15140f" strokeWidth="2" />
      <path d="M-17 -20h34M-17 -6h34M-17 8h34M-17 22h34" stroke="#15140f" strokeOpacity=".25" />
      <rect x="-15" y="-56" width="30" height="20" rx="4" fill="#15140f" />
      <rect x="-11" y="-53" width="22" height="7" rx="1.5" fill="#6d7a80" />
      {label && <text y="8" textAnchor="middle" className="fp-truck-label" transform="rotate(90)">{label}</text>}
    </g>
  );
}

export function FacilityPlan({ step, unclear, barrierUp }) {
  const pose = POSES[step];
  const multi = Array.isArray(pose.x);
  return (
    <svg viewBox="0 0 840 580" className="fplan" role="img" aria-label="Plan of the sample factory, its three loading bays and the gate">
      <defs>
        <pattern id="fp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v8" stroke="#15140f" strokeWidth="1" opacity=".22" /></pattern>
        <pattern id="fp-held" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="10" fill="#d93025" opacity=".22" /></pattern>
        <pattern id="fp-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#15140f" strokeWidth=".4" opacity=".08" /></pattern>
      </defs>
      <rect width="840" height="580" fill="#e3dfd3" />
      <rect width="840" height="580" fill="url(#fp-grid)" />

      {/* road */}
      <rect x="0" y="494" width="840" height="58" fill="#cfcabb" />
      <path d="M0 523H840" stroke="#15140f" strokeWidth="2" strokeDasharray="18 14" opacity=".45" />
      <text x="24" y="572" className="fp-note">DHAKA–MYMENSINGH HWY → GAZIPUR</text>

      {/* site boundary with a gate gap */}
      <path d="M380 470H70V40H770V470H460" fill="none" stroke="#15140f" strokeWidth="3" strokeDasharray="10 6" />
      <rect x="470" y="474" width="36" height="22" fill="#15140f" />
      <text x="488" y="490" textAnchor="middle" className="fp-booth">G1</text>

      {/* factory */}
      <rect x="110" y="62" width="620" height="150" fill="url(#fp-hatch)" stroke="#15140f" strokeWidth="3" />
      <rect x="290" y="118" width="260" height="34" fill="#e3dfd3" />
      <text x="420" y="140" textAnchor="middle" className="fp-title">TONGI GARMENTS · SEWING FLOOR</text>

      {/* bays */}
      {[0, 1, 2].map((i) => {
        const x = 210 + i * 210;
        const held = i === 0;
        const published = !held && step >= 0;
        const chosen = i === 1 && step >= 1;
        return (
          <g key={i}>
            <rect x={x - 46} y="212" width="92" height="132" className={cx('fp-bay', held && 'held', published && 'pub', chosen && 'chosen')} />
            <rect x={x - 36} y="206" width="72" height="10" fill={held ? '#d93025' : chosen ? '#ffd21a' : '#e3dfd3'} stroke="#15140f" strokeWidth="2" />
            <text x={x} y="364" textAnchor="middle" className="fp-bay-label">BAY {i + 1}</text>
            <text x={x} y="380" textAnchor="middle" className="fp-bay-sub">{held ? 'HELD · COMPANY' : chosen ? 'SP-DOCK-102' : 'PUBLISHED'}</text>
          </g>
        );
      })}
      {/* company truck parked at bay 1 */}
      <g transform="translate(210 282) rotate(180)"><Truck fill="#a9a392" /></g>

      {/* camera + beam at the gate */}
      <g transform="translate(352 470)">
        <rect x="-6" y="-6" width="12" height="12" fill="#15140f" />
        {step === 3 && <path d="M0 0 L60 -40 L76 -8 Z" fill={unclear ? '#ffd21a' : '#5cf08f'} className="fp-beam" />}
      </g>

      {/* the visiting truck */}
      <motion.g initial={false} animate={pose}
        transition={multi ? { duration: step === 6 ? 3.2 : 2.6, ease: 'easeInOut', times: step === 6 ? [0, 0.25, 0.5, 0.72, 1] : [0, 0.45, 0.7, 1] } : { type: 'spring', stiffness: 40, damping: 14 }}>
        <Truck label={step >= 2 ? 'SP-DOCK-102' : undefined} />
      </motion.g>

      {/* barrier: swings open on approval */}
      <g transform="translate(380 470)">
        <motion.rect x="0" y="-3.5" width="80" height="7" rx="2" fill="#d93025" stroke="#15140f" strokeWidth="1.5"
          animate={{ rotate: barrierUp ? -88 : 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }} style={{ originX: 0, originY: 0.5 }} />
      </g>
      <circle cx="380" cy="470" r="6" fill="#15140f" />

      <g transform="translate(790 80)" className="fp-north"><circle r="16" /><path d="M0 -11 5 7 0 3 -5 7z" /><text y="-22" textAnchor="middle">N</text></g>
    </svg>
  );
}
