// GET /puzzles/ and /puzzles/<number>/: past puzzles with their theme, clues and (hidden) answer.
// Runs as a Cloudflare Pages Function, so a new page appears each day without a redeploy.
// The page shell is the built puzzles/index.html (it carries the hashed CSS); this fills its @@…@@ slots.
import answers from '../../src/data/answers.json';
import { createPuzzleBook } from '../../src/core/puzzle.js';
import { renderIndex, renderPuzzle, fillTemplate } from '../../src/core/pastPuzzles.js';
import { GAME_NAME, SITE_URL, START_DATE, WORD_LENGTH_BY_WEEKDAY, MAX_GUESSES } from '../../src/config.js';

const book = createPuzzleBook(answers, { startDate: START_DATE, lengthByWeekday: WORD_LENGTH_BY_WEEKDAY });

const html = (body, status = 200) =>
  new Response(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': status === 200 ? 'public, max-age=600' : 'no-store' },
  });

async function notFound(request, env) {
  const page = await env.ASSETS.fetch(new URL('/404', request.url));
  return html(await page.text(), 404);
}

export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url);
  const parts = params.path ?? [];

  // One address per page: /puzzles/ and /puzzles/12/, always with the trailing slash.
  if (!url.pathname.endsWith('/') && parts.length <= 1) return Response.redirect(`${url.origin}${url.pathname}/`, 301);

  const base = { book, gameName: GAME_NAME, siteUrl: SITE_URL, startDate: START_DATE, maxGuesses: MAX_GUESSES };
  let page;
  if (parts.length === 0) page = renderIndex(base);
  else if (parts.length === 1 && /^[1-9]\d{0,4}$/.test(parts[0])) page = renderPuzzle({ ...base, number: Number(parts[0]) });
  if (!page) return notFound(request, env);

  const template = await (await env.ASSETS.fetch(new URL('/puzzles/', request.url))).text();
  return html(fillTemplate(template, page));
}
