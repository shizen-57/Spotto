import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { cx } from '../lib/format.js';
import { Icon } from './Icon.jsx';
import { photosFor } from './Photo.jsx';

/** Photo gallery with thumbnails, arrow-key navigation and a credit line for each image. */
export function Gallery({ space }) {
  const photos = photosFor(space);
  const [i, setI] = useState(0);
  const p = photos[i];
  const go = (d) => setI((x) => (x + d + photos.length) % photos.length);
  return (
    <div className="gallery">
      <div className="gallery-main" tabIndex={0} aria-label={`Photo ${i + 1} of ${photos.length}. Use the arrow keys to browse.`}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img key={p.src} src={p.src} alt={`${space.type} photo ${i + 1}`} className="gallery-img"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} draggable="false" />
        </AnimatePresence>
        {photos.length > 1 && <>
          <button className="gallery-nav prev" onClick={() => go(-1)} aria-label="Previous photo"><Icon name="arrowLeft" size={18} /></button>
          <button className="gallery-nav next" onClick={() => go(1)} aria-label="Next photo"><Icon name="arrow" size={18} /></button>
          <span className="gallery-count">{i + 1} / {photos.length}</span>
        </>}
      </div>
      {photos.length > 1 && (
        <div className="gallery-thumbs" role="tablist" aria-label="Photos">
          {photos.map((x, k) => (
            <button key={x.src} role="tab" aria-selected={k === i} className={cx('gallery-thumb', k === i && 'on')} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
              <img src={x.thumb} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <p className="gallery-credit">
        {p.uploaded ? 'Photo uploaded by the host.' : <>Sample photo of a similar {space.type.toLowerCase()} · {p.author} · <a href={p.licenseUrl || p.source} target="_blank" rel="noreferrer">{p.license}</a> · <a href={p.source} target="_blank" rel="noreferrer">Wikimedia Commons</a></>}
      </p>
    </div>
  );
}
