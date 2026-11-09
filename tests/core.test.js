import { describe, it, expect } from 'vitest';
import {
  evaluateGuess, toSymbols, letterStates, createPuzzleBook, newRecord, submitGuess, revealClue,
  scoreOf, computeStats, buildShareText, retentionEvents, daysBetween, addDays, weekdayOf,
  upcomingDailyWords, pickUnlimited, unlimitedPuzzle, recordUnlimitedResult, summarizeUnlimited, newUnlimitedStats,
  cheerFor, cardHighlights,
} from '../src/core/index.js';
import answers from '../src/data/answers.json';
import { START_DATE, WORD_LENGTH_BY_WEEKDAY } from '../src/config.js';

const book = createPuzzleBook(answers, { startDate: START_DATE, lengthByWeekday: WORD_LENGTH_BY_WEEKDAY });

describe('evaluateGuess', () => {
  it('marks hits, nears and misses', () => {
    expect(toSymbols(evaluateGuess('tied', 'tide'))).toBe('●●◐◐');
  });
  it('handles repeated letters without double counting', () => {
    expect(toSymbols(evaluateGuess('reef', 'tide'))).toBe('○◐○○');
    expect(toSymbols(evaluateGuess('eerie', 'there'))).toBe('◐○◐○●');
    expect(toSymbols(evaluateGuess('llama', 'hello'))).toBe('◐◐○○○');
  });
  it('keyboard keeps the best state per letter', () => {
    const s = letterStates(['reef', 'tide'], 'tide');
    expect(s.t).toBe('hit'); expect(s.r).toBe('miss'); expect(s.e).toBe('hit');
  });
});

