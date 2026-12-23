// Reads image files: checks that they really are images, and makes thumbnails.
// The original is never recompressed: it is kept byte for byte, for the exports.

// Thumbnails are big enough to stay sharp on high density screens, but light enough
// to show hundreds of them. Displaying full size photos would use gigabytes of memory.
const THUMBNAIL_SHORT_SIDE = 288;
const THUMBNAIL_LONG_SIDE = 1024;

const MAX_FILE_SIZE = 100 * 1024 ** 2; // 100 MB

// The types the app accepts. SVG is left out on purpose: it is a document that can hold scripts.
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif', 'image/bmp'];

// Why a file was refused. The matching messages are in texts.mjs, under imageErrors.
export class ImageError extends Error {
  constructor(reason, detail = '') {
    super(`${reason} ${detail}`.trim());
    this.name = 'ImageError';
    this.reason = reason;
    this.detail = detail;
  }
}

// Finds the type of an image from its first bytes. The file name and its extension prove nothing.
function detectImageType(content) {
  const text = String.fromCharCode(...new Uint8Array(content.slice(0, 64)));

  if (text.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
  if (text.startsWith('\xff\xd8\xff')) return 'image/jpeg';
  if (text.startsWith('GIF87a') || text.startsWith('GIF89a')) return 'image/gif';
  if (text.startsWith('RIFF') && text.startsWith('WEBP', 8)) return 'image/webp';
  if (text.startsWith('ftyp', 4) && /avif|avis/.test(text)) return 'image/avif';
  if (text.startsWith('BM')) return 'image/bmp';

  // Phones can give HEIC photos a .jpg name.
  if (text.startsWith('ftyp', 4) && /hei[cxms]|hev[cxms]|mif1|msf1/.test(text)) throw new ImageError('heic');
  throw new ImageError('unknownType', text.slice(0, 12).replace(/[^\x20-\x7e]/g, '·'));
}

// Returns the untouched original, its size and its thumbnail, or throws an ImageError.
export async function readImage(file) {
  if (file.size > MAX_FILE_SIZE) throw new ImageError('tooBig');
  let content;
  try {
    // Everything at once: on a phone, the file can come from another app and stop being available.
    content = await file.arrayBuffer();
  } catch (error) {
    throw new ImageError('unreadable', error?.name);
  }
  if (!content.byteLength) throw new ImageError('empty');

  const original = new Blob([content], { type: detectImageType(content) });
  const image = await decodeImage(original);
  try {
    const { width, height } = image;
    return { original, width, height, thumbnail: await makeThumbnail(original, image) };
  } finally {
    image.close();
  }
}

// Returns { source, width, height, close() }, where source can be drawn on a canvas.
export async function decodeImage(blob) {
  try {
    const bitmap = await createImageBitmap(blob);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    return decodeDamagedImage(blob);
  }
}

// createImageBitmap() refuses a file as soon as one byte is missing or wrong. An <img> is more tolerant:
// like a photo gallery, it shows everything that can be read.
async function decodeDamagedImage(blob) {
  const image = new Image();
  image.src = URL.createObjectURL(blob);
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    // With willReadFrequently, Chrome draws right away, in main memory.
    // Without it, Chrome silently leaves out images that are incomplete.
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(image, 0, 0);
    return { source: canvas, width: canvas.width, height: canvas.height, close: () => { canvas.width = 0; } };
  } catch {
    throw new ImageError('damaged');
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

async function makeThumbnail(original, { source, width, height }) {
  const scale = Math.min(
    THUMBNAIL_SHORT_SIDE / Math.min(width, height),
    THUMBNAIL_LONG_SIDE / Math.max(width, height),
  );
  // Already small: the original is its own thumbnail.
  if (scale >= 1) return original;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  // Browsers that cannot write WebP use PNG instead. Both keep transparency.
  const thumbnail = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
  if (!thumbnail) throw new Error('Thumbnail could not be created');
  return thumbnail;
}
