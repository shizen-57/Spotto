import { cx } from '../lib/format.js';
import { CATEGORY_ICONS, CATEGORY_PHOTOS } from '../lib/photos.js';

const thumbOf = (src) => src.replace(/\.webp$/, '-sm.webp');

/**
 * Photos for a listing: the host's uploads when present, otherwise sample photos of the
 * same kind of space, rotated by id so neighbouring listings don't share a cover.
 */
export function photosFor(space) {
  if (space.photos?.length) return space.photos.map((src) => ({ src, thumb: src, uploaded: true }));
  const set = CATEGORY_PHOTOS[space.type] ?? CATEGORY_PHOTOS.Warehouse;
  const k = space.id % set.length;
  return [...set.slice(k), ...set.slice(0, k)].map((p) => ({ ...p, thumb: thumbOf(p.src) }));
}

/** 3D icon for a category tile. */
export function categoryCover(type) {
  return CATEGORY_ICONS[type] ?? CATEGORY_ICONS.Warehouse;
}

/** Cover photo filling its (positioned) container. Decorative: the listing name sits beside it. */
export function SpacePhoto({ space, large, className }) {
  const p = photosFor(space)[0];
  return <img className={cx('photo', className)} src={large ? p.src : p.thumb} alt="" loading="lazy" decoding="async" draggable="false" />;
}
