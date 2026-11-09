// The Spelltide mark: a teal game tile (with the raised edge the keys and tiles have)
// holding the ◐ "wrong spot" moon over a coral wave. The moon pulls the tide.
// One definition, used by the app header, the share card and scripts/make-images.mjs.
// Plain JS (no DOM, no JSX) so the Node image script can import it too.

export const BRAND = {
  tileTop: '#22b8a0',
  tileBottom: '#0b8576',
  tileEdge: '#076457',
  moon: '#ffffff',
  wave: '#ff8a63',
  ink: '#10243a',
  drift: '#566a7d',
  sea: '#eef7f7',
  teal: '#0b8576',
  coral: '#c2461f',
  coralWash: '#ffe5da',
  miss: '#dbe3e9',
  brass: '#8a5d00',
  brassWash: '#fff1c7',
};

/** Geometry on a 100×100 grid. */
export const MOON = { cx: 50, cy: 41, r: 19, width: 6.5 };
export const WAVE = { d: 'M19 75 q7.75 -8 15.5 0 t15.5 0 t15.5 0 t15.5 0', width: 7 };
export const TILE = { radius: 24, edge: 6 };

/** Moon + wave, on the 100×100 grid. */
export function markArt() {
  const { cx, cy, r, width } = MOON;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BRAND.moon}" stroke-width="${width}"/>`
    + `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} Z" fill="${BRAND.moon}"/>`
    + `<path d="${WAVE.d}" fill="none" stroke="${BRAND.wave}" stroke-width="${WAVE.width}" stroke-linecap="round"/>`;
}

/**
 * The mark as an SVG string.
 * @param {{size?: number, bleed?: boolean, id?: string}} o
 *   bleed: square, full-bleed background with the art inside the safe zone
 *   (for maskable and Apple touch icons, which the OS crops itself).
 *   id: gradient id, unique per page if the mark appears more than once.
 */
export function markSvg({ size = 100, bleed = false, id = 'st-tile' } = {}) {
  const grad = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BRAND.tileTop}"/><stop offset="1" stop-color="${BRAND.tileBottom}"/></linearGradient></defs>`;
  const body = bleed
    ? `<rect width="100" height="100" fill="url(#${id})"/><g transform="translate(15 13) scale(0.7)">${markArt()}</g>`
    : `<rect width="100" height="100" rx="${TILE.radius}" fill="${BRAND.tileEdge}"/>`
      + `<rect width="100" height="${100 - TILE.edge}" rx="${TILE.radius}" fill="url(#${id})"/>${markArt()}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">${grad}${body}</svg>`;
}
