// Draws the personalised, spoiler-free result card as a PNG (browser only).
// Letters are never drawn: the grid shows only the feedback, like the share text.
import { HIT, NEAR, evaluateGuess, scoreOf, cheerFor, cardHighlights, formatDateShort, weekdayName } from '../core/index.js';
import { BRAND, MOON, WAVE, TILE } from '../ui/brand.js';

const W = 1080;
const H = 1350;
const C = {
  teal: '#0b8576', tealDeep: '#076457', tealBright: '#1fb39c',
  ink: '#10243a', drift: '#566a7d', sea: '#eef7f7', white: '#ffffff',
  coral: '#c2461f', coralWash: '#ffe5da', miss: '#dbe3e9', brass: '#8a5d00', brassWash: '#fff1c7',
};
const DISPLAY = "'Fredoka', 'Nunito', system-ui, sans-serif";
const BODY = "'Atkinson Hyperlegible Next', system-ui, sans-serif";

async function fontsReady() {
  if (!document.fonts?.load) return;
  try {
    await Promise.all([
      document.fonts.load(`700 80px ${DISPLAY}`),
      document.fonts.load(`600 40px ${DISPLAY}`),
      document.fonts.load(`700 24px ${BODY}`),
    ]);
  } catch { /* fall back to system fonts */ }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
}

