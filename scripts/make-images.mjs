// Generates the favicon, PWA/Apple icons, logo files and the 1200×630 link-preview image.
// Re-run (npm run images) after changing the mark (src/ui/brand.js) or renaming the game.
// Text is converted to outlines with opentype.js from the bundled Fredoka fonts
// (scripts/fonts, SIL Open Font License), so output never depends on installed fonts.
import sharp from 'sharp';
import opentype from 'opentype.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GAME_NAME, TAGLINE, WORD_LENGTH_BY_WEEKDAY, MAX_CLUES } from '../src/config.js';
import { BRAND, markSvg } from '../src/ui/brand.js';
import { evaluateGuess } from '../src/core/evaluate.js';

const out = (f) => fileURLToPath(new URL(`../public/${f}`, import.meta.url));
const font = (f) => opentype.loadSync(fileURLToPath(new URL(`./fonts/${f}`, import.meta.url)));
const FONTS = { bold: font('Fredoka-Bold.ttf'), medium: font('Fredoka-Medium.ttf') };
const png = (svg, file, opts) => sharp(Buffer.from(svg), opts).png().toFile(out(file));

/** Text as an SVG path. anchor: start | middle | end. */
function text(str, { x, y, size, fill, weight = 'bold', anchor = 'start' }) {
  const f = FONTS[weight];
  const w = f.getAdvanceWidth(str, size);
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return { svg: `<path d="${f.getPath(str, x0, y, size).toPathData(2)}" fill="${fill}"/>`, width: w };
}

