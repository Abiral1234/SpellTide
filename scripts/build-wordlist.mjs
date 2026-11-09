// Builds public/words/{4,5,6,7}.txt — the valid-guess lists — from the
// MIT-licensed an-array-of-english-words package, plus every answer word.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { loadEntries } from '../content/parse.js';

const source = JSON.parse(
  readFileSync(new URL('../node_modules/an-array-of-english-words/index.json', import.meta.url), 'utf8'),
);
const lengths = [4, 5, 6, 7];
const buckets = Object.fromEntries(lengths.map((n) => [n, new Set()]));
for (const w of source) if (/^[a-z]+$/.test(w) && buckets[w.length]) buckets[w.length].add(w);
for (const { word } of loadEntries()) buckets[word.length]?.add(word);

mkdirSync(new URL('../public/words/', import.meta.url), { recursive: true });
for (const n of lengths) {
  const list = [...buckets[n]].sort();
  writeFileSync(new URL(`../public/words/${n}.txt`, import.meta.url), list.join('\n') + '\n');
  console.log(`${n} letters: ${list.length} words`);
}
