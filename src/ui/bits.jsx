import { animate, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import qrcode from 'qrcode-generator';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { cx, num } from '../lib/format.js';
import { Icon } from './Icon.jsx';

/* ---------- Bangladeshi registration plate ---------- */

export function splitPlate(plate = '') {
  const i = plate.lastIndexOf(' ');
  return i === -1 ? ['', plate] : [plate.slice(0, i), plate.slice(i + 1)];
}

export function Plate({ plate, size = 'md', state, className }) {
  const [top, bottom] = splitPlate(plate);
  return (
    <span className={cx('plate', `plate-${size}`, state && `plate-${state}`, className)} aria-label={`Registration ${plate}`}>
      <span className="plate-top bn">{top || 'ঢাকা মেট্রো'}</span>
      <span className="plate-bottom bn">{bottom}</span>
    </span>
  );
}

/* ---------- QR (real, scannable) ---------- */

export const QR = memo(function QR({ value, size = 132, className }) {
  const { d, n } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let path = '';
    for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    return { d: path, n: count };
  }, [value]);
  return (
    <svg className={cx('qr', className)} width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" role="img" aria-label={`QR code for ${value}`}>
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="currentColor" />
    </svg>
  );
});

/* ---------- number ticker ---------- */

export function Ticker({ value, format = num, duration = 0.9, className }) {
  const ref = useRef(null);
  const from = useRef(value);
  useEffect(() => {
    const node = ref.current;
    const controls = animate(from.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { if (node) node.textContent = format(v); },
    });
    from.current = value;
    return () => controls.stop();
  }, [value, duration, format]);
  return <span ref={ref} className={cx('num', className)}>{format(value)}</span>;
}

/* ---------- tilt card ---------- */

export function Tilt({ children, className, max = 10, glare = true }) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 180, damping: 18 });
  const gx = useTransform(x, (v) => `${v * 100}%`);
  const gy = useTransform(y, (v) => `${v * 100}%`);
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };
  const reset = () => { x.set(0.5); y.set(0.5); };
  return (
    <motion.div className={cx('tilt', className)} onPointerMove={onMove} onPointerLeave={reset}
      style={{ rotateX: rx, rotateY: ry, '--gx': gx, '--gy': gy }}>
      {children}
      {glare && <span className="tilt-glare" aria-hidden="true" />}
    </motion.div>
  );
}

/* ---------- segmented control ---------- */

export function Segmented({ value, onChange, options, size, label, className }) {
  const id = useRef('seg' + Math.random().toString(36).slice(2, 7)).current;
  return (
    <div className={cx('segmented', size, className)} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const text = typeof o === 'string' ? o : o.label;
        const active = v === value;
        return (
          <button key={v} type="button" role="radio" aria-checked={active} className={active ? 'on' : undefined} onClick={() => onChange(v)}>
            {active && <motion.span layoutId={id} className="seg-thumb" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="seg-label">{o.icon && <Icon name={o.icon} size={15} />}{text}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- stepper ---------- */

export function Stepper({ value, onChange, min = 1, max = 9999, step = 1, label, suffix }) {
  const clamp = (v) => Math.min(max, Math.max(min, v));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="btn icon sm ghost" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label={`Decrease ${label}`}><Icon name="minus" /></button>
      <label className="stepper-value">
        <input className="num" inputMode="numeric" value={value} aria-label={label}
          onChange={(e) => { const v = Number(e.target.value.replace(/\D/g, '')); if (!Number.isNaN(v)) onChange(Math.min(max, v)); }}
          onBlur={(e) => onChange(clamp(Number(e.target.value) || min))} />
        {suffix && <span className="muted small">{suffix}</span>}
      </label>
      <button type="button" className="btn icon sm ghost" onClick={() => onChange(clamp(value + step))} disabled={value >= max} aria-label={`Increase ${label}`}><Icon name="plus" /></button>
    </div>
  );
}

/* ---------- status ---------- */

const STATUS = {
  confirmed: ['Confirmed', 'ink'],
  arriving: ['Arriving', 'amber'],
  'on-site': ['On site', 'go'],
  completed: ['Completed', 'outline'],
  cancelled: ['Cancelled', 'stop'],
};

export function Status({ status }) {
  const [text, tone] = STATUS[status] ?? [status, 'outline'];
  return <span className={`tag ${tone}`}>{(status === 'arriving' || status === 'on-site') && <span className="dot live" />}{text}</span>;
}

/* ---------- empty state ---------- */

export function Empty({ icon = 'grid', title, body, action }) {
  return (
    <div className="empty">
      <div className="empty-mark"><Icon name={icon} size={22} /></div>
      <h3 className="h3">{title}</h3>
      {body && <p className="muted small">{body}</p>}
      {action}
    </div>
  );
}

/* ---------- live clock ---------- */

export function Clock({ seconds = false, className }) {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const hh = String(t.getHours()).padStart(2, '0');
  const mm = String(t.getMinutes()).padStart(2, '0');
  const ss = String(t.getSeconds()).padStart(2, '0');
  return <span className={cx('num mono', className)}>{hh}<span className="blink">:</span>{mm}{seconds && <span className="clock-s">:{ss}</span>}</span>;
}

/* ---------- scramble text (OCR-style resolve) ---------- */

const GLYPHS = 'ঢাকামেট্রোগনডচ০১২৩৪৫৬৭৮৯ABCDEFX#';

export function Scramble({ text, run, speed = 38, onDone, className }) {
  const [out, setOut] = useState(run ? '' : text);
  useEffect(() => {
    if (!run) { setOut(text); return undefined; }
    const chars = [...text];
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const settled = Math.floor(frame / 2.2);
      setOut(chars.map((c, i) => (i < settled || c === ' ' || c === '-' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
      if (settled >= chars.length) { clearInterval(id); setOut(text); onDone?.(); }
    }, speed);
    return () => clearInterval(id);
  }, [text, run]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className={className}>{out}</span>;
}