describe('dates and puzzle book', () => {
  it('does DST-safe day math', () => {
    expect(daysBetween('2027-03-13', '2027-03-15')).toBe(2);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('numbers puzzles from START_DATE and matches weekday lengths', () => {
    expect(book.get(START_DATE).number).toBe(1);
    for (let i = 0; i < 800; i += 37) {
      const d = addDays(START_DATE, i);
      const p = book.get(d);
      expect(p.length).toBe(WORD_LENGTH_BY_WEEKDAY[weekdayOf(d)]);
    }
  });
});

describe('game flow', () => {
  const puzzle = { word: 'tide', length: 4 };
  const opts = { isWord: (w) => ['tied', 'reef', 'tide', 'ride', 'hide', 'side', 'wide', 'bide', 'aide'].includes(w), today: '2026-11-09', maxGuesses: 7 };
  it('rejects bad guesses', () => {
    const r = newRecord('2026-11-09');
    expect(submitGuess(r, puzzle, 'ti', opts).error).toBe('length');
    expect(submitGuess(r, puzzle, 'zzzz', opts).error).toBe('not-word');
    const r1 = submitGuess(r, puzzle, 'tied', opts).record;
    expect(submitGuess(r1, puzzle, 'tied', opts).error).toBe('repeat');
  });
  it('wins and scores guesses + clues', () => {
    let r = newRecord('2026-11-09');
    r = revealClue(r, { today: '2026-11-09', maxClues: 3 });
    r = submitGuess(r, puzzle, 'tied', opts).record;
    r = submitGuess(r, puzzle, 'tide', opts).record;
    expect(r.status).toBe('won');
    expect(scoreOf(r)).toBe(3);
    expect(revealClue(r, { today: '2026-11-09', maxClues: 3 })).toBe(r);
  });
  it('loses after 7 wrong guesses', () => {
    let r = newRecord('2026-11-09');
    for (const g of ['tied', 'reef', 'ride', 'hide', 'side', 'wide', 'bide']) r = submitGuess(r, puzzle, g, opts).record;
    expect(r.status).toBe('lost');
  });
});

describe('stats and streaks', () => {
  const won = (date, n = 3, startedOn = date) => ({ date, guesses: Array(n).fill('x'), clues: 0, status: 'won', startedOn, finishedOn: date });
  it('counts current and best streaks from daily wins only', () => {
    const records = {
      '2026-11-07': won('2026-11-07'),
      '2026-11-08': won('2026-11-08'),
      '2026-11-10': won('2026-11-10'),
      '2026-11-11': won('2026-11-11', 4),
      '2026-11-12': won('2026-11-12', 2, '2026-11-20'), // archive play, ignored
    };
    const s = computeStats(records, '2026-11-12', 7);
    expect(s.currentStreak).toBe(2); // today unplayed → counts 10th, 11th
    expect(s.maxStreak).toBe(2);
    expect(s.played).toBe(4);
    expect(s.distribution[2]).toBe(3);
  });
  it('resets the streak after a loss today', () => {
    const records = { '2026-11-07': won('2026-11-07'), '2026-11-08': { ...won('2026-11-08'), status: 'lost' } };
    expect(computeStats(records, '2026-11-08', 7).currentStreak).toBe(0);
  });
  it('breaks the streak after a missed day', () => {
    expect(computeStats({ '2026-11-07': won('2026-11-07') }, '2026-11-09', 7).currentStreak).toBe(0);
  });
});

describe('share text', () => {
  it('is spoiler-free and matches the format', () => {
    const puzzle = { number: 42, theme: 'Space', word: 'moon' };
    const record = { guesses: ['star', 'noon', 'moon'], clues: 1, status: 'won' };
    expect(buildShareText({ gameName: 'Spelltide', puzzle, record, maxGuesses: 7 })).toBe(
      'Spelltide #42 · Space · 3/7 · 1 clue\n○○○○\n○●●●\n●●●●',
    );
  });
  it('labels unlimited games without a puzzle number', () => {
    const puzzle = unlimitedPuzzle({ word: 'MOON', theme: 'Space', clues: [], fact: '' }, 9);
    const record = { guesses: ['moon'], clues: 0, status: 'won' };
    expect(buildShareText({ gameName: 'Spelltide', puzzle, record, maxGuesses: 7 })).toBe(
      'Spelltide Unlimited · Space · 1/7 · no clues\n●●●●',
    );
  });
});

describe('unlimited mode', () => {
  it('never picks an upcoming daily answer', () => {
    const today = '2026-11-08';
    const exclude = upcomingDailyWords(book, today, 30);
    expect(exclude.has(book.get(today).word)).toBe(true);
    expect(exclude.has(book.get(addDays(today, 30)).word)).toBe(true);
    for (let i = 0; i < 300; i++) {
      const e = pickUnlimited(answers, { exclude });
      expect(exclude.has(e.word)).toBe(false);
    }
  });
  it('avoids recent words while others remain, then falls back', () => {
    const entries = ['moon', 'star', 'nova'].map((word) => ({ word, theme: 'Space', clues: [], fact: '' }));
    const exclude = new Set(['star']);
    expect(pickUnlimited(entries, { exclude, recent: ['moon'], random: () => 0.99 }).word).toBe('nova');
    expect(['moon', 'nova']).toContain(pickUnlimited(entries, { exclude, recent: ['moon', 'nova'] }).word);
    expect(pickUnlimited(entries, { exclude: new Set(['moon', 'star', 'nova']) })).toBeTruthy();
  });
  it('keeps its own stats and win streak', () => {
    const won = (n, clues = 0) => ({ guesses: Array(n).fill('x'), clues, status: 'won' });
    let s = newUnlimitedStats(7);
    s = recordUnlimitedResult(s, won(3, 1), 7);
    s = recordUnlimitedResult(s, won(2), 7);
    s = recordUnlimitedResult(s, { guesses: Array(7).fill('x'), clues: 0, status: 'lost' }, 7);
    s = recordUnlimitedResult(s, won(4), 7);
    s = recordUnlimitedResult(s, { guesses: ['x'], clues: 0, status: 'playing' }, 7); // ignored
    const sum = summarizeUnlimited(s, 7);
    expect(sum).toMatchObject({ played: 4, wins: 3, winRate: 75, currentStreak: 1, maxStreak: 2 });
    expect(sum.distribution).toEqual([0, 1, 1, 1, 0, 0, 0]);
    expect(sum.avgScore).toBeCloseTo((4 + 2 + 4) / 3);
  });
});

describe('share card', () => {
  const rec = (n, clues = 0, status = 'won') => ({ guesses: Array(n).fill('x'), clues, status });
  it('cheers by guess count', () => {
    expect(cheerFor(rec(1)).text).toBe('Tidal wave of genius!');
    expect(cheerFor(rec(7)).text).toBe('Phew, just in time!');
    expect(cheerFor(rec(7, 0, 'lost')).text).toBe('The tide went out');
  });
  it('highlights what the player achieved', () => {
    expect(cardHighlights({ record: rec(1), streak: 5, maxStreak: 5 })).toEqual(['First try!', 'No clues needed', '5-day streak']);
    expect(cardHighlights({ record: rec(4, 2), unlimited: true, streak: 3, maxStreak: 3 })).toEqual(['3 wins in a row', 'Best streak yet']);
    expect(cardHighlights({ record: rec(2, 1) })).toEqual(['Score 3']);
    expect(cardHighlights({ record: rec(6, 1) })).toEqual(['Solved it']);
    expect(cardHighlights({ record: rec(7, 0, 'lost') })).toEqual(['Back tomorrow']);
  });
});

describe('retention', () => {
  it('fires first_visit, return_d1 and return_d7 once each', () => {
    let { visits, events } = retentionEvents(null, '2026-11-07');
    expect(events).toEqual(['first_visit']);
    ({ visits, events } = retentionEvents(visits, '2026-11-08'));
    expect(events).toEqual(['return_d1']);
    ({ visits, events } = retentionEvents(visits, '2026-11-08'));
    expect(events).toEqual([]);
    ({ visits, events } = retentionEvents(visits, '2026-11-14'));
    expect(events).toEqual(['return_d7']);
  });
});
