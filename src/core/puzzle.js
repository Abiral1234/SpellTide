import { daysBetween, addDays, weekdayOf } from './date.js';

/**
 * Wraps the answers list ({date, theme, word, clues[3], fact}).
 * After the list runs out, puzzles repeat on a 364-day cycle, which keeps
 * every weekday's word length intact.
 */
export function createPuzzleBook(entries, { startDate, lengthByWeekday }) {
  const sorted = [...entries].sort((x, y) => (x.date < y.date ? -1 : 1));
  const byDate = new Map(sorted.map((e) => [e.date, e]));
  const CYCLE = 364;

  function numberFor(dateKey) {
    return daysBetween(startDate, dateKey) + 1;
  }

  function get(dateKey) {
    let entry = byDate.get(dateKey);
    if (!entry) {
      const offset = daysBetween(startDate, dateKey);
      entry = sorted[((offset % CYCLE) + CYCLE) % CYCLE];
    }
    const word = entry.word.toLowerCase();
    return {
      date: dateKey,
      number: numberFor(dateKey),
      theme: entry.theme,
      word,
      length: word.length,
      clues: entry.clues,
      fact: entry.fact,
      expectedLength: lengthByWeekday[weekdayOf(dateKey)],
    };
  }

  /** Dates from puzzle #1 up to (not including) today, newest first. */
  function pastDates(todayKey) {
    const out = [];
    for (let k = addDays(todayKey, -1); daysBetween(startDate, k) >= 0; k = addDays(k, -1)) out.push(k);
    return out;
  }

  return { numberFor, get, pastDates, size: sorted.length };
}
