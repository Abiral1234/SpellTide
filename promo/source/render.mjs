// Renders the Spelltide promo frame by frame. The real game runs in an iframe on a virtual
// clock (timers, Date and CSS animations are stepped manually), so every frame is exact.
//   node render.mjs                 full render to frames/
//   node render.mjs --stills 5,8.2  only save the listed seconds to stills/
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const APP = process.env.APP_URL || 'http://localhost:5199/?date=2026-11-07#daily';
const FPS = 30, DT = 1000 / FPS;
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const stills = arg('--stills')?.split(',').map(Number);
const outDir = path.join(DIR, stills ? 'stills' : 'frames');
fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });

// static server for the composition page
const MIME = { '.html': 'text/html', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const f = path.join(DIR, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(DIR) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
}).listen(5198);

const VIRTUAL_CLOCK = () => {
  if (window.__tick) return;
  let now = 0, id = 1, rafs = new Map();
  const base = new Date(2026, 10, 7, 9, 41, 0).getTime();
  const timers = new Map();
  const RealDate = Date;
  window.__realTimeout = window.setTimeout.bind(window);
  window.setTimeout = (fn, d = 0, ...a) => { const i = id++; timers.set(i, { t: now + Math.max(0, +d || 0), fn, a }); return i; };
  window.setInterval = (fn, d = 0, ...a) => { const i = id++; const every = Math.max(1, +d || 0); timers.set(i, { t: now + every, fn, a, every }); return i; };
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  window.requestAnimationFrame = (fn) => { const i = id++; rafs.set(i, fn); return i; };
  window.cancelAnimationFrame = (i) => { rafs.delete(i); };
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(base + now); }
    static now() { return base + now; }
  }
  window.Date = FakeDate;
  performance.now = () => now;
  let seed = 20261107; // deterministic Math.random (unlimited puzzle pick, bubbles)
  Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  window.__tick = (dt) => {
    const target = now + dt;
    for (let guard = 0; guard < 5000; guard++) {
      let pick = null, pid = 0;
      for (const [i, t] of timers) if (t.t <= target && (!pick || t.t < pick.t)) { pick = t; pid = i; }
      if (!pick) break;
      now = Math.max(now, pick.t);
      if (pick.every) pick.t += pick.every; else timers.delete(pid);
      try { typeof pick.fn === 'function' && pick.fn(...pick.a); } catch (e) { console.error(e); }
    }
    now = target;
    const r = rafs; rafs = new Map();
    for (const fn of r.values()) { try { fn(now); } catch (e) { console.error(e); } }
  };
  const vt = new WeakMap();
  window.__anim = (dt) => {
    for (const an of document.getAnimations()) {
      try {
        if (!vt.has(an)) { an.pause(); an.currentTime = 0; vt.set(an, 0); continue; }
        const v = vt.get(an);
        if (v === Infinity) continue;
        const next = v + dt, end = an.effect?.getComputedTiming().endTime ?? 0;
        if (next >= end) { vt.set(an, Infinity); an.finish(); } else { vt.set(an, next); an.currentTime = next; }
      } catch (e) { /* animation went away */ }
    }
  };
};

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--hide-scrollbars', '--disable-features=IsolateOrigins,site-per-process', '--force-color-profile=srgb', '--font-render-hinting=none'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
await page.setRequestInterception(true);
page.on('request', (r) => (/umami|googlesyndication|goatcounter|plausible|doubleclick/.test(r.url()) ? r.abort() : r.continue()));
page.on('console', (m) => m.type() === 'error' && console.log('[page]', m.text().slice(0, 200)));
await page.evaluateOnNewDocument(VIRTUAL_CLOCK);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('http://localhost:5198/promo.html', { waitUntil: 'load' });
await page.evaluate((u) => { document.getElementById('app').src = u; }, APP);
let app;
for (let i = 0; i < 100 && !app; i++) { await sleep(100); app = page.frames().find((f) => f.url().includes('localhost:5199')); }
// let the app boot: pump virtual time alongside real time until the keyboard exists
for (let i = 0; i < 150; i++) {
  await sleep(40);
  const ok = await app.evaluate(() => { window.__tick?.(40); return !!window.__tick && document.querySelectorAll('button.key').length > 20 && document.fonts.status === 'loaded'; }).catch(() => false);
  if (ok && i > 25) break;
}
await page.evaluate(() => document.fonts.ready);
await sleep(300);

