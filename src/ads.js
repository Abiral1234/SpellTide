// The one piece of AdSense markup, shared by every page that shows an ad (see ADS in config.js).
// Plain JS with no browser APIs at load time: vite.config.js and the tests import it.

/**
 * One responsive ad unit, or '' while ads are off or the slot has no ID yet.
 * It removes itself in the installed app: Google doesn't allow its ads in windows
 * without an address bar and back/forward buttons.
 */
export function adSlotHtml(ads, slot, { test = false } = {}) {
  if (!ads.enabled || !ads.adsenseClient || !ads.slots[slot]) return '';
  // "Advertisements" and "Sponsored Links" are the only labels Google allows.
  return `<aside class="ad-slot" aria-label="Advertisements"><span class="ad-label">Advertisements</span>
        <ins class="adsbygoogle" style="display:block" data-ad-client="${ads.adsenseClient}" data-ad-slot="${ads.slots[slot]}" data-ad-format="auto" data-full-width-responsive="true"${test ? ' data-adtest="on"' : ''}></ins>
        <script>
          (function (box) {
            if (navigator.standalone || !matchMedia('(display-mode: browser)').matches) box.remove();
            else (window.adsbygoogle = window.adsbygoogle || []).push({});
          })(document.currentScript.parentNode);
        </script>
      </aside>`;
}
