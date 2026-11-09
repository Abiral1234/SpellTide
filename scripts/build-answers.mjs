// Builds src/data/answers.json: 365 days of {date, theme, word, clues[3], fact}.
// Each date gets a word whose length matches its weekday (config), themes are
// spread so the same theme never repeats within 5 days, and the order is
// deterministic (seeded) so re-running gives the same calendar.
import { writeFileSync, mkdirSync } from 'node:fs';
import { loadEntries, PINNED } from '../content/parse.js';
import { START_DATE, WORD_LENGTH_BY_WEEKDAY } from '../src/config.js';
import { addDays, weekdayOf } from '../src/core/date.js';

const DAYS = 365;
const THEME_GAP = 5;

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = rng(20261107);
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const entries = loadEntries();
const pools = {};
for (const e of shuffle([...entries])) (pools[e.word.length] ??= []).push(e);

const take = (pool, pred) => {
  const i = pool.findIndex(pred);
  return i === -1 ? null : pool.splice(i, 1)[0];
};

const out = [];
for (let i = 0; i < DAYS; i++) {
  const date = addDays(START_DATE, i);
  const len = WORD_LENGTH_BY_WEEKDAY[weekdayOf(date)];
  const pool = pools[len] ?? [];
  const recent = new Set(out.slice(-THEME_GAP).map((e) => e.theme));
  let entry = null;
  if (PINNED[date]) {
    entry = take(pool, (e) => e.word === PINNED[date]);
    if (!entry) throw new Error(`Pinned word "${PINNED[date]}" for ${date} is missing or not ${len} letters`);
  }
  // Keep pinned words for their own day.
  const pinnedWords = new Set(Object.values(PINNED));
  entry ??= take(pool, (e) => !recent.has(e.theme) && !pinnedWords.has(e.word))
    ?? take(pool, (e) => !pinnedWords.has(e.word));
  if (!entry) throw new Error(`Ran out of ${len}-letter words on ${date}. Add more to content/themes.js.`);
  out.push({ date, theme: entry.theme, word: entry.word, clues: entry.clues, fact: entry.fact });
}

mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../src/data/answers.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
const left = Object.entries(pools).map(([n, p]) => `${n}:${p.length}`).join(' ');
console.log(`Wrote ${out.length} puzzles (${out[0].date} → ${out.at(-1).date}). Unused spares: ${left}`);