/** The mark placed at (x, y) with the given size, inside a larger SVG. */
const placeMark = (x, y, size, id = 'st-tile') => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">${
  markSvg({ id }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;

// ── App icons ──
writeFileSync(out('favicon.svg'), markSvg({ size: 64 }));
await png(markSvg({ size: 512 }), 'icon-512.png');
await png(markSvg({ size: 192 }), 'icon-192.png');
await png(markSvg({ size: 512, bleed: true }), 'maskable-512.png');
await png(markSvg({ size: 180, bleed: true }), 'apple-touch-icon.png');

// ── Logo files (public/brand/) for social profiles, AdSense, press ──
mkdirSync(out('brand'), { recursive: true });
writeFileSync(out('brand/logo.svg'), markSvg({ size: 512 }));
await png(markSvg({ size: 1024 }), 'brand/logo-1024.png');
for (const [name, color] of [['wordmark', BRAND.ink], ['wordmark-white', '#ffffff']]) {
  const h = 200, gap = 36, size = 150;
  const t = text(GAME_NAME, { x: h + gap, y: 152, size, fill: color });
  const w = Math.ceil(h + gap + t.width + 8);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${placeMark(0, 0, h)}${t.svg}</svg>`;
  writeFileSync(out(`brand/${name}.svg`), svg);
  await png(svg, `brand/${name}.png`);
}

// ── Link preview (1200×630) ──
const W = 1200, H = 630;
const left = 84;
const title = text(GAME_NAME, { x: left, y: 362, size: 124, fill: BRAND.ink });
const wave = (x, y, width) => {
  const n = Math.max(2, Math.round(width / 44)), seg = width / n;
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) d += ` q${seg / 4} ${i % 2 ? 9 : -9} ${seg / 2} 0 t${seg / 2} 0`;
  return `<path d="${d}" fill="none" stroke="${BRAND.wave}" stroke-width="7" stroke-linecap="round"/>`;
};
const minLen = WORD_LENGTH_BY_WEEKDAY[1], maxLen = WORD_LENGTH_BY_WEEKDAY[0];
let px = left;
const pills = ['New theme daily', `${minLen}–${maxLen} letters`, `${MAX_CLUES} clues`].map((p) => {
  const t = text(p, { x: 0, y: 0, size: 26, fill: BRAND.brass, weight: 'medium' });
  const w = t.width + 44, x = px;
  px += w + 12;
  return `<rect x="${x}" y="500" width="${w}" height="52" rx="26" fill="${BRAND.brassWash}"/>${text(p, { x: x + 22, y: 535, size: 26, fill: BRAND.brass, weight: 'medium' }).svg}`;
}).join('');

// Sample board: a solved puzzle, letters and symbols as in the game.
const answer = 'waves'; // no I: a bare capital I over a ● dot reads as "!"
const guesses = ['shark', 'swell', 'wades', 'waves'];
const tile = 64, gap = 10, rows = 5;
const cardW = 5 * tile + 4 * gap + 64, cardH = rows * tile + (rows - 1) * gap + 128;
const cardX = W - 84 - cardW, cardY = (H - cardH) / 2;
const gx = cardX + 32, gy = cardY + 96;
const symbol = (s, cx, cy, color) => {
  const r = 5.5;
  if (s === 'hit') return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
  const ring = `<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="none" stroke="${color}" stroke-width="2"/>`;
  return s === 'near' ? `${ring}<path d="M${cx} ${cy - r + 1} A${r - 1} ${r - 1} 0 0 0 ${cx} ${cy + r - 1} Z" fill="${color}"/>` : ring;
};
let board = '';
for (let r = 0; r < rows; r++) {
  const g = guesses[r];
  const ev = g ? evaluateGuess(g, answer) : [];
  for (let i = 0; i < 5; i++) {
    const x = gx + i * (tile + gap), y = gy + r * (tile + gap), s = ev[i], rad = tile * 0.22;
    if (!g) { board += `<rect x="${x + 1}" y="${y + 1}" width="${tile - 2}" height="${tile - 2}" rx="${rad}" fill="none" stroke="#d2dee5" stroke-width="2"/>`; continue; }
    const fg = s === 'hit' ? '#ffffff' : s === 'near' ? BRAND.ink : BRAND.drift;
    const sc = s === 'hit' ? '#ffffff' : s === 'near' ? BRAND.coral : BRAND.drift;
    if (s === 'hit') board += `<rect x="${x}" y="${y + 3}" width="${tile}" height="${tile}" rx="${rad}" fill="${BRAND.tileEdge}"/><rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${rad}" fill="${BRAND.teal}"/>`;
    else if (s === 'near') board += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${tile - 3}" height="${tile - 3}" rx="${rad}" fill="${BRAND.coralWash}" stroke="${BRAND.coral}" stroke-width="3" stroke-dasharray="7 5"/>`;
    else board += `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${rad}" fill="${BRAND.miss}"/>`;
    board += text(g[i].toUpperCase(), { x: x + tile / 2, y: y + 36, size: 30, fill: fg, anchor: 'middle' }).svg;
    board += symbol(s, x + tile / 2, y + 51, sc);
  }
}
const cardHead = text('THEME', { x: gx, y: cardY + 44, size: 18, fill: BRAND.drift, weight: 'medium' }).svg
  + text('Ocean', { x: gx, y: cardY + 78, size: 32, fill: BRAND.ink }).svg
  + text('4/7', { x: cardX + cardW - 32, y: cardY + 78, size: 28, fill: BRAND.teal, anchor: 'end' }).svg;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glowA" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 -40) scale(760 420)"><stop offset="0" stop-color="#28c8af" stop-opacity=".28"/><stop offset="1" stop-color="#28c8af" stop-opacity="0"/></radialGradient>
    <radialGradient id="glowB" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1200 680) scale(720 420)"><stop offset="0" stop-color="#ff966e" stop-opacity=".26"/><stop offset="1" stop-color="#ff966e" stop-opacity="0"/></radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#10243a" flood-opacity=".18"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="${BRAND.sea}"/>
  <rect width="${W}" height="${H}" fill="url(#glowA)"/>
  <rect width="${W}" height="${H}" fill="url(#glowB)"/>
  ${placeMark(left, 96, 128)}
  ${title.svg}
  ${wave(left + 4, 400, Math.min(title.width * 0.62, 360))}
  ${text(TAGLINE, { x: left, y: 462, size: 38, fill: BRAND.drift, weight: 'medium' }).svg}
  ${pills}
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="32" fill="#ffffff" filter="url(#shadow)"/>
  ${cardHead}
  ${board}
</svg>`;
await png(og, 'og-image.png');

console.log('Images written to public/ (icons, og-image.png, brand/)');
