// Past-puzzle pages (/puzzles/ and /puzzles/<number>/): which days are public, and their HTML.
// Pure functions: the Cloudflare Pages Function in functions/puzzles/ fills a page template with them.
import { addDays, daysBetween, formatDateShort, weekdayName } from './date.js';

const HOUR_MS = 3_600_000;

/**
 * The newest date whose puzzle is over everywhere on Earth, so its answer spoils nobody.
 * The last time zone (UTC−12) leaves a date 36 hours after that date starts in UTC.
 */
export function lastPublicDate(now = new Date()) {
  return new Date(now.getTime() - 36 * HOUR_MS).toISOString().slice(0, 10);
}

/** Public puzzle numbers, newest first. */
export function publicNumbers(startDate, now = new Date()) {
  const newest = daysBetween(startDate, lastPublicDate(now)) + 1;
  const out = [];
  for (let n = newest; n >= 1; n--) out.push(n);
  return out;
}

export function dateForNumber(startDate, n) {
  return addDays(startDate, n - 1);
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ESC[c]);

const longDate = (key) => `${weekdayName(key)}, ${formatDateShort(key)}`;

/** The archive list page. */
export function renderIndex({ book, gameName, siteUrl, startDate, now = new Date() }) {
  const numbers = publicNumbers(startDate, now);
  const rows = numbers.map((n) => {
    const p = book.get(dateForNumber(startDate, n));
    return `        <li><a href="/puzzles/${n}/"><span class="pl-num">#${n}</span><span class="pl-theme">${escapeHtml(p.theme)}</span><span class="pl-meta">${escapeHtml(longDate(p.date))} · ${p.length} letters</span></a></li>`;
  });
  const main = `      <p class="eyebrow">Archive</p>
      <h1 class="theme-name">Past ${escapeHtml(gameName)} puzzles</h1>
      <p class="lede">Every ${escapeHtml(gameName)} puzzle so far, newest first. Each page has the day's theme and its three clues, with the answer and a short fact hidden until you choose to see it.</p>
      <p>A puzzle appears here once its day has ended in every time zone, so these pages never spoil a game someone is still playing. Today's puzzle is waiting on the <a href="/#daily">game page</a>.</p>
      ${numbers.length ? `<ol class="puzzle-list" reversed>\n${rows.join('\n')}\n      </ol>` : '<p>The first puzzle will appear here tomorrow.</p>'}`;
  return {
    title: `Past ${gameName} puzzles: themes, clues and answers`,
    description: `Every past ${gameName} daily word puzzle with its theme, clues, answer and a fun fact.`,
    canonical: `${siteUrl}/puzzles/`,
    main,
  };
}

/** One past puzzle, or null if it isn't public (yet). */
export function renderPuzzle({ book, gameName, siteUrl, startDate, maxGuesses, number, now = new Date() }) {
  const newest = daysBetween(startDate, lastPublicDate(now)) + 1;
  if (!Number.isInteger(number) || number < 1 || number > newest) return null;
  const p = book.get(dateForNumber(startDate, number));
  const word = p.word.toUpperCase();
  const when = longDate(p.date);
  const nav = [
    number > 1 ? `<a class="btn-ghost" href="/puzzles/${number - 1}/">← #${number - 1}</a>` : '<span></span>',
    `<a class="btn-ghost" href="/puzzles/">All puzzles</a>`,
    number < newest ? `<a class="btn-ghost" href="/puzzles/${number + 1}/">#${number + 1} →</a>` : '<span></span>',
  ].join('\n        ');
  const main = `      <p class="eyebrow">${escapeHtml(gameName)} #${number}</p>
      <h1 class="theme-name">${escapeHtml(p.theme)}</h1>
      <p class="puzzle-meta">${escapeHtml(when)} · ${p.length}-letter word</p>

      <section>
        <h2>The clues</h2>
        <p>The answer is a ${p.length}-letter word that fits the theme <strong>${escapeHtml(p.theme)}</strong>. Players could reveal these clues one at a time, from vague to specific:</p>
        <ol class="past-clues">
${p.clues.map((c) => `          <li>${escapeHtml(c)}</li>`).join('\n')}
        </ol>
      </section>

      <section>
        <h2>The answer</h2>
        <details class="answer-box">
          <summary>Show the answer to #${number}</summary>
          <p class="answer-word">${escapeHtml(word)}</p>
          <p><strong>Did you know?</strong> ${escapeHtml(p.fact)}</p>
        </details>
      </section>

      <nav class="puzzle-nav" aria-label="More puzzles">
        ${nav}
      </nav>

      <section>
        <h2>Play today's puzzle</h2>
        <p>There's a new ${escapeHtml(gameName)} every day at midnight, your time: a fresh theme and a hidden word, with ${maxGuesses} guesses to find it. New here? Read <a href="/how-to-play/">how to play</a>.</p>
        <p><a class="btn-primary" href="/#daily">Play today's ${escapeHtml(gameName)}</a></p>
      </section>`;
  return {
    title: `${gameName} #${number} answer and clues · ${p.theme} (${formatDateShort(p.date)})`,
    description: `Clues and answer for ${gameName} #${number} on ${when}: a ${p.length}-letter word on the theme ${p.theme}.`,
    canonical: `${siteUrl}/puzzles/${number}/`,
    main,
  };
}

/** Fills the @@TITLE@@, @@DESCRIPTION@@, @@CANONICAL@@ and @@MAIN@@ slots of the built template. */
export function fillTemplate(template, { title, description, canonical, main }) {
  const slots = { TITLE: escapeHtml(title), DESCRIPTION: escapeHtml(description), CANONICAL: escapeHtml(canonical), MAIN: main };
  return template.replace(/@@(TITLE|DESCRIPTION|CANONICAL|MAIN)@@/g, (_, k) => slots[k]);
}
