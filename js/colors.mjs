// Couleurs des tiers.

export const DEFAULT_COLORS = ['#d6336c', '#f08c2e', '#f2c230', '#4fb286', '#4c8bd6', '#8a6fd1', '#8b95a1'];

// Choisit un texte noir ou blanc, selon ce qui se lit le mieux sur la couleur de fond.
// Formule de luminance des règles d'accessibilité WCAG ; 0.179 est le point où noir et blanc se valent.
export function readableTextColor(hexColor) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.179 ? '#000000' : '#ffffff';
}