// ── script of user actions (seconds) ──────────────────────────
const events = [];        // for the soundtrack
const actions = [];       // {t, run}
const KEY = (ch) => (ch === 'enter' ? 'button.key-enter' : `KEY:${ch}`);
async function point(sel) {
  const r = await app.evaluate((sel) => {
    const el = sel.startsWith('KEY:')
      ? [...document.querySelectorAll('button.key')].find((b) => !b.classList.contains('key-wide') && b.textContent.trim().toUpperCase().startsWith(sel.slice(4).toUpperCase()))
      : sel.startsWith('TEXT:') ? [...document.querySelectorAll('button,a')].find((b) => b.offsetParent && b.textContent.includes(sel.slice(5)))
      : [...document.querySelectorAll(sel)].find((b) => b.offsetParent || b.closest('dialog[open]'));
    if (!el) return null;
    const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, sel);
  if (!r) throw new Error('no element for ' + sel);
  return page.evaluate((p) => window.appToStage(p.x, p.y), r);
}
function tap(t, sel, kind = 'tap') {
  actions.push({ t, run: async () => { const p = await point(sel); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.evaluate((p, t) => window.addTap(p.x, p.y, t), p, t); } });
  actions.push({ t: t + 0.07, run: async () => { await page.mouse.up(); await page.mouse.move(1070, 1910); } });
  events.push({ t, kind });
}
function typeWord(t, word, gap = 0.17) {
  [...word].forEach((ch, i) => tap(t + i * gap, KEY(ch)));
  const te = t + word.length * gap + 0.22;
  tap(te, KEY('enter'), 'enter');
  [...word].forEach((_, i) => events.push({ t: te + 0.1 + i * 0.09, kind: 'flip', i }));
  return te;
}
typeWord(6.3, 'rocket');
typeWord(9.1, 'planet');
tap(13.25, '.clue-cta', 'clue');
tap(14.35, '.clue-more', 'clue');
const tWin = typeWord(15.85, 'galaxy');
events.push({ t: tWin + 0.1 + 0.6, kind: 'win' });
events.push({ t: tWin + 0.1 + 6 * 0.09 + 1.9, kind: 'modal' });
// scroll the results sheet to the share card
const SCROLL = [-2, -1]; // unused: the camera zooms on the card instead
tap(23.55, 'dialog[open] .icon-btn', 'tap');
tap(24.35, 'TEXT:Unlimited', 'tap');
events.push({ t: 2.9, kind: 'whoosh' }, { t: 3.3, kind: 'rise' }, { t: 26.2, kind: 'whoosh' }, { t: 30.2, kind: 'whoosh' }, { t: 31.1, kind: 'logo' });
actions.sort((a, b) => a.t - b.t);

const END = await page.evaluate(() => window.TL.end);
const total = Math.round(END * FPS);
const stillFrames = stills && new Set(stills.map((s) => Math.round(s * FPS)));
const t0 = Date.now();
let ai = 0, scrollMax = null;
for (let f = 0; f < total; f++) {
  const t = f / FPS;
  while (ai < actions.length && actions[ai].t <= t + 1e-6) { await actions[ai++].run(); await sleep(12); }
  await app.evaluate((dt) => window.__tick(dt), DT);
  await sleep(14); // let React commit and images decode in real time
  if (t >= SCROLL[0] && t <= SCROLL[1] + 0.05) {
    await app.evaluate((k) => {
      const d = document.querySelector('dialog[open]'); if (!d) return;
      const sc = [d, ...d.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY));
      const card = d.querySelector('.card-preview'); if (!sc || !card) return;
      if (sc.__to == null) sc.__to = Math.max(0, card.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 64);
      const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      sc.scrollTop = sc.__to * e;
    }, Math.min(1, (t - SCROLL[0]) / (SCROLL[1] - SCROLL[0])));
  }
  await app.evaluate((dt) => window.__anim(dt), DT);
  await page.evaluate((t) => window.render(t), t);
  if (!stills || stillFrames.has(f)) {
    const name = stills ? `s_${t.toFixed(2)}.png` : `f_${String(f).padStart(5, '0')}.png`;
    await page.screenshot({ path: path.join(outDir, name), type: 'png', optimizeForSpeed: true });
  }
  if (f % 90 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
fs.writeFileSync(path.join(DIR, 'events.json'), JSON.stringify({ fps: FPS, duration: END, events: events.sort((a, b) => a.t - b.t) }, null, 1));
await browser.close(); server.close();
console.log('done', outDir);
