import { addDays, daysBetween } from './date.js';
import { isDaily, isFinished, scoreOf } from './game.js';

/**
 * Stats are derived from saved game records every time, so they can never
 * drift out of sync with what was actually played.
 * @param {Record<string, object>} records keyed by date
 */
export function computeStats(records, today, maxGuesses) {
  const daily = Object.values(records)
    .filter((r) => isDaily(r) && isFinished(r))
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  const wins = daily.filter((r) => r.status === 'won');
  const distribution = Array.from({ length: maxGuesses }, () => 0);
  for (const r of wins) distribution[r.guesses.length - 1]++;

  // Longest run of consecutive daily wins.
  let maxStreak = 0;
  let run = 0;
  let prev = null;
  for (const r of daily) {
    if (r.status !== 'won') { run = 0; prev = null; continue; }
    run = prev && daysBetween(prev, r.date) === 1 ? run + 1 : 1;
    prev = r.date;
    maxStreak = Math.max(maxStreak, run);
  }

  // Current streak: counts back from today (if won) or yesterday (if today is unplayed).
  const won = (date) => {
    const r = records[date];
    return Boolean(r && isDaily(r) && r.status === 'won');
  };
  let currentStreak = 0;
  const todayRecord = records[today];
  if (!(todayRecord && isDaily(todayRecord) && todayRecord.status === 'lost')) {
    let day = won(today) ? today : addDays(today, -1);
    while (won(day)) { currentStreak++; day = addDays(day, -1); }
  }

  const avgScore = wins.length ? wins.reduce((s, r) => s + scoreOf(r), 0) / wins.length : null;

  return {
    played: daily.length,
    wins: wins.length,
    winRate: daily.length ? Math.round((wins.length / daily.length) * 100) : 0,
    currentStreak,
    maxStreak,
    distribution,
    avgScore,
  };
}
