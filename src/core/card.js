// What a result says about the player: the cheer and the highlight badges
// shown on the share card and in toasts. Pure data, no drawing.
import { scoreOf } from './game.js';

/** A cheer for each winning guess count (1 = first try). */
export const CHEERS = [
  { text: 'Tidal wave of genius!', emoji: '🌊' },
  { text: 'Making waves!', emoji: '🏄' },
  { text: 'Splash hit!', emoji: '💦' },
  { text: 'Smooth sailing', emoji: '⛵' },
  { text: 'Riding the tide', emoji: '🐚' },
  { text: 'Land ho!', emoji: '🏝️' },
  { text: 'Phew, just in time!', emoji: '🛟' },
];
export const LOST_CHEER = { text: 'The tide went out', emoji: '🌙' };

export function cheerFor(record) {
  if (record.status !== 'won') return LOST_CHEER;
  return CHEERS[record.guesses.length - 1] ?? CHEERS.at(-1);
}

/**
 * Up to three short achievements for the share card, most impressive first.
 * @param {{record, unlimited?: boolean, streak?: number, maxStreak?: number}} p
 */
export function cardHighlights({ record, unlimited = false, streak = 0, maxStreak = 0 }) {
  const out = [];
  if (record.status !== 'won') {
    out.push(unlimited ? 'Back for another round' : 'Back tomorrow');
    return out;
  }
  if (record.guesses.length === 1) out.push('First try!');
  if (record.clues === 0) out.push('No clues needed');
  if (streak >= 2) {
    out.push(unlimited ? `${streak} wins in a row` : `${streak}-day streak`);
    if (streak >= 3 && streak === maxStreak) out.push('Best streak yet');
  }
  if (scoreOf(record) <= 3 && record.guesses.length > 1) out.push(`Score ${scoreOf(record)}`);
  if (!out.length) out.push('Solved it');
  return out.slice(0, 3);
}
