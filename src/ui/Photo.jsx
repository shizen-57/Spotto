import { cx } from '../lib/format.js';
import { CATEGORY_PHOTOS } from '../lib/photos.js';

/**
 * Visuals for a listing: the host's uploads when present, otherwise the category's
 * AI-generated 3D icons, rotated by id so neighbouring listings vary.
 */
export function photosFor(space) {
  if (space.photos?.length) return space.photos.map((src) => ({ src, thumb: src, uploaded: true }));
  const set = CATEGORY_PHOTOS[space.type] ?? CATEGORY_PHOTOS.Warehouse;
  const k = space.id % set.length;
  return [...set.slice(k), ...set.slice(0, k)].map((p) => ({ ...p, thumb: p.src }));
}

export function categoryCover(type) {
  return (CATEGORY_PHOTOS[type] ?? CATEGORY_PHOTOS.Warehouse)[0].src;
}

/** Cover 3D icon/photo filling its (positioned) container. */
export function SpacePhoto({ space, large, className }) {
  const p = photosFor(space)[0];
  return <img className={cx('photo', !p.uploaded && 'photo-ill', className)} src={large ? p.src : p.thumb} alt="" loading="lazy" decoding="async" draggable="false" />;
}
