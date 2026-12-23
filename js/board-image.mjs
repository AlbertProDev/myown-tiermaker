// Draws the tier list as a PNG picture, from the original images.

import { layOutBoard } from './board-layout.mjs';
import { readableTextColor } from './colors.mjs';
import { placeImage } from './framing.mjs';
import { decodeImage } from './image-files.mjs';
import { FileError } from './tierlist-format.mjs';

// The picture has up to 4 times as many pixels as the screen in each direction.
const MAX_SCALE = 4;
const MAX_SIDE = 16384;
// Browsers limit the number of pixels of a canvas: about 16.7 million on many iPhones, much more elsewhere.
// We try these sizes in order, until one works. Up to about 100 items, the first is never reached.
const PIXEL_LIMITS = [40_000_000, 4096 * 4096, 2048 * 4096, 2048 * 2048];

// options: { showTitle, showUnranked }. getImage(imageId) gives { original }.
// Returns { file, width, height }.
export async function drawBoard(list, options, getImage, onProgress) {
  const layout = layOutBoard(list, options, createMeasure());
  let previousScale;
  for (const limit of PIXEL_LIMITS) {
    const scale = Math.min(
      MAX_SCALE,
      MAX_SIDE / Math.max(layout.width, layout.height),
      Math.sqrt(limit / (layout.width * layout.height)),
    );
    if (scale === previousScale) continue;
    previousScale = scale;

    const canvas = createCanvas(Math.floor(layout.width * scale), Math.floor(layout.height * scale));
    if (!canvas) continue;
    const { width, height } = canvas;
    await draw(canvas.getContext('2d'), scale, layout, list, getImage, onProgress);
    const file = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    canvas.width = 0; // frees the memory right away, which matters on iPhones
    if (file) return { file, width, height };
  }
  throw new FileError('noMemory');
}

// Returns null if the canvas is too big for this browser. There is no way to ask for the limit:
// beyond it, drawing silently does nothing. So we draw a dot, and check that it is there.
function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#ffffff';
    context.fillRect(width - 1, height - 1, 1, 1);
    if (context.getImageData(width - 1, height - 1, 1, 1).data[0] === 255) return canvas;
  } catch { /* some browsers throw an error instead */ }
  canvas.width = 0;
  return null;
}

const fontFamily = () => getComputedStyle(document.documentElement).fontFamily;

// Measures at a large size, because browsers round the width of small letters.
function createMeasure() {
  const context = document.createElement('canvas').getContext('2d');
  const family = fontFamily();
  return (text, { size, weight }) => {
    context.font = `${weight} ${size * 10}px ${family}`;
    return context.measureText(text).width / 10;
  };
}

async function draw(context, scale, layout, list, getImage, onProgress) {
  const style = getComputedStyle(document.documentElement);
  const color = (name) => style.getPropertyValue(`--${name}`).trim();
  const family = fontFamily();
  context.imageSmoothingQuality = 'high';
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  // Edges always fall between two pixels, so that they stay sharp at any scale.
  const toPixels = (x, y, width, height) => {
    const [left, top] = [Math.round(x * scale), Math.round(y * scale)];
    return [left, top, Math.round((x + width) * scale) - left, Math.round((y + height) * scale) - top];
  };
  const fill = (fillColor, ...area) => {
    context.fillStyle = fillColor;
    context.fillRect(...toPixels(...area));
  };
  const write = ({ lines, font, x, y }, textColor) => {
    context.fillStyle = textColor;
    context.font = `${font.weight} ${font.size * scale}px ${family}`;
    lines.forEach((line, index) => {
      const lineY = y + (index - (lines.length - 1) / 2) * font.lineHeight;
      context.fillText(line, x * scale, lineY * scale);
    });
  };

  const { tile, title, label, zone, rows } = layout;
  context.fillStyle = color('board');
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  if (title) {
    fill(color('background'), 0, 0, layout.width, title.height);
    write(title.text, color('text'));
  }

  const images = [];
  for (const { y, height, color: tierColor, name, items } of rows) {
    fill(tierColor ?? color('surface'), label.x, y, label.width, height);
    write(name, tierColor ? readableTextColor(tierColor) : color('text'));
    fill(color('row'), zone.x, y, zone.width, height);
    for (const placed of items) {
      if (placed.text) {
        fill(color('tile-background'), placed.x, placed.y, tile.width, tile.height);
        write(placed.text, color('text'));
      } else {
        images.push(placed);
      }
    }
  }

  // Two images at a time: one is decoded while the other is drawn. More would be faster,
  // but a single photo can take 50 MB of memory once decoded.
  const decode = async ({ item }) => {
    const original = getImage(item.imageId)?.original;
    if (!original) throw new FileError('missingImage', item.name);
    return decodeImage(original);
  };
  let next = images.length ? decode(images[0]) : null;
  for (const [index, { item, x, y }] of images.entries()) {
    onProgress(index + 1, images.length);
    const current = next;
    next = index + 1 < images.length ? decode(images[index + 1]) : null;
    next?.catch(() => {}); // if it fails, it is reported when its turn comes
    const image = await current;
    drawImage(context, image, placeImage(item, list), toPixels(x, y, tile.width, tile.height));
    image.close();
  }
}

// Draws the part of the image that is inside its tile. The placement comes from framing.mjs.
function drawImage(context, image, placement, [tileX, tileY, tileWidth, tileHeight]) {
  const left = Math.max(placement.left, 0);
  const top = Math.max(placement.top, 0);
  const width = Math.min(placement.left + placement.width, 1) - left;
  const height = Math.min(placement.top + placement.height, 1) - top;
  context.drawImage(
    image.source,
    ((left - placement.left) / placement.width) * image.width,
    ((top - placement.top) / placement.height) * image.height,
    (width / placement.width) * image.width,
    (height / placement.height) * image.height,
    tileX + left * tileWidth,
    tileY + top * tileHeight,
    width * tileWidth,
    height * tileHeight,
  );
}
