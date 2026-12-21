import { describe, it, expect } from 'vitest';
import { lastPublicDate, publicNumbers, renderIndex, renderPuzzle, fillTemplate, escapeHtml } from '../src/core/pastPuzzles.js';
import { createPuzzleBook } from '../src/core/puzzle.js';

const entries = [
  { date: '2026-11-07', theme: 'Space', word: 'galaxy', clues: ['a', 'b', 'c'], fact: 'Fact 1' },
  { date: '2026-11-08', theme: 'Fish & <Chips>', word: 'apricot', clues: ['x', 'y', 'z'], fact: 'Fact "2"' },
  { date: '2026-11-09', theme: 'City', word: 'mall', clues: ['p', 'q', 'r'], fact: 'Fact 3' },
];
const book = createPuzzleBook(entries, { startDate: '2026-11-07', lengthByWeekday: [7, 4, 4, 5, 5, 6, 6] });
const base = { book, gameName: 'Spelltide', siteUrl: 'https://example.test', startDate: '2026-11-07', maxGuesses: 7 };

describe('lastPublicDate', () => {
  it('publishes a date only once it has ended in UTC−12', () => {
    expect(lastPublicDate(new Date('2026-11-09T11:59:59Z'))).toBe('2026-11-07');
    expect(lastPublicDate(new Date('2026-11-09T12:00:00Z'))).toBe('2026-11-08');
  });
});

describe('publicNumbers', () => {
  it('lists public puzzles newest first', () => {
    expect(publicNumbers('2026-11-07', new Date('2026-11-10T12:00:00Z'))).toEqual([3, 2, 1]);
  });
  it('is empty before the first puzzle has ended everywhere', () => {
    expect(publicNumbers('2026-11-07', new Date('2026-11-08T11:00:00Z'))).toEqual([]);
  });
});

describe('renderPuzzle', () => {
  const now = new Date('2026-11-10T12:00:00Z'); // #1–#3 public

  it('shows the theme, clues and the answer inside a closed <details>', () => {
    const page = renderPuzzle({ ...base, number: 1, now });
    expect(page.canonical).toBe('https://example.test/puzzles/1/');
    expect(page.title).toContain('Spelltide #1');
    expect(page.main).toContain('<h1 class="theme-name">Space</h1>');
    expect(page.main).toMatch(/<details class="answer-box">[\s\S]*GALAXY[\s\S]*<\/details>/);
    expect(page.main).not.toContain('<details class="answer-box" open');
    expect(page.main).toContain('href="/puzzles/2/"');
    expect(page.main).not.toContain('href="/puzzles/0/"');
  });

  it('escapes content', () => {
    const page = renderPuzzle({ ...base, number: 2, now });
    expect(page.main).toContain('Fish &amp; &lt;Chips&gt;');
    expect(page.main).toContain('Fact &quot;2&quot;');
  });

  it('refuses puzzles that are not public yet, and bad numbers', () => {
    expect(renderPuzzle({ ...base, number: 4, now })).toBeNull();
    expect(renderPuzzle({ ...base, number: 0, now })).toBeNull();
    expect(renderPuzzle({ ...base, number: 1.5, now })).toBeNull();
  });
});

describe('renderIndex and fillTemplate', () => {
  it('lists public puzzles without their answers', () => {
    const page = renderIndex({ ...base, now: new Date('2026-11-09T12:00:00Z') });
    expect(page.main).toContain('href="/puzzles/2/"');
    expect(page.main).not.toContain('href="/puzzles/3/"');
    expect(page.main).not.toMatch(/GALAXY|galaxy/);
  });

  it('fills every slot and escapes the head values', () => {
    const out = fillTemplate('<title>@@TITLE@@</title><meta content="@@DESCRIPTION@@"><link href="@@CANONICAL@@"><main>@@MAIN@@</main><meta content="@@TITLE@@">',
      { title: 'A "B"', description: 'C & D', canonical: 'https://x/', main: '<p>hi</p>' });
    expect(out).toBe('<title>A &quot;B&quot;</title><meta content="C &amp; D"><link href="https://x/"><main><p>hi</p></main><meta content="A &quot;B&quot;">');
    expect(escapeHtml("'")).toBe('&#39;');
  });
});
