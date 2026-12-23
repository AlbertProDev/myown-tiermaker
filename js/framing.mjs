// Works out where an image sits in its tile. Everything that shows an image uses placeImage(),
// so that the board, the "Adjust image" window and the exports always agree.
//
// A crop is { zoom, x, y }:
//   zoom   1 fills the tile exactly; below 1, more of the image shows, with bands around it
//   x, y   the point of the image at the center of the tile, from 0 (left, top) to 1 (right, bottom)

// Width divided by height.
export const TILE_RATIOS = { square: 1, portrait: 2 / 3, landscape: 16 / 9 };

export const MAX_ZOOM = 4;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// How wide the image is, compared with the tile: above 1, it is the sides that stick out.
function relativeRatio(image, tileShape) {
  return image.width / image.height / TILE_RATIOS[tileShape];
}

// The zoom at which the whole image is visible.
export function wholeImageZoom(image, tileShape) {
  const ratio = relativeRatio(image, tileShape);
  return Math.min(ratio, 1 / ratio);
}

// Returns { left, top, width, height } as fractions of the tile: a width of 2 is twice the tile's width.
// Without a crop of its own, the image follows the setting of the list: 'fill' or 'whole'.
export function placeImage(image, { tileShape, imageFit }) {
  const ratio = relativeRatio(image, tileShape);
  const smallestZoom = wholeImageZoom(image, tileShape);
  const automatic = { zoom: imageFit === 'whole' ? smallestZoom : 1, x: 0.5, y: 0.5 };
  const crop = image.crop ?? automatic;

  const zoom = clamp(crop.zoom, smallestZoom, MAX_ZOOM);
  const width = Math.max(ratio, 1) * zoom;
  const height = Math.max(1 / ratio, 1) * zoom;
  return { zoom, width, height, left: offset(width, crop.x), top: offset(height, crop.y) };
}

// Centers the image if it is smaller than the tile. Otherwise, never leaves a gap at the edges.
function offset(size, center) {
  if (size <= 1) return (1 - size) / 2;
  return clamp(0.5 - center * size, 1 - size, 0);
}

// The crop that gives a placement: the reverse of placeImage().
export function cropFromPlacement({ zoom, width, height, left, top }) {
  return { zoom, x: (0.5 - left) / width, y: (0.5 - top) / height };
}

// Positions an <img> inside its tile.
export function applyPlacement(imageElement, placement) {
  for (const side of ['left', 'top', 'width', 'height']) {
    imageElement.style[side] = `${placement[side] * 100}%`;
  }
}
