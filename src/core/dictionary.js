/** Valid-guess dictionary. Built from newline-separated word lists, one per length. */
export function createDictionary() {
  const sets = new Map();
  return {
    add(length, text) {
      const set = new Set(
        text.split(/\r?\n/).map((w) => w.trim().toLowerCase()).filter((w) => w.length === length),
      );
      sets.set(length, set);
    },
    addWords(words) {
      for (const w of words) {
        const word = w.toLowerCase();
        if (!sets.has(word.length)) sets.set(word.length, new Set());
        sets.get(word.length).add(word);
      }
    },
    hasLength: (length) => sets.has(length),
    has: (word) => Boolean(sets.get(word.length)?.has(word.toLowerCase())),
  };
}
