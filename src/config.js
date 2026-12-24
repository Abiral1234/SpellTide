// ─────────────────────────────────────────────────────────────
//  Spelltide configuration — the ONLY place the game's name lives.
//  Rename the game by changing GAME_NAME (and SITE_URL once you have
//  a domain). Everything else (page titles, manifest, share text,
//  icons, link-preview image, sitemap) is generated from these values.
//  This file must stay plain JS (no browser APIs): vite.config.js and
//  the Node scripts import it too.
// ─────────────────────────────────────────────────────────────

export const GAME_NAME = 'Spelltide';
export const TAGLINE = 'A daily themed word puzzle';
export const DESCRIPTION =
  'Guess the daily themed word in 7 tries. Words grow from 4 letters on Monday to 7 on Sunday. Reveal up to 3 clues if you need them.';

/** Shown on the privacy page as the contact for privacy questions. AdSense reviewers expect one. */
export const CONTACT_EMAIL = 'abiral.pokhrel99@gmail.com';

/** Who makes the game, named on the About page. Empty = the page leaves out "Who makes it". */
export const MAKER_NAME = 'Abiral';

/** Public URL of the deployed site (no trailing slash). Update after adding a custom domain. */
export const SITE_URL = 'https://spelltide.noonpebble.com';

/** Local date of puzzle #1 (YYYY-MM-DD). Changing it after launch renumbers every puzzle. */
export const START_DATE = '2026-11-07';

export const MAX_GUESSES = 7;
export const MAX_CLUES = 3;

/** Word length by weekday, indexed like Date#getDay(): Sun, Mon, Tue, Wed, Thu, Fri, Sat. */
export const WORD_LENGTH_BY_WEEKDAY = [7, 4, 4, 5, 5, 6, 6];

/** Storage namespace. Keep it fixed after launch even if you rename the game,
 *  otherwise players lose their stats and streaks. */
export const STORAGE_PREFIX = 'spelltide:v1:';

/** Privacy-friendly analytics. No cookies, no personal data.
 *  provider: 'none' | 'umami' | 'goatcounter' | 'plausible'
 *  Events sent: first_visit, return_d1, return_d7, share_click, share_image, puzzle_won,
 *  puzzle_lost, clue_revealed, unlimited_won, unlimited_lost. */
export const ANALYTICS = {
  provider: 'umami',
  umamiWebsiteId: 'c5ac890b-cc2a-41f6-8cbf-1ef8f2ff4f34', // from Umami → Settings → Websites → Edit (a UUID). Empty = tracking off.
  umamiScriptUrl: 'https://cloud.umami.is/script.js', // change only if you self-host Umami
  goatcounterCode: '', // e.g. 'spelltide' → https://spelltide.goatcounter.com
  plausibleDomain: '', // e.g. 'spelltide.com'
};

/** Google AdSense. See README → "AdSense setup".
 *  adsenseClient alone adds Google's AdSense code + verification meta tag to every page's <head>
 *  and generates /ads.txt, which is what site review needs. No ads show until approval.
 *  enabled turns the ad units on; only flip it after approval, once the slot IDs are filled in.
 *  home: under the About text on the game page, well below the keyboard. guide: the How to play and
 *  Strategy pages. Popups and the archive list stay ad-free: Google doesn't allow ads on screens used
 *  for alerts or navigation. The installed app shows none either (see src/ads.js).
 *  Keep Auto ads OFF in the AdSense dashboard: anchor ads would cover the keyboard. */
export const ADS = {
  enabled: false,
  adsenseClient: 'ca-pub-3483574291894010',
  slots: { home: '', guide: '' }, // ad-unit IDs (data-ad-slot) from AdSense → Ads → By ad unit
};

/** Unlimited mode: random themed puzzles, as many as you like.
 *  skipUpcomingDays keeps today's and the next N days' daily answers out of the pool. */
export const UNLIMITED = {
  enabled: true,
  skipUpcomingDays: 30,
  recentMemory: 150, // avoid repeating any of the last N unlimited words while others remain
};

/** Past-puzzle archive. With requiresPass=true, past days can't be replayed until a pass exists
 *  (see src/platform/entitlements.js); they open their page under /puzzles/ instead. */
export const ARCHIVE = {
  enabled: true,
  requiresPass: true,
  freeRecentDays: 0, // e.g. 3 = the last 3 days are free to replay
};
