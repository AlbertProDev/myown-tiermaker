// Works out where everything goes in the exported picture. Nothing is drawn here: see board-image.mjs.
//
// Sizes are in pixels, before enlarging. They match the board on a wide screen (css/style.css),
// whatever the current screen, so that a phone and a computer export the same picture.

import { TILE_RATIOS } from './framing.mjs';
import { texts } from './texts.mjs';
import { wrapText } from './text-wrap.mjs';

const LINE = 2; // between the tiles, and between the rows
const LABEL_WIDTH = 104;
const TEXT_MARGIN = 4;
const TITLE_MARGIN = 16;
const TILE_WIDTHS = { square: 88, portrait: 80, landscape: 144 };
const MIN_ZONE_WIDTH = 720;

const FONTS = {
  title: { size: 28, weight: 700, lineHeight: 34 },
  tier: { size: 28, weight: 500, lineHeight: 32 },
  longTier: { size: 16, weight: 500, lineHeight: 18 },
  item: { size: 13, weight: 600, lineHeight: 15.6 },
};

// measure(text, font) gives the width of a text. Returns:
//   {
//     width, height,
//     tile:  { width, height },
//     title: { height, text } or null,
//     label: { x, width }, the area of the tier names, and zone: { x, width }, that of the items,
//     rows:  [{ y, height, color, name: text, items: [{ item, x, y, text }] }],
//   }
// where each text is { lines, font, x, y }, centered on x, y. The color of the Unranked row is null.
export function layOutBoard(list, { showTitle, showUnranked }, measure) {
  const tileWidth = TILE_WIDTHS[list.tileShape];
  const tile = { width: tileWidth, height: Math.round(tileWidth / TILE_RATIOS[list.tileShape]) };

  const zones = list.tiers.map(({ name, color, items }) => ({ name, color, items }));
  if (showUnranked) zones.push({ name: texts.unranked, color: null, items: list.unranked });
  const columns = chooseColumns(zones, tile);
  const label = { x: LINE, width: LABEL_WIDTH };
  const zone = { x: LINE + LABEL_WIDTH, width: LINE + columns * (tile.width + LINE) };
  const width = zone.x + zone.width + LINE;

  const wrap = (text, font, maxWidth, maxLines) => (
    wrapText(text, (line) => measure(line, font) <= maxWidth, maxLines)
  );

  let title = null;
  if (showTitle && list.title.trim()) {
    const lines = wrap(list.title, FONTS.title, width - 2 * TITLE_MARGIN, 3);
    const height = lines.length * FONTS.title.lineHeight + 2 * TITLE_MARGIN;
    title = { height, text: { lines, font: FONTS.title, x: width / 2, y: height / 2 } };
  }

  let y = (title?.height ?? 0) + LINE;
  const rows = zones.map(({ name, color, items }) => {
    const font = name.length > 3 ? FONTS.longTier : FONTS.tier;
    const lines = wrap(name, font, LABEL_WIDTH - 2 * TEXT_MARGIN, 8);
    const height = Math.max(
      LINE + Math.max(1, Math.ceil(items.length / columns)) * (tile.height + LINE),
      lines.length * font.lineHeight + 2 * TEXT_MARGIN,
    );
    const row = {
      y,
      height,
      color,
      name: { lines, font, x: label.x + label.width / 2, y: y + height / 2 },
      items: items.map((id, index) => placeItem(list.items[id], index, y)),
    };
    y += height + LINE;
    return row;
  });

  function placeItem(item, index, rowY) {
    const x = zone.x + LINE + (index % columns) * (tile.width + LINE);
    const itemY = rowY + LINE + Math.floor(index / columns) * (tile.height + LINE);
    if (item.type === 'image') return { item, x, y: itemY, text: null };
    const maxLines = Math.floor((tile.height - 2 * TEXT_MARGIN) / FONTS.item.lineHeight);
    const lines = wrap(item.name, FONTS.item, tile.width - 2 * TEXT_MARGIN, maxLines);
    return { item, x, y: itemY, text: { lines, font: FONTS.item, x: x + tile.width / 2, y: itemY + tile.height / 2 } };
  }

  return { width, height: y, tile, title, label, zone, rows };
}

// Adds columns until the picture is no longer taller than wide, but never more than the fullest tier needs.
function chooseColumns(zones, tile) {
  const fewest = Math.round(MIN_ZONE_WIDTH / (tile.width + LINE));
  const most = Math.max(fewest, ...zones.map(({ items }) => items.length));
  const isTooTall = (columns) => {
    const lines = zones.reduce((total, { items }) => total + Math.max(1, Math.ceil(items.length / columns)), 0);
    return lines * (tile.height + LINE) > LABEL_WIDTH + columns * (tile.width + LINE);
  };
  let columns = fewest;
  while (columns < most && isTooTall(columns)) columns += 1;
  return columns;
}
