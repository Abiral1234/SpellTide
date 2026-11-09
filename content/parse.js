import { THEMES, PINNED } from './themes.js';

/** Parses content/themes.js into a flat list of {theme, word, clues, fact}. */
export function loadEntries() {
  const entries = [];
  for (const [theme, block] of Object.entries(THEMES)) {
    for (const line of block.split('\n').map((l) => l.trim()).filter(Boolean)) {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length !== 5) throw new Error(`[${theme}] expected 5 fields: ${line}`);
      const [word, c1, c2, c3, fact] = parts;
      entries.push({ theme, word: word.toLowerCase(), clues: [c1, c2, c3], fact });
    }
  }
  return entries;
}

export { PINNED };
