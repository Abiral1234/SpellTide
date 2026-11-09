// Privacy-friendly analytics: no cookies, no personal data, no fingerprinting.
// Retention is measured with anonymous one-off events decided on-device
// (see core/retention.js): day-1 rate = return_d1 / first_visit, etc.
import { ANALYTICS } from '../config.js';

let send = () => {};

function inject(src, attrs) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
  return s;
}

export function initAnalytics() {
  const { provider, goatcounterCode, plausibleDomain, umamiWebsiteId, umamiScriptUrl } = ANALYTICS;
  if (provider === 'umami' && umamiWebsiteId) {
    // The script records the page view itself; events queue until it has loaded.
    const queue = [];
    const flush = () => {
      while (queue.length && window.umami?.track) {
        const [name, props] = queue.shift();
        window.umami.track(name, props);
      }
    };
    inject(umamiScriptUrl || 'https://cloud.umami.is/script.js', { 'data-website-id': umamiWebsiteId })
      .addEventListener('load', flush);
    send = (name, props) => {
      queue.push([name, props]);
      flush();
    };
  } else if (provider === 'goatcounter' && goatcounterCode) {
    const queue = [];
    const flush = () => {
      while (queue.length && window.goatcounter?.count) window.goatcounter.count(queue.shift());
    };
    inject('https://gc.zgo.at/count.js', { 'data-goatcounter': `https://${goatcounterCode}.goatcounter.com/count` })
      .addEventListener('load', flush);
    send = (name) => {
      queue.push({ path: `event/${name}`, title: name, event: true });
      flush();
    };
  } else if (provider === 'plausible' && plausibleDomain) {
    window.plausible = window.plausible || function (...args) { (window.plausible.q = window.plausible.q || []).push(args); };
    inject('https://plausible.io/js/script.js', { 'data-domain': plausibleDomain });
    send = (name, props) => window.plausible(name, props ? { props } : undefined);
  }
}

export function track(name, props) {
  if (import.meta.env.DEV) console.debug('[analytics]', name, props ?? '');
  try { send(name, props); } catch { /* analytics must never break the game */ }
}
