import { useEffect, useMemo, useRef, useState } from 'react';
import { cx } from '../lib/format.js';
import { currentSlot, dayKey, dayName, keyToDate, shortDate, slotLabel } from '../lib/time.js';
import { Icon } from '../ui/Icon.jsx';

/**
 * Week × 48 half-hour grid. Drag to paint open time; the first cell decides paint or erase.
 * `value` maps day → 48-char '0'/'1' string. `booked` maps day → per-slot booking counts.
 */
export function AvailabilityPainter({ days, value, onChange, booked = {}, capacity = 1 }) {
  const [paint, setPaint] = useState(null);
  const [hover, setHover] = useState(null);
  const grid = useRef(null);
  const today = dayKey();
  const nowSlot = currentSlot();

  useEffect(() => {
    if (!paint) return undefined;
    const up = () => setPaint(null);
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, [paint]);

  const locked = (d, i) => (booked[d]?.[i] ?? 0) > 0 || (d === today && i < nowSlot) || d < today;

  const apply = (d, i, mode) => {
    if (locked(d, i)) return;
    const row = value[d] ?? '0'.repeat(48);
    if (row[i] === mode) return;
    onChange({ ...value, [d]: row.slice(0, i) + mode + row.slice(i + 1) });
  };

  const cellFromPoint = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest?.('[data-cell]');
    if (!el || !grid.current?.contains(el)) return null;
    const [d, i] = el.dataset.cell.split('|');
    return [d, Number(i)];
  };

  const onDown = (e) => {
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    e.preventDefault();
    const [d, i] = cell;
    if (locked(d, i)) return;
    const mode = (value[d] ?? '')[i] === '1' ? '0' : '1';
    setPaint({ mode });
    apply(d, i, mode);
  };
  const onMove = (e) => {
    const cell = cellFromPoint(e.clientX, e.clientY);
    setHover(cell);
    if (paint && cell) apply(cell[0], cell[1], paint.mode);
  };

  const totals = useMemo(() => Object.fromEntries(days.map((d) => [d, [...(value[d] ?? '')].filter((c) => c === '1').length / 2])), [days, value]);

  return (
    <div className="painter">
      <div className="painter-hours" aria-hidden="true">
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} className={h % 3 === 0 ? 'major' : undefined}>{String(h).padStart(2, '0')}</span>)}
        <span />
      </div>
      <div ref={grid} className={cx('painter-grid', paint && `painting-${paint.mode}`)} onPointerDown={onDown} onPointerMove={onMove} onPointerLeave={() => setHover(null)}
        role="grid" aria-label="Weekly availability. Drag to paint open half-hours.">
        {days.map((d) => {
          const row = value[d] ?? '0'.repeat(48);
          return (
            <div className="painter-row" role="row" key={d}>
              <div className="painter-day" role="rowheader"><strong>{dayName(d)}</strong><span className="mono tiny">{shortDate(d)}</span></div>
              <div className="painter-cells">
                {Array.from({ length: 48 }, (_, i) => {
                  const n = booked[d]?.[i] ?? 0;
                  const isPast = d < today || (d === today && i < nowSlot);
                  return (
                    <span key={i} data-cell={`${d}|${i}`} role="gridcell" aria-selected={row[i] === '1'}
                      className={cx('pc', row[i] === '1' && 'on', n > 0 && 'booked', n >= capacity && 'full', isPast && 'past', i % 2 === 0 && 'hour',
                        hover && hover[0] === d && hover[1] === i && 'hover')} />
                  );
                })}
              </div>
              <div className="painter-total mono">{totals[d] ? `${totals[d]}h` : '—'}</div>
            </div>
          );
        })}
      </div>
      <div className="painter-foot">
        <span className="painter-readout mono">{hover ? `${dayName(hover[0])} ${slotLabel(hover[1])}–${slotLabel(hover[1] + 1)}${(booked[hover[0]]?.[hover[1]] ?? 0) ? ' · booked' : ''}` : 'Drag across the grid to paint open time'}</span>
        <span className="painter-legend"><i className="pc on" />Open<i className="pc on booked" />Booked<i className="pc past" />Past</span>
      </div>
    </div>
  );
}

export function PainterPresets({ days, value, onChange, opens = 7, closes = 20, booked = {} }) {
  const today = dayKey();
  const nowSlot = currentSlot();
  const fill = (pred) => {
    const next = { ...value };
    for (const d of days) {
      const isWeekend = keyToDate(d).getDay() === 5; // Friday off
      next[d] = Array.from({ length: 48 }, (_, i) => {
        const keep = (booked[d]?.[i] ?? 0) > 0 || d < today || (d === today && i < nowSlot);
        if (keep) return (value[d] ?? '')[i] ?? '0';
        return pred(i, isWeekend) ? '1' : '0';
      }).join('');
    }
    onChange(next);
  };
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      <button type="button" className="chip" onClick={() => fill((i) => i >= opens * 2 && i < closes * 2)}><Icon name="sparkle" size={14} />Every day {String(opens).padStart(2, '0')}–{closes}</button>
      <button type="button" className="chip" onClick={() => fill((i, we) => !we && i >= 18 && i < 34)}>Sat–Thu 09–17</button>
      <button type="button" className="chip" onClick={() => fill((i) => i >= 36 || i < 12)}>Nights only</button>
      <button type="button" className="chip" onClick={() => fill(() => false)}><Icon name="trash" size={14} />Clear</button>
    </div>
  );
}