function fitText(ctx, text, maxWidth, size, weight, family) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${family}`; s -= 2; } while (ctx.measureText(text).width > maxWidth && s > 20);
}

function spaced(ctx, px) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
}

/** Feedback symbol drawn as a shape: ● filled, ◐ half, ○ ring. */
function drawSymbol(ctx, state, cx, cy, r, color) {
  ctx.lineWidth = Math.max(2, r * 0.32);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (state === HIT) ctx.fill();
  else ctx.stroke();
  if (state === NEAR) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.closePath();
    ctx.fill();
  }
}

/** The Spelltide mark (src/ui/brand.js) at (x, y), size px, with a white outline for teal backgrounds. */
function drawMark(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  roundRect(ctx, 0, 0, 100, 100, TILE.radius); ctx.stroke();
  ctx.fillStyle = BRAND.tileEdge;
  roundRect(ctx, 0, 0, 100, 100, TILE.radius); ctx.fill();
  const g = ctx.createLinearGradient(0, 0, 0, 100);
  g.addColorStop(0, BRAND.tileTop);
  g.addColorStop(1, BRAND.tileBottom);
  ctx.fillStyle = g;
  roundRect(ctx, 0, 0, 100, 100 - TILE.edge, TILE.radius); ctx.fill();
  ctx.strokeStyle = BRAND.moon;
  ctx.fillStyle = BRAND.moon;
  ctx.lineWidth = MOON.width;
  ctx.beginPath(); ctx.arc(MOON.cx, MOON.cy, MOON.r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(MOON.cx, MOON.cy, MOON.r, Math.PI / 2, (Math.PI * 3) / 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = BRAND.wave;
  ctx.lineWidth = WAVE.width;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D(WAVE.d));
  ctx.restore();
}

function drawWave(ctx, cx, y, width, color) {
  ctx.beginPath();
  const amp = 7;
  const step = 22;
  const x0 = cx - width / 2;
  ctx.moveTo(x0, y);
  for (let x = 0; x <= width; x += step / 2) {
    ctx.quadraticCurveTo(x0 + x + step / 4, y + ((x / (step / 2)) % 2 === 0 ? -amp : amp), x0 + x + step / 2, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/**
 * @param {{gameName, url, puzzle, record, maxGuesses, maxClues, streak, maxStreak, streakCounts}} p
 *   streakCounts=false hides the streak (archive replays don't count).
 * @returns {Promise<Blob>}
 */
export async function drawShareCard({ gameName, url, puzzle, record, maxGuesses, maxClues, streak = 0, maxStreak = 0, streakCounts = true }) {
  await fontsReady();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const won = record.status === 'won';
  const unlimited = Boolean(puzzle.unlimited);

  // Background: tide gradient with a few bubbles.
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, C.tealBright);
  bg.addColorStop(1, C.tealDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (const [x, y, r] of [[980, 90, 120], [90, 1290, 150], [1010, 1240, 60], [60, 150, 36], [930, 420, 24]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Header: brand + mode pill.
  drawMark(ctx, 78, 72, 68);
  ctx.fillStyle = C.white;
  ctx.font = `700 56px ${DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(gameName, 166, 106);
  const modeLabel = unlimited ? 'UNLIMITED' : `DAILY #${puzzle.number}`;
  ctx.font = `700 28px ${BODY}`;
  spaced(ctx, 3);
  const pw = ctx.measureText(modeLabel).width + 48;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, W - 80 - pw, 78, pw, 56, 28); ctx.fill();
  ctx.fillStyle = C.white;
  ctx.textAlign = 'center';
  ctx.fillText(modeLabel, W - 80 - pw / 2, 107);
  spaced(ctx, 0);

  // Card.
  const cx = W / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = C.white;
  roundRect(ctx, 60, 180, W - 120, 1020, 48); ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.fillStyle = C.drift;
  ctx.font = `700 24px ${BODY}`;
  spaced(ctx, 4);
  const sub = unlimited ? 'THEME' : `THEME · ${weekdayName(puzzle.date).toUpperCase()}, ${formatDateShort(puzzle.date).toUpperCase()}`;
  ctx.fillText(sub, cx, 252);
  spaced(ctx, 0);

  ctx.fillStyle = C.ink;
  fitText(ctx, puzzle.theme, 820, 88, 700, DISPLAY);
  ctx.fillText(puzzle.theme, cx, 330);
  drawWave(ctx, cx, 392, Math.min(ctx.measureText(puzzle.theme).width, 820) * 0.7, C.coral);

  const cheer = cheerFor(record).text;
  ctx.fillStyle = won ? C.teal : C.coral;
  fitText(ctx, cheer, 820, 50, 600, DISPLAY);
  ctx.fillText(cheer, cx, 462);

  // Feedback grid (played rows only).
  const rows = record.guesses.map((g) => evaluateGuess(g, puzzle.word));
  const len = puzzle.length;
  const gap = 14;
  const top = 520;
  const areaH = 380;
  const tile = Math.min(86, (820 - (len - 1) * gap) / len, (areaH - (rows.length - 1) * gap) / rows.length);
  const gridW = len * tile + (len - 1) * gap;
  const gy = top + (areaH - (rows.length * tile + (rows.length - 1) * gap)) / 2;
  rows.forEach((ev, r) => {
    ev.forEach((s, i) => {
      const x = cx - gridW / 2 + i * (tile + gap);
      const y = gy + r * (tile + gap);
      const rad = tile * 0.22;
      if (s === HIT) {
        ctx.fillStyle = C.tealDeep; roundRect(ctx, x, y + 4, tile, tile, rad); ctx.fill();
        ctx.fillStyle = C.teal; roundRect(ctx, x, y, tile, tile, rad); ctx.fill();
        drawSymbol(ctx, s, x + tile / 2, y + tile / 2, tile * 0.17, C.white);
      } else if (s === NEAR) {
        ctx.fillStyle = C.coralWash; roundRect(ctx, x, y, tile, tile, rad); ctx.fill();
        ctx.setLineDash([tile * 0.12, tile * 0.08]);
        ctx.lineWidth = 4; ctx.strokeStyle = C.coral; roundRect(ctx, x + 2, y + 2, tile - 4, tile - 4, rad); ctx.stroke();
        ctx.setLineDash([]);
        drawSymbol(ctx, s, x + tile / 2, y + tile / 2, tile * 0.17, C.coral);
      } else {
        ctx.fillStyle = C.miss; roundRect(ctx, x, y, tile, tile, rad); ctx.fill();
        drawSymbol(ctx, s, x + tile / 2, y + tile / 2, tile * 0.15, C.drift);
      }
    });
  });

  // Stat boxes.
  const stats = [
    { label: 'SCORE', value: won ? String(scoreOf(record)) : 'X' },
    { label: 'GUESSES', value: `${won ? record.guesses.length : 'X'}/${maxGuesses}` },
    { label: 'CLUES', value: `${record.clues}/${maxClues}` },
    { label: unlimited ? 'WIN STREAK' : 'STREAK', value: streakCounts ? String(streak) : '–' },
  ];
  const bw = (820 - 3 * 20) / 4;
  stats.forEach((s, i) => {
    const x = 130 + i * (bw + 20);
    ctx.fillStyle = C.sea;
    roundRect(ctx, x, 940, bw, 128, 26); ctx.fill();
    ctx.fillStyle = C.teal;
    ctx.font = `700 54px ${DISPLAY}`;
    ctx.fillText(s.value, x + bw / 2, 990);
    ctx.fillStyle = C.drift;
    ctx.font = `700 20px ${BODY}`;
    spaced(ctx, 2);
    ctx.fillText(s.label, x + bw / 2, 1040);
    spaced(ctx, 0);
  });

  // Highlight badges.
  const badges = cardHighlights({ record, unlimited, streak: streakCounts ? streak : 0, maxStreak: streakCounts ? maxStreak : 0 });
  ctx.font = `600 32px ${DISPLAY}`;
  const widths = badges.map((b) => ctx.measureText(`★ ${b}`).width + 48);
  const total = widths.reduce((a, b) => a + b, 0) + (badges.length - 1) * 16;
  let bx = cx - total / 2;
  badges.forEach((b, i) => {
    ctx.fillStyle = C.brassWash;
    roundRect(ctx, bx, 1100, widths[i], 62, 31); ctx.fill();
    ctx.fillStyle = C.brass;
    ctx.fillText(`★ ${b}`, bx + widths[i] / 2, 1132);
    bx += widths[i] + 16;
  });

  // Footer call to action.
  ctx.fillStyle = C.white;
  ctx.font = `600 34px ${DISPLAY}`;
  ctx.fillText(won ? 'Can you beat my score?' : 'Your turn!', cx, 1258);
  ctx.font = `700 26px ${BODY}`;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(url, cx, 1302);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'));
}

export function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/**
 * Native share sheet with the image where supported (phones), otherwise
 * copies the image to the clipboard, otherwise downloads it.
 * @returns {Promise<'shared'|'cancelled'|'copied'|'downloaded'>}
 */
export async function shareImage(blob, { filename, title, text }) {
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    if (window.ClipboardItem && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return 'copied';
    }
  } catch { /* fall through to download */ }
  downloadBlob(blob, filename);
  return 'downloaded';
}
