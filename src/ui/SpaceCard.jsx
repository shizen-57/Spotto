import { motion } from 'motion/react';
import { cx } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { distanceKm, hostOf, isRequestOnly, priceParts } from '../lib/space.js';
import { actions, useApp } from '../lib/store.js';
import { SpacePhoto } from './Photo.jsx';
import { Icon } from './Icon.jsx';
import { toast } from './overlay.jsx';

export function SaveButton({ id, className }) {
  const st = useApp();
  const saved = st.saved.includes(id);
  return (
    <button type="button" className={cx('save-btn', saved && 'saved', className)} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save space'}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        const nowSaved = actions.toggleSave(id);
        toast(nowSaved ? 'Saved to your shortlist' : 'Removed from saved', { icon: 'heart', action: nowSaved ? { label: 'View', run: () => navigate('/saved') } : undefined });
      }}>
      <motion.span key={String(saved)} initial={{ scale: saved ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }}>
        <Icon name="heart" size={17} stroke={1.8} />
      </motion.span>
    </button>
  );
}

export function SpaceCard({ space, active, onHover, layout = 'row', index = 0 }) {
  const price = priceParts(space);
  const owner = hostOf(space);
  return (
    <motion.article layout="position" className={cx('space-card', `space-card-${layout}`, active && 'active')}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.035, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => onHover?.(space.id)} onMouseLeave={() => onHover?.(null)} data-space={space.id}>
      <a href={`#/space/${space.id}`} className="space-card-link" aria-label={space.name} />
      <div className="space-card-art">
        <SpacePhoto space={space} />
        {space.per === 'hour' && <span className="tag go space-card-hourly">Hourly</span>}
        {isRequestOnly(space) && <span className="tag amber space-card-hourly">Price on request</span>}
      </div>
      <div className="space-card-body">
        <div className="row between">
          <span className="small muted">{space.type} · {distanceKm(space).toFixed(1)} km</span>
          <SaveButton id={space.id} />
        </div>
        <h3 className="h3">{space.name}</h3>
        <div className="space-card-meta">
          <span className="small muted">{space.area}</span>
          {space.rating ? <span className="stars"><Icon name="star" size={13} />{space.rating.toFixed(1)}</span> : <span className="tag signal">New</span>}
        </div>
        <span className="tiny muted">Owner: {space.host === 'you' ? `${owner.name} (You)` : `${owner.name} · ${owner.org}`}</span>
        <div className="space-card-price">
          <strong>{price.amount}</strong><span className="muted small">{price.unit}</span>
        </div>
      </div>
    </motion.article>
  );
}
