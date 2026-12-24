# Spelltide

A daily themed word puzzle. One word a day, the same for everyone (local date).
7 guesses, words grow from 4 letters on Monday to 7 on Sunday, up to 3 clues,
and feedback by symbol: ● right spot, ◐ wrong spot, ○ not in word.
Score = guesses + clues (lower is better).

Two modes: **Daily** (one puzzle a day, counts toward your streak) and **Unlimited**
(`#unlimited`: random themed puzzles, as many as you like, with their own stats).
Finished games can be shared as a personalised image card (theme, cheer, spoiler-free
grid, score, streak, achievement badges) or as text.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173  (add ?date=2026-12-25 to preview any day)
npm test             # core logic tests
npm run build        # validates content, then builds to dist/
npm run preview      # serve the production build
```

## Where things live

| Path | What it is |
|---|---|
| `src/config.js` | **The game name (`GAME_NAME`)**, site URL, rules, analytics, ads, archive and unlimited flags. |
| `src/core/` | Pure game logic (no React/DOM): scoring, puzzles, stats/streaks, share text, retention. Reusable in a React Native/Expo app. |
| `src/platform/` | Web-only glue: localStorage, word-list loading, analytics, entitlements. |
| `src/ui/` | React components and styles. |
| `content/themes.js` | Source content: word, 3 clues (vague → specific) and a fun fact per line. |
| `src/data/answers.json` | Generated calendar: 365 × `{date, theme, word, clues[3], fact}`. |
| `public/words/{4..7}.txt` | Valid-guess lists (from the MIT-licensed `an-array-of-english-words`, plus all answers). |
| `how-to-play/` | Static, crawlable guide page with FAQ structured data (SEO). |
| `strategy/` | Static strategy guide. Its figures come from `npm run openers`. |
| `privacy/` | Static privacy policy (game data, analytics, AdSense cookies). |
| `feedback/` | Feedback form. Posts to `functions/api/feedback.js` (a Cloudflare Pages Function), which stores messages in the KV namespace bound in `wrangler.toml`. Read them with `npm run feedback`. To try the form locally: `npm run build && npx wrangler pages dev dist`. |
| `about/`, `contact/` | Static About and Contact pages (the contact email comes from `CONTACT_EMAIL`). |
| `puzzles/` | Past puzzles. `functions/puzzles/[[path]].js` (a Pages Function) serves `/puzzles/` and `/puzzles/<number>/` from `src/core/pastPuzzles.js`, filling the built `puzzles/index.html` template. A day appears once it has ended in every time zone; the answer sits in a closed `<details>`. |
| `404.html` | Not-found page. Its presence makes Cloudflare Pages answer unknown addresses with a real 404 instead of the game. |
| `scripts/` | Content, word-list, image generators and the validator. `scripts/fonts/` holds Fredoka (SIL OFL) for drawing text in images. |
| `src/ui/brand.js` | The logo mark (tile + ◐ moon + wave): one definition used by the header, share card and `npm run images`. |
| `public/brand/` | Logo files: `logo.svg`, `logo-1024.png`, `wordmark(.svg/.png)`, `wordmark-white(.svg/.png)` for dark backgrounds. |

### Renaming the game
1. Change `GAME_NAME` (and `TAGLINE` if you like) in `src/config.js`.
2. `npm run images` to redraw the icons, logo files and link-preview image.
3. `npm run build`. Titles, manifest, share text, sitemap and pages all update.
Leave `STORAGE_PREFIX` alone so players keep their streaks.

### Editing puzzles
Edit `content/themes.js`, then `npm run content && npm run words && npm run validate`.
The validator checks every date has the right length for its weekday, no repeats,
every answer is guessable, 3 clues, a fact, and that no clue contains its answer.
Pin a word to a date with `PINNED` at the top of the file.
After 2027-11-06 the calendar repeats on a 364-day cycle (weekday lengths stay correct). Add content before then.

## Unlimited mode
Unlimited deals random puzzles from the same themed bank as the daily calendar, but never
today's answer or any daily answer in the next `UNLIMITED.skipUpcomingDays` (30) days, and it
avoids the player's last `recentMemory` (150) unlimited words while others remain. Games are
stored under the `unlimited` key in localStorage with their own stats (wins in a row, not days),
and never touch daily records or the daily streak. Set `UNLIMITED.enabled = false` to hide it.

## Sound and vibration
Cues (key, delete, error, tile reveal, clue, win, loss) are plain data in `src/core/cues.js`: notes and
vibration patterns. `src/platform/cues.js` plays them with Web Audio (no audio files) and `navigator.vibrate`.
Players switch each one on or off in Settings. Sound starts on for phones and tablets, off for computers.
iPhones have no vibration API, so there the game toggles a hidden Safari switch control (iOS 17.4+) for a single
light tick per cue. It's an unofficial trick: Apple can change it, and then iPhones simply get sound only.

## Analytics (privacy-friendly, optional)
No cookies or personal data. Off by default. Set `ANALYTICS` in `src/config.js`:
- **Umami** (free cloud plan): add the site at https://cloud.umami.is, then set `provider: 'umami'`, `umamiWebsiteId: '<website id>'`.
- **GoatCounter** (free for reasonable use): sign up, then set `provider: 'goatcounter'`, `goatcounterCode: 'yourcode'`.
- **Plausible** (paid): `provider: 'plausible'`, `plausibleDomain: 'yourdomain.com'`.

Events: `first_visit`, `return_d1`, `return_d7`, `share_click` (text), `share_image`, `puzzle_won`, `puzzle_lost`,
`clue_revealed`, `unlimited_won`, `unlimited_lost`.
- Day-1 return rate = `return_d1` today ÷ `first_visit` yesterday.
- Day-7 return rate = `return_d7` today ÷ `first_visit` 7 days ago.

Also turn on **Cloudflare Web Analytics** (free, cookieless) in the Pages dashboard for page views.

## AdSense setup (prepared, switched off)
Ads can appear in two places: under the About text on the game page, well below the keyboard, and
on the How to play and Strategy pages. The board, popups and archive list stay ad-free, because
Google doesn't allow ads on screens used for alerts or navigation, and asks for at least 150px
between an ad and a game. The installed app shows none. All switches are in `ADS` in `src/config.js`.

1. **Domain.** AdSense reviews the root domain, `noonpebble.com`, and that covers this subdomain.
   The root site needs the AdSense code and `/ads.txt` too (it's a separate Cloudflare project).
2. **Apply.** Add `noonpebble.com` as a site in AdSense. The publisher ID (`ca-pub-…`) goes in
   `ADS.adsenseClient`, which adds Google's code and the verification meta tag to every page and
   generates `/ads.txt`. Leave `ADS.enabled` false and request a review (days to weeks).
3. **Consent.** In AdSense → Privacy & messaging, create the European regulations (GDPR) message.
   No code is needed.
4. **After approval.** In AdSense → Ads → By ad unit, create two responsive display units. Put
   their IDs in `ADS.slots` (`home`, `guide`), set `ADS.enabled = true`, and deploy.
5. **Keep Auto ads off** in AdSense → Ads → By site. Anchor and side-rail ads would cover the
   keyboard and break the one-screen layout.

In `npm run dev`, units are marked `data-adtest="on"`, so local testing never counts as real
impressions. The single-file preview build never includes ads.

## Paid archive (prepared, switched off)
- Archive: `#archive` lists past puzzles. With `ARCHIVE.requiresPass`, unplayed past days
  can't be replayed and link to their public page under `/puzzles/` instead.
  Hook payments into `src/platform/entitlements.js` (e.g. a Stripe Payment Link plus a Pages Function that verifies a license key).

