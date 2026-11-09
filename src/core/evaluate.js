// Letter feedback. Symbols carry the meaning; colour is never required.

export const HIT = 'hit';
export const NEAR = 'near';
export const MISS = 'miss';

export const SYMBOLS = { [HIT]: '●', [NEAR]: '◐', [MISS]: '○' };
export const LABELS = { [HIT]: 'right spot', [NEAR]: 'wrong spot', [MISS]: 'not in word' };

const RANK = { [MISS]: 1, [NEAR]: 2, [HIT]: 3 };

/**
 * Compare a guess with the answer. Repeated letters are handled the standard
 * way: exact matches are claimed first, then each remaining answer letter can
 * satisfy at most one "wrong spot" mark.
 * @returns {Array<'hit'|'near'|'miss'>}
 */
export function evaluateGuess(guess, answer) {
  const g = guess.toLowerCase();
  const a = answer.toLowerCase();
  const result = Array(g.length).fill(MISS);
  const remaining = {};

  for (let i = 0; i < a.length; i++) {
    if (g[i] === a[i]) result[i] = HIT;
    else remaining[a[i]] = (remaining[a[i]] || 0) + 1;
  }
  for (let i = 0; i < g.length; i++) {
    if (result[i] === HIT) continue;
    if (remaining[g[i]] > 0) {
      result[i] = NEAR;
      remaining[g[i]]--;
    }
  }
  return result;
}

export function toSymbols(evaluation) {
  return evaluation.map((s) => SYMBOLS[s]).join('');
}

/** Best known state for every letter guessed so far (for the keyboard). */
export function letterStates(guesses, answer) {
  const states = {};
  for (const guess of guesses) {
    const evaluation = evaluateGuess(guess, answer);
    [...guess.toLowerCase()].forEach((ch, i) => {
      const s = evaluation[i];
      if (!states[ch] || RANK[s] > RANK[states[ch]]) states[ch] = s;
    });
  }
  return states;
}

export function describeGuess(guess, evaluation) {
  return [...guess.toUpperCase()].map((ch, i) => `${ch} ${LABELS[evaluation[i]]}`).join(', ');
}
