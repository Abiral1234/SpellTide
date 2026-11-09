import { evaluateGuess } from './evaluate.js';

/**
 * A game record is plain JSON so it can live in any key-value store.
 * {date, guesses: string[], clues: 0..3, status: 'playing'|'won'|'lost',
 *  startedOn: dateKey|null, finishedOn: dateKey|null}
 * A record only counts toward stats/streaks if it was started on its own
 * puzzle date (i.e. played as the daily puzzle, not from the archive).
 */
export function newRecord(date) {
  return { date, guesses: [], clues: 0, status: 'playing', startedOn: null, finishedOn: null };
}

export const isFinished = (record) => record.status !== 'playing';
export const isDaily = (record) => record.startedOn === record.date;

/** Score = guesses used + clues revealed (lower is better). */
export const scoreOf = (record) => record.guesses.length + record.clues;

/**
 * @returns {{record, error?: 'finished'|'length'|'repeat'|'not-word'}}
 */
export function submitGuess(record, puzzle, rawGuess, { isWord, today, maxGuesses }) {
  const guess = rawGuess.trim().toLowerCase();
  if (isFinished(record)) return { record, error: 'finished' };
  if (guess.length !== puzzle.length || !/^[a-z]+$/.test(guess)) return { record, error: 'length' };
  if (record.guesses.includes(guess)) return { record, error: 'repeat' };
  if (guess !== puzzle.word && !isWord(guess)) return { record, error: 'not-word' };

  const guesses = [...record.guesses, guess];
  const won = guess === puzzle.word;
  const lost = !won && guesses.length >= maxGuesses;
  return {
    record: {
      ...record,
      guesses,
      startedOn: record.startedOn ?? today,
      status: won ? 'won' : lost ? 'lost' : 'playing',
      finishedOn: won || lost ? today : null,
    },
    evaluation: evaluateGuess(guess, puzzle.word),
  };
}

export function revealClue(record, { today, maxClues }) {
  if (isFinished(record) || record.clues >= maxClues) return record;
  return { ...record, clues: record.clues + 1, startedOn: record.startedOn ?? today };
}
