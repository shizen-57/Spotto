import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';

/* ---------- toasts ---------- */

let toasts = [];
const toastListeners = new Set();
const emitToasts = () => toastListeners.forEach((l) => l());

export function toast(message, { tone = 'ink', icon = 'check', action } = {}) {
  const id = Math.random().toString(36).slice(2);
  toasts = [...toasts.slice(-2), { id, message, tone, icon, action }];
  emitToasts();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emitToasts();
  }, action ? 6000 : 3600);
}

export function Toaster() {
  const list = useSyncExternalStore((l) => { toastListeners.add(l); return () => toastListeners.delete(l); }, () => toasts);
  return createPortal(
    <div className="toaster" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {list.map((t) => (
          <motion.div key={t.id} layout className={`toast toast-${t.tone}`}
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
            <span className="toast-icon"><Icon name={t.icon} size={15} stroke={2} /></span>
            <span className="grow">{t.message}</span>
            {t.action && <button className="toast-action" onClick={t.action.run}>{t.action.label}</button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

/* ---------- dialog / sheet ---------- */

export function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
}

function useFocusTrap(open, ref) {
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const node = ref.current;
    const focusable = () => node?.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
    const first = setTimeout(() => {
      const target = node?.querySelector('[data-autofocus]') ?? focusable()?.[0];
      target?.focus({ preventScroll: true });
    }, 60);
    const onKey = (e) => {
      if (e.key !== 'Tab' || !node) return;
      const items = [...focusable()];
      if (!items.length) return;
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(first);
      window.removeEventListener('keydown', onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, ref]);
}

export function Sheet({ open, onClose, title, eyebrow, children, width = 520, tone }) {
  const ref = useRef(null);
  useEscape(open, onClose);
  useFocusTrap(open, ref);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.section ref={ref} role="dialog" aria-modal="true" aria-label={title} className={`sheet ${tone ?? ''}`} style={{ '--w': width + 'px' }}
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}>
            <header className="sheet-head">
              <div>
                {eyebrow && <p className="label">{eyebrow}</p>}
                <h2 className="h2">{title}</h2>
              </div>
              <button className="btn icon sm ghost" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
            </header>
            <div className="sheet-body">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- popover menu ---------- */

export function Popover({ trigger, children, align = 'end', className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className={`popover-wrap ${className}`} ref={ref}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div className={`popover popover-${align}`} role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.target.closest('[data-close]') && setOpen(false)}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- confirm ---------- */

export function Confirm({ open, onClose, onConfirm, title, body, confirmLabel = 'Confirm', tone = 'stop' }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} width={420}>
      <p className="muted" style={{ marginBottom: 22 }}>{body}</p>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn ghost" onClick={onClose} data-autofocus>Keep it</button>
        <button className={`btn ${tone}`} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Sheet>
  );
}
