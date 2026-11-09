// Sanity-checks answers.json and the word lists before every build.
import { readFileSync } from 'node:fs';
import { START_DATE, WORD_LENGTH_BY_WEEKDAY, MAX_CLUES } from '../src/config.js';
import { addDays, weekdayOf } from '../src/core/date.js';

const answers = JSON.parse(readFileSync(new URL('../src/data/answers.json', import.meta.url), 'utf8'));
const words = {};
for (const n of [4, 5, 6, 7]) {
  words[n] = new Set(readFileSync(new URL(`../public/words/${n}.txt`, import.meta.url), 'utf8').split('\n'));
}
const errors = [];
const seen = new Set();
answers.forEach((a, i) => {
  const where = `#${i + 1} ${a.date} ${a.word}`;
  if (a.date !== addDays(START_DATE, i)) errors.push(`${where}: expected date ${addDays(START_DATE, i)}`);
  const len = WORD_LENGTH_BY_WEEKDAY[weekdayOf(a.date)];
  if (a.word.length !== len) errors.push(`${where}: needs ${len} letters`);
  if (!/^[a-z]+$/.test(a.word)) errors.push(`${where}: letters a-z only`);
  if (seen.has(a.word)) errors.push(`${where}: duplicate answer`);
  seen.add(a.word);
  if (!words[a.word.length]?.has(a.word)) errors.push(`${where}: not in valid-guess list (run npm run words)`);
  if (!a.theme) errors.push(`${where}: missing theme`);
  if (!Array.isArray(a.clues) || a.clues.length !== MAX_CLUES || a.clues.some((c) => !c)) errors.push(`${where}: needs ${MAX_CLUES} clues`);
  a.clues?.forEach((c) => { if (c.toLowerCase().includes(a.word)) errors.push(`${where}: clue gives away the answer: "${c}"`); });
  if (!a.fact || a.fact.length < 20) errors.push(`${where}: missing fun fact`);
});
if (answers.length < 365) errors.push(`Only ${answers.length} puzzles; need 365`);
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n✗ ${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`✓ ${answers.length} puzzles valid (${answers[0].date} → ${answers.at(-1).date})`);
