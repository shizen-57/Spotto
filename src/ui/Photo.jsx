import { cx } from '../lib/format.js';
import { CATEGORY_PHOTOS } from '../lib/photos.js';

const thumbOf = (src) => src.replace(/\.webp$/, '-sm.webp');

/**
 * Photos for a listing: the host's uploads when present, otherwise the category's sample
 * photos, rotated by id so neighbouring listings don't share a cover.
 */
export function photosFor(space) {
  if (space.photos?.length) return space.photos.map((src) => ({ src, thumb: src, uploaded: true }));
  const set = CATEGORY_PHOTOS[space.type] ?? CATEGORY_PHOTOS.Warehouse;
  const k = space.id % set.length;
  return [...set.slice(k), ...set.slice(0, k)].map((p) => ({ ...p, thumb: thumbOf(p.src) }));
}

export function categoryCover(type) {
  return thumbOf((CATEGORY_PHOTOS[type] ?? CATEGORY_PHOTOS.Warehouse)[0].src);
}

/** Cover photo filling its (positioned) container. Decorative: the listing name sits beside it. */
export function SpacePhoto({ space, large, className }) {
  const p = photosFor(space)[0];
  return <img className={cx('photo', className)} src={large ? p.src : p.thumb} alt="" loading="lazy" decoding="async" draggable="false" />;
}
