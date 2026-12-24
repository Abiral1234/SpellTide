// Works out the opening-word advice on /strategy/ from the game's own data: npm run openers
// For every length it scores candidate openers against all answers in the puzzle bank and reports
// totals only, so it never reveals an upcoming answer.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { evaluateGuess } from '../src/core/evaluate.js';

const read = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
const answers = JSON.parse(read('../src/data/answers.json')).map((a) => a.word);
/** The openers recommended on /strategy/. The best follow-ups are worked out for these. */
const OPENERS = { 4: 'sale', 5: 'raise', 6: 'senior', 7: 'parties' };
const code = (e) => e.reduce((n, s) => n * 3 + (s === 'hit' ? 2 : s === 'near' ? 1 : 0), 0);

for (const len of [4, 5, 6, 7]) {
  const words = read(`../public/words/${len}.txt`).split(/\s+/).filter(Boolean);
  const targets = answers.filter((w) => w.length === len);
  const share = {};
  for (const w of targets) for (const ch of new Set(w)) share[ch] = (share[ch] ?? 0) + 1;
  const letters = Object.entries(share).sort((a, b) => b[1] - a[1]).slice(0, 10)
    .map(([ch, n]) => `${ch.toUpperCase()} ${Math.round((100 * n) / targets.length)}%`).join('  ');
  const reach = (w) => [...new Set(w)].reduce((n, ch) => n + (share[ch] ?? 0), 0);
  const candidates = [...words].sort((a, b) => reach(b) - reach(a)).slice(0, 160);
  const rows = candidates.map((guess) => {
    const groups = new Map();
    for (const w of words) { const k = code(evaluateGuess(guess, w)); groups.set(k, (groups.get(k) ?? 0) + 1); }
    let left = 0, marks = 0, blank = 0;
    for (const t of targets) {
      const e = evaluateGuess(guess, t);
      const m = e.filter((s) => s !== 'miss').length;
      left += groups.get(code(e)); marks += m; blank += m === 0;
    }
    return { guess, left: Math.round(left / targets.length), marks: (marks / targets.length).toFixed(2), blank: `${Math.round((100 * blank) / targets.length)}%` };
  }).sort((a, b) => a.left - b.left);
  console.log(`\n${len} letters: ${targets.length} answers, ${words.length} allowed guesses\nMost common letters: ${letters}`);
  console.log(rows.slice(0, 30).map((r) => `${r.guess} ${r.left} (no match ${r.blank})`).join(', '));

  // Second words: what's still possible, on average, after the recommended opener and each follow-up.
  const first = OPENERS[len];
  const firstCode = new Map(words.map((w) => [w, code(evaluateGuess(first, w))]));
  const fresh = (w) => [...new Set(w)].reduce((n, ch) => n + (first.includes(ch) ? 0 : share[ch] ?? 0), 0);
  const seconds = [...words].sort((a, b) => fresh(b) - fresh(a)).slice(0, 160).map((guess) => {
    const both = (w) => firstCode.get(w) * 3 ** len + code(evaluateGuess(guess, w));
    const groups = new Map();
    for (const w of words) { const k = both(w); groups.set(k, (groups.get(k) ?? 0) + 1); }
    return { guess, left: targets.reduce((n, t) => n + groups.get(both(t)), 0) / targets.length };
  }).sort((a, b) => a.left - b.left);
  console.log(`After ${first}: ${seconds.slice(0, 60).map((r) => `${r.guess} ${r.left.toFixed(1)}`).join(', ')}`);
}
