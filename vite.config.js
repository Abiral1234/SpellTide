import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
import * as cfg from './src/config.js';
import { publicNumbers } from './src/core/pastPuzzles.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));

// Google AdSense (see ADS in src/config.js). The client ID alone adds Google's AdSense code
// and the verification meta tag to every page's <head>, plus /ads.txt (see seoFiles).
const adsClient = cfg.ADS.adsenseClient;
const adsGuideOn = Boolean(cfg.ADS.enabled && adsClient && cfg.ADS.slots.guide);
const ADS_HEAD = adsClient
  ? `<meta name="google-adsense-account" content="${adsClient}" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsClient}" crossorigin="anonymous"></script>`
  : '';
const ADS_GUIDE_SLOT = adsGuideOn
  ? `<aside class="ad-slot" aria-label="Advertisement"><span class="ad-label">Advertisement</span>
        <ins class="adsbygoogle" style="display:block" data-ad-client="${adsClient}" data-ad-slot="${cfg.ADS.slots.guide}" data-ad-format="auto" data-full-width-responsive="true"></ins>
        <script>(window.adsbygoogle = window.adsbygoogle || []).push({});</script>
      </aside>`
  : '';

// Fills %APP_NAME%, %SITE_URL% … in every HTML page from src/config.js.
// The single-file preview build never carries ad code.
function siteTokens({ single = false } = {}) {
  const tokens = {
    APP_NAME: cfg.GAME_NAME, TAGLINE: cfg.TAGLINE, DESCRIPTION: cfg.DESCRIPTION, SITE_URL: cfg.SITE_URL,
    STORAGE_PREFIX: cfg.STORAGE_PREFIX, MAX_GUESSES: cfg.MAX_GUESSES, MAX_CLUES: cfg.MAX_CLUES,
    MIN_LEN: cfg.WORD_LENGTH_BY_WEEKDAY[1], MAX_LEN: cfg.WORD_LENGTH_BY_WEEKDAY[0],
    // Page-view tracking for static pages (the game loads it from src/platform/analytics.js).
    ANALYTICS_HEAD: cfg.ANALYTICS.provider === 'umami' && cfg.ANALYTICS.umamiWebsiteId
      ? `<script defer src="${cfg.ANALYTICS.umamiScriptUrl}" data-website-id="${cfg.ANALYTICS.umamiWebsiteId}"></script>`
      : '',
    ADS_HEAD: single ? '' : ADS_HEAD,
    ADS_GUIDE_SLOT: single ? '' : ADS_GUIDE_SLOT,
    CONTACT: cfg.CONTACT_EMAIL
      ? `Questions about privacy? Email <a href="mailto:${cfg.CONTACT_EMAIL}">${cfg.CONTACT_EMAIL}</a>.`
      : 'Questions about privacy? Contact the site owner.',
    ABOUT_MAKER: cfg.MAKER_NAME
      ? `<section>
        <h2>Who makes it</h2>
        <p>${cfg.GAME_NAME} is made by ${cfg.MAKER_NAME}. Questions and ideas go straight to ${cfg.MAKER_NAME} through the <a href="/contact/">contact page</a>.</p>
      </section>`
      : '',
    CONTACT_EMAIL_LINE: cfg.CONTACT_EMAIL
      ? `Email us at <a href="mailto:${cfg.CONTACT_EMAIL}">${cfg.CONTACT_EMAIL}</a>. We read every message.`
      : 'Use the feedback form below. We read every message.',
    CONTACT_FEEDBACK: cfg.CONTACT_EMAIL
      ? `You can email <a href="mailto:${cfg.CONTACT_EMAIL}">${cfg.CONTACT_EMAIL}</a> instead.`
      : '',
  };
  return {
    name: 'site-tokens',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/%([A-Z_]+)%/g, (m, k) => (k in tokens ? String(tokens[k]) : m)) },
  };
}

// robots.txt, sitemap.xml and (once there's an AdSense ID) ads.txt, generated so the domain lives only in config.
function seoFiles() {
  return {
    name: 'seo-files',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${cfg.SITE_URL}/sitemap.xml\n` });
      const pages = [
        ['/', 'daily', '1.0'], ['/how-to-play/', 'monthly', '0.8'], ['/puzzles/', 'daily', '0.8'], ['/about/', 'monthly', '0.5'],
        ['/contact/', 'yearly', '0.3'], ['/feedback/', 'yearly', '0.3'], ['/privacy/', 'yearly', '0.3'],
        // Past puzzles public at build time; later ones are found through /puzzles/, which a Pages Function keeps current.
        ...publicNumbers(cfg.START_DATE).map((n) => [`/puzzles/${n}/`, 'yearly', '0.5']),
      ];
      const urls = pages.map(([path, freq, prio]) => `  <url><loc>${cfg.SITE_URL}${path}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${prio}</priority></url>`);
      this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      });
      if (adsClient) {
        // Google's authorised-seller line: certification ID f08c47fec0942fa0 is the same for every publisher.
        this.emitFile({ type: 'asset', fileName: 'ads.txt', source: `google.com, ${adsClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const single = mode === 'singlefile'; // one self-contained HTML file for previews
  return {
    plugins: [
      siteTokens({ single }),
      react(),
      single
        ? viteSingleFile()
        : VitePWA({
            registerType: 'autoUpdate',
            injectRegister: 'auto',
            includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
            manifest: {
              name: `${cfg.GAME_NAME}: ${cfg.TAGLINE}`,
              short_name: cfg.GAME_NAME,
              description: cfg.DESCRIPTION,
              start_url: '/',
              scope: '/',
              display: 'standalone',
              background_color: '#eef7f7',
              theme_color: '#eef7f7',
              categories: ['games', 'education'],
              icons: [
                { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
                { src: '/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,svg,png,txt}'],
              // Logo files for social/AdSense aren't needed offline. The puzzles page is a template the server fills in.
              globIgnores: ['brand/**', 'puzzles/**', '404.html'],
              navigateFallback: '/index.html',
              // Only the game itself falls back offline; every other address goes to the network (real pages, real 404s).
              navigateFallbackAllowlist: [/^\/$/, /^\/\?/],
              runtimeCaching: [
                {
                  urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
                  handler: 'StaleWhileRevalidate',
                  options: { cacheName: 'fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
                },
              ],
            },
          }),
      !single && seoFiles(),
    ].filter(Boolean),
    resolve: {
      alias: { '@words': here(single ? './src/platform/words.inline.js' : './src/platform/words.fetch.js') },
    },
    build: single
      ? { outDir: 'dist-single', emptyOutDir: true, copyPublicDir: false }
      : { rolldownOptions: { input: { main: here('./index.html'), howto: here('./how-to-play/index.html'), privacy: here('./privacy/index.html'), feedback: here('./feedback/index.html'),
          about: here('./about/index.html'), contact: here('./contact/index.html'), puzzles: here('./puzzles/index.html'), notfound: here('./404.html') } } },
    test: { include: ['tests/**/*.test.js'] },
  };
});
