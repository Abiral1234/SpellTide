// Unlimited mode: random themed puzzles, as many as you like.
// Words come from the same themed bank as the daily calendar, but never one
// that is (or soon will be) a daily answer, so the dailies stay fresh.
import { addDays } from './date.js';
import { isFinished, scoreOf } from './game.js';

/** Answers of the daily puzzles from `today` through `days` days ahead. */
export function upcomingDailyWords(book, today, days) {
  const words = new Set();
  for (let i = 0; i <= days; i++) words.add(book.get(addDays(today, i)).word);
  return words;
}

/**
 * Picks the next unlimited entry. Skips `exclude` (upcoming dailies) always,
 * and `recent` (recently played) while anything else is left.
 * @param {Array<{word, theme, clues, fact}>} entries
 */
export function pickUnlimited(entries, { exclude = new Set(), recent = [], random = Math.random } = {}) {
  const seen = new Set(recent);
  const unique = [...new Map(entries.map((e) => [e.word.toLowerCase(), e])).values()];
  const allowed = unique.filter((e) => !exclude.has(e.word.toLowerCase()));
  const fresh = allowed.filter((e) => !seen.has(e.word.toLowerCase()));
  const pool = fresh.length ? fresh : allowed.length ? allowed : unique;
  return pool[Math.floor(random() * pool.length)];
}

/** Turns a bank entry into the puzzle shape the game uses. */
export function unlimitedPuzzle(entry, number) {
  const word = entry.word.toLowerCase();
  return { date: null, number, unlimited: true, theme: entry.theme, word, length: word.length, clues: entry.clues, fact: entry.fact };
}

export function newUnlimitedStats(maxGuesses) {
  return { played: 0, wins: 0, streak: 0, maxStreak: 0, distribution: Array(maxGuesses).fill(0), scoreSum: 0 };
}

/** Folds one finished unlimited game into the running totals. */
export function recordUnlimitedResult(stats, record, maxGuesses) {
  if (!isFinished(record)) return stats;
  const s = stats ?? newUnlimitedStats(maxGuesses);
  const distribution = [...s.distribution];
  if (record.status === 'won') {
    distribution[record.guesses.length - 1]++;
    const streak = s.streak + 1;
    return {
      ...s, played: s.played + 1, wins: s.wins + 1, streak, maxStreak: Math.max(s.maxStreak, streak),
      distribution, scoreSum: s.scoreSum + scoreOf(record),
    };
  }
  return { ...s, played: s.played + 1, streak: 0, distribution };
}

/** Same shape as computeStats(), so the UI can show either. */
export function summarizeUnlimited(stats, maxGuesses) {
  const s = stats ?? newUnlimitedStats(maxGuesses);
  return {
    played: s.played,
    wins: s.wins,
    winRate: s.played ? Math.round((s.wins / s.played) * 100) : 0,
    currentStreak: s.streak,
    maxStreak: s.maxStreak,
    distribution: s.distribution,
    avgScore: s.wins ? s.scoreSum / s.wins : null,
  };
}
