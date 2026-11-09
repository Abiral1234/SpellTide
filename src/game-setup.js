// Wires the platform-independent core to this app's data and config.
import answers from './data/answers.json';
import { createPuzzleBook, createDictionary } from './core/index.js';
import { START_DATE, WORD_LENGTH_BY_WEEKDAY } from './config.js';

export const book = createPuzzleBook(answers, { startDate: START_DATE, lengthByWeekday: WORD_LENGTH_BY_WEEKDAY });
export const dictionary = createDictionary();

/** The single-file preview build has no separate /how-to-play/ page. */
export const HAS_GUIDE_PAGE = import.meta.env.MODE !== 'singlefile';

/** Every themed entry (word, theme, clues, fact); unlimited mode draws from it. */
export const bank = answers;
