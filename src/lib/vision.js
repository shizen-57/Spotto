import { normalizePlate } from './format.js';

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

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const g = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      gray[y * w + x] = g;
      if (x >= 32 && x <= 128 && y >= 22 && y <= 76) {
        roiCount++;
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
  const occupied = edgeDensity > 0.11 || motionPct > 12;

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

/**
 * Match OCR digits / normalized plate against live bookings for a facility.
 * Enforces human-in-the-loop: low confidence (< 0.7) or mismatch always requires manual review.
 */
export function matchBookingPlate(candidateText, confidence, bookings, spaceId) {
  const candNorm = normalizePlate(toLatinDigits(candidateText));
  const candDigits = toLatinDigits(candidateText).replace(/\D/g, '');
  const live = bookings.filter((b) => b.spaceId === spaceId && ['held', 'active'].includes(b.status) && b.plate);

  let matched = null;
  for (const b of live) {
    const bNorm = normalizePlate(b.plate);
    const bDigits = toLatinDigits(b.plate).replace(/\D/g, '');
    if (candNorm && bNorm && (candNorm === bNorm || (candDigits.length >= 4 && bDigits.endsWith(candDigits.slice(-4))))) {
      matched = b;
      break;
    }
  }

  const highConf = confidence >= 0.7;
  return {
    matched,
    highConf,
    requiresReview: !matched || !highConf,
    reason: !matched ? 'No matching held/active booking' : !highConf ? 'Low OCR confidence — confirm plate visually' : 'Verified match',
  };
}

/**
 * Render an animated synthetic Bangladesh gate CCTV feed onto a canvas.
 */
export function drawSyntheticGateFrame(canvas, { plate, obscured = false, cameraName = 'Gate 1', tick = 0 }) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Asphalt & bay markings
  ctx.fillStyle = '#1b1d20';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#ffd21a';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(48, 36, w - 96, h - 56);
  ctx.setLineDash([]);

  // Truck silhouette
  const bob = Math.sin(tick * 0.15) * 1.5;
  ctx.fillStyle = '#2d333b';
  ctx.fillRect(w * 0.24, h * 0.2 + bob, w * 0.52, h * 0.5);
  ctx.fillStyle = '#3b424c';
  ctx.fillRect(w * 0.28, h * 0.24 + bob, w * 0.44, h * 0.18);

  // Headlights
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(w * 0.27, h * 0.56 + bob, 36, 18);
  ctx.fillRect(w * 0.73 - 36, h * 0.56 + bob, 36, 18);

  // License plate box in lower-center ROI
  const pw = 210;
  const ph = 54;
  const px = (w - pw) / 2;
  const py = h * 0.62 + bob;
  ctx.fillStyle = obscured ? '#52525b' : '#f8fafc';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const latinDisplay = toLatinDigits(plate).replace(/[^A-Za-z0-9-\s]/g, '').trim() || 'DHAKA-TA 11-2345';
  if (obscured) {
    ctx.fillStyle = '#27272a';
    ctx.fillText('##-??-4?', w / 2, py + ph / 2);
    ctx.fillStyle = 'rgba(63, 45, 30, 0.55)';
    ctx.fillRect(px + 12, py + 8, pw - 24, ph - 16);
  } else {
    ctx.fillText(latinDisplay, w / 2, py + ph / 2);
  }

  // CCTV HUD overlay
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(0, 0, w, 28);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`● REC  ${cameraName}  ${new Date().toLocaleTimeString()}`, 12, 15);
}
