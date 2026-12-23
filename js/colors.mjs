// Tier colors.

// The usual tier list scale, from red to green, then further hues for added tiers.
export const DEFAULT_COLORS = [
  '#f4736c', '#f9ad66', '#f8d268', '#f2ee6d', '#a9e070',
  '#6fd69a', '#69cfe0', '#7ba6f7', '#b78df2', '#f08cc4',
];

// Picks black or white text, whichever reads best on the background color.
// Luminance formula from the WCAG accessibility guidelines; at 0.179, black and white are equally readable.
export function readableTextColor(hexColor) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.179 ? '#000000' : '#ffffff';
}
