const BANGLA_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };

export function toLatinDigits(str = '') {
  return String(str).replace(/[০-৯]/g, (d) => BANGLA_DIGITS[d] ?? d);
}

/**
 * Compute real-time ROI occupancy & motion score from a video/canvas frame.
 * Measures edge density (vehicle presence) + frame-to-frame luminance delta (motion).
 */
export function analyzeFrameOccupancy(sourceEl, prevGray = null) {
  const w = 160;
  const h = 90;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceEl, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  // Focus on central bay ROI (20%..80% x, 25%..85% y)
  const gray = new Float32Array(w * h);
  let edgeSum = 0;
  let roiCount = 0;
  let diffSum = 0;
  let lumSum = 0;
  let lumSq = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const g = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      gray[y * w + x] = g;
      if (x >= 32 && x <= 128 && y >= 22 && y <= 76) {
        roiCount++;
        lumSum += g;
        lumSq += g * g;
        if (x > 32 && y > 22) {
          const gx = Math.abs(g - gray[y * w + (x - 1)]);
          const gy = Math.abs(g - gray[(y - 1) * w + x]);
          if (gx + gy > 24) edgeSum++;
        }
        if (prevGray && Math.abs(g - prevGray[y * w + x]) > 18) diffSum++;
      }
    }
  }

  const edgeDensity = roiCount ? edgeSum / roiCount : 0;
  const motionPct = prevGray && roiCount ? Math.round((diffSum / roiCount) * 100) : 0;
  // A vehicle adds strong light/dark contrast to an otherwise even bay floor, even when
  // its flat panels produce few edges, so combine contrast with a lower edge threshold.
  const mean = roiCount ? lumSum / roiCount : 0;
  const contrast = roiCount ? Math.sqrt(Math.max(0, lumSq / roiCount - mean * mean)) : 0;
  const occupied = edgeDensity > 0.11 || motionPct > 12 || (contrast > 18 && edgeDensity > 0.04);

  return { occupied, edgeDensity: +(edgeDensity * 100).toFixed(1), motionPct, gray };
}

/**
 * Crop & enhance the lower-center license plate region for OCR.
 */
export function preprocessPlateCrop(sourceEl) {
  const sw = sourceEl.videoWidth || sourceEl.naturalWidth || sourceEl.width || 640;
  const sh = sourceEl.videoHeight || sourceEl.naturalHeight || sourceEl.height || 360;
  const cw = Math.round(sw * 0.44);
  const ch = Math.round(sh * 0.22);
  const sx = Math.round((sw - cw) / 2);
  const sy = Math.round(sh * 0.58);

  const out = document.createElement('canvas');
  out.width = 320;
  out.height = 110;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceEl, sx, sy, cw, ch, 0, 0, out.width, out.height);

  const img = ctx.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const contrast = lum > 132 ? 255 : lum < 85 ? 0 : Math.min(255, Math.max(0, (lum - 105) * 3.2 + 128));
    d[i] = d[i + 1] = d[i + 2] = contrast;
  }
  ctx.putImageData(img, 0, 0);
  return { canvas: out, dataUrl: out.toDataURL('image/png') };
}

let tesseractPromise = null;
function loadTesseract() {
  if (!tesseractPromise) tesseractPromise = import('tesseract.js');
  return tesseractPromise;
}

/**
 * Run client-side OCR via Tesseract.js on the preprocessed plate crop.
 */
export async function runPlateOCR(canvas) {
  const t0 = performance.now();
  const { default: Tesseract } = await loadTesseract();
  const result = await Tesseract.recognize(canvas, 'eng', {
    tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789- ',
  });
  const elapsedMs = Math.round(performance.now() - t0);
  const raw = (result?.data?.text ?? '').replace(/\s+/g, ' ').trim();
  const confidence = Math.min(0.99, Math.max(0, (result?.data?.confidence ?? 0) / 100));
  const digits = toLatinDigits(raw).replace(/\D/g, '');
  return { raw, digits, confidence, elapsedMs };
}
