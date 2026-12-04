import { motion } from 'motion/react';
import { useRef } from 'react';
import { cx } from '../lib/format.js';
import { currentSlot, slotLabel } from '../lib/time.js';

/**
 * A 30-minute slot ruler. `states` is 48 entries of 'open' | 'full' | 'closed' | 'past'.
 * Drag across open slots to select; drag either handle to resize. Arrow keys nudge.
 */
export function TimeRuler({ states, value, onChange, isToday, compact = false }) {
  const track = useRef(null);
  const drag = useRef(null);
  let first = states.findIndex((s) => s !== 'closed');
  let last = 47 - [...states].reverse().findIndex((s) => s !== 'closed');
  if (first === -1) { first = 16; last = 39; }
  const span = last - first + 1;

  const slotAt = (clientX) => {
    const rect = track.current.getBoundingClientRect();
    const f = (clientX - rect.left) / rect.width;
    return Math.min(last, Math.max(first, first + Math.floor(f * span)));
  };

  // Grow a selection from an anchor towards a target without crossing an unavailable slot.
  const reach = (anchor, target) => {
    const dir = target >= anchor ? 1 : -1;
    let end = anchor;
    while (end !== target && states[end + dir] === 'open') end += dir;
    return dir > 0 ? { from: anchor, to: end + 1 } : { from: end, to: anchor + 1 };
  };

  const onDown = (e) => {
    if (e.button !== 0) return;
    const handle = e.target.dataset.handle;
    const slot = slotAt(e.clientX);
    if (handle && value) {
      drag.current = { anchor: handle === 'start' ? value.to - 1 : value.from };
    } else {
      if (states[slot] !== 'open') return;
      drag.current = { anchor: slot };
      onChange({ from: slot, to: slot + 1 });
    }
    track.current.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    onChange(reach(drag.current.anchor, slotAt(e.clientX)));
  };
  const onUp = () => { drag.current = null; };

  const onKey = (e) => {
    if (!value) return;
    const { from, to } = value;
    if (e.key === 'ArrowRight' && !e.shiftKey && states[to] === 'open') onChange({ from: from + 1, to: to + 1 });
    else if (e.key === 'ArrowLeft' && !e.shiftKey && states[from - 1] === 'open') onChange({ from: from - 1, to: to - 1 });
    else if (e.key === 'ArrowRight' && e.shiftKey && states[to] === 'open') onChange({ from, to: to + 1 });
    else if (e.key === 'ArrowLeft' && e.shiftKey && to - from > 1) onChange({ from, to: to - 1 });
    else return;
    e.preventDefault();
  };

  const now = currentSlot();
  const nowPct = isToday && now >= first && now <= last ? ((now - first + (new Date().getMinutes() % 30) / 30) / span) * 100 : null;
  const sel = value ? { left: ((value.from - first) / span) * 100, width: ((value.to - value.from) / span) * 100 } : null;

  return (
    <div className={cx('ruler', compact && 'ruler-compact')}>
      <div className="ruler-hours" aria-hidden="true">
        {Array.from({ length: span }, (_, k) => first + k).filter((i) => i % 2 === 0).map((i) => (
          <span key={i} style={{ left: `${((i - first) / span) * 100}%` }}>{slotLabel(i).slice(0, 2)}</span>
        ))}
      </div>
      <div ref={track} className="ruler-track" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        role="slider" tabIndex={0} onKeyDown={onKey} aria-label="Booking window. Arrow keys move, Shift and arrow keys resize."
        aria-valuetext={value ? `${slotLabel(value.from)} to ${slotLabel(value.to)}` : 'No time selected'}>
        {Array.from({ length: span }, (_, k) => {
          const i = first + k;
          return <span key={i} className={cx('ruler-slot', `rs-${states[i]}`, i % 2 === 0 && 'rs-hour')} title={`${slotLabel(i)} · ${states[i]}`} />;
        })}
        {nowPct != null && <span className="ruler-now" style={{ left: `${nowPct}%` }}><span>NOW</span></span>}
        {sel && (
          <motion.span className="ruler-sel" layout transition={{ type: 'spring', stiffness: 700, damping: 45 }} style={{ left: `${sel.left}%`, width: `${sel.width}%` }}>
            <span className="ruler-handle" data-handle="start" />
            <span className="ruler-handle end" data-handle="end" />
          </motion.span>
        )}
      </div>
      {!compact && (
        <div className="ruler-legend">
          <span><i className="rs-open" />Open</span><span><i className="rs-full" />Booked</span><span><i className="rs-closed" />Closed</span>
          {value && <span className="ruler-readout mono">{slotLabel(value.from)} → {value.to >= 48 ? '24:00' : slotLabel(value.to)}</span>}
        </div>
      )}
    </div>
  );
}