## Deploy to Cloudflare Pages (free)

### Option A: Git (recommended, auto-deploys on every push)
1. Create a GitHub repository and push this folder:
   ```bash
   git init && git add -A && git commit -m "Spelltide"
   git branch -M main
   git remote add origin https://github.com/<you>/spelltide.git
   git push -u origin main
   ```
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → pick the repo.
3. Build settings:
   - Framework preset: **None** (or Vite)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. **Save and Deploy**. You get `https://spelltide.pages.dev` (or a similar name if taken).

### Option B: direct upload from your machine
```bash
npx wrangler login                  # opens the browser once
npm run deploy                      # builds and uploads dist/ to project "spelltide"
```

### Custom domain
1. In your Pages project → **Custom domains** → **Set up a custom domain** → enter e.g. `spelltide.com`.
2. If the domain's DNS is on Cloudflare, it's added automatically. Otherwise add the CNAME record Cloudflare shows
   (`spelltide.com` → `spelltide.pages.dev`) at your registrar, or move the nameservers to Cloudflare (needed for an apex domain).
3. Wait for the SSL certificate to become **Active** (usually minutes).
4. Set `SITE_URL` in `src/config.js` to `https://spelltide.com`, commit and push (or `npm run deploy`).
   This fixes canonical links, the sitemap, link previews and the share text.

### After the first deploy
- Check the link preview: paste your URL into https://www.opengraph.xyz.
- Google Search Console: add the domain and submit `https://<domain>/sitemap.xml`.
- Install test: on Android/Chrome you'll get "Install app"; on iPhone use Share → Add to Home Screen.

## Single-file preview build
`npm run build:preview-single` writes `dist-single/index.html`, a self-contained copy of the game
(word lists inlined, no service worker) for sharing as a single page.


Live at: https://spelltide.noonpebble.com/ (https://spelltide.pages.dev/ redirects there for now, through a Bulk Redirect rule in the Cloudflare dashboard)
