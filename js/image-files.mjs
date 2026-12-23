// Reads image files: checks that they really are images, and makes thumbnails.
// The original is never recompressed: it is kept byte for byte, for the exports.

// Thumbnails are big enough to stay sharp on high density screens, but light enough
// to show hundreds of them. Displaying full size photos would use gigabytes of memory.
const THUMBNAIL_SHORT_SIDE = 288;
const THUMBNAIL_LONG_SIDE = 1024;

const MAX_FILE_SIZE = 100 * 1024 ** 2; // 100 MB

// The types the app accepts. SVG is left out on purpose: it is a document that can hold scripts.
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif', 'image/bmp'];

// Finds the type of an image from its first bytes. The file name and its extension prove nothing.
// Returns null if this is not an image the app accepts.
export async function detectImageType(blob) {
  const bytes = new Uint8Array(await blob.slice(0, 64).arrayBuffer());
  const text = String.fromCharCode(...bytes);

  if (text.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
  if (text.startsWith('\xff\xd8\xff')) return 'image/jpeg';
  if (text.startsWith('GIF87a') || text.startsWith('GIF89a')) return 'image/gif';
  if (text.startsWith('RIFF') && text.startsWith('WEBP', 8)) return 'image/webp';
  if (text.startsWith('ftyp', 4) && /avif|avis/.test(text)) return 'image/avif';
  if (text.startsWith('BM')) return 'image/bmp';
  return null;
}

// Returns the untouched original, its size and its thumbnail, or throws if the file is not a readable image.
export async function readImage(file) {
  if (file.size > MAX_FILE_SIZE) throw new Error('Image file too big');
  const type = await detectImageType(file);
  if (!type) throw new Error('Not a supported image');
  // Same bytes, but labelled with the real type.
  const original = file.slice(0, file.size, type);
  // Decoding the whole image also proves that the file is not damaged.
  const bitmap = await createImageBitmap(original);
  try {
    const { width, height } = bitmap;
    return { original, width, height, thumbnail: await makeThumbnail(original, bitmap) };
  } finally {
    bitmap.close();
  }
}

async function makeThumbnail(original, bitmap) {
  const { width, height } = bitmap;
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
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  // Browsers that cannot write WebP use PNG instead. Both keep transparency.
  const thumbnail = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
  if (!thumbnail) throw new Error('Thumbnail could not be created');
  return thumbnail;
}
