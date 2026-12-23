// Splits a text into lines, for drawing on a canvas. (On the page, the browser does this by itself.)

// fits(text) tells whether a text is narrow enough for one line.
// If the text needs more than maxLines, the last line ends with "…".
export function wrapText(text, fits, maxLines) {
  const lines = [''];
  const current = () => lines[lines.length - 1];

  // Words, including the hyphens that follow them, and the spaces in between.
  for (const part of text.trim().match(/\s+|[^\s-]+-*|-+/g) ?? []) {
    const word = part.trim();
    if (!word) {
      lines[lines.length - 1] += ' ';
    } else if (fits(current() + word)) {
      lines[lines.length - 1] += word;
    } else {
      if (current()) lines.push('');
      // A word longer than a whole line is cut wherever needed.
      for (const character of fits(word) ? [word] : splitCharacters(word)) {
        if (current() && !fits(current() + character)) lines.push('');
        lines[lines.length - 1] += character;
      }
    }
    if (lines.length > maxLines) return shorten(lines.slice(0, maxLines), fits);
  }
  return lines.map((line) => line.trim());
}

function shorten(lines, fits) {
  const characters = splitCharacters(lines.pop().trim());
  while (characters.length && !fits(`${characters.join('')}…`)) characters.pop();
  return [...lines.map((line) => line.trim()), `${characters.join('').trim()}…`];
}

// An emoji or an accented letter can be made of several characters, which must stay together.
function splitCharacters(text) {
  if (!Intl.Segmenter) return [...text];
  return Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment);
}
