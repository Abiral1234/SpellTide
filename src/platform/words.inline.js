// Single-file preview build: word lists are bundled instead of fetched.
import w4 from '../../public/words/4.txt?raw';
import w5 from '../../public/words/5.txt?raw';
import w6 from '../../public/words/6.txt?raw';
import w7 from '../../public/words/7.txt?raw';

const lists = { 4: w4, 5: w5, 6: w6, 7: w7 };
export const loadWordList = (length) => Promise.resolve(lists[length] ?? '');
