/**
 * Read an image file and downscale it to fit `max` px, returning a JPEG data URL.
 * Keeps uploads small enough to live in localStorage for this prototype.
 */
export async function resizeImage(file, max = 1200, quality = 0.78) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', quality);
}
