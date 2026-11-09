import { evaluateGuess, toSymbols } from './evaluate.js';

export function clueLabel(n) {
  return n === 0 ? 'no clues' : n === 1 ? '1 clue' : `${n} clues`;
}

/** Spoiler-free result, e.g. "Spelltide #42 · Space · 4/7 · 1 clue" + symbol rows.
 *  Unlimited games read "Spelltide Unlimited · Space · …". */
export function buildShareText({ gameName, puzzle, record, maxGuesses, url }) {
  const tries = record.status === 'won' ? record.guesses.length : 'X';
  const title = puzzle.unlimited ? `${gameName} Unlimited` : `${gameName} #${puzzle.number}`;
  const header = `${title} · ${puzzle.theme} · ${tries}/${maxGuesses} · ${clueLabel(record.clues)}`;
  const rows = record.guesses.map((g) => toSymbols(evaluateGuess(g, puzzle.word)));
  return [header, ...rows, ...(url ? [url] : [])].join('\n');
}
