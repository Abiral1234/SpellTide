// Placeholder for the future paid archive. When you add payments (e.g. a
// Stripe Payment Link that redirects back with a signed license key, verified
// by a small Cloudflare Pages Function), set the entitlement here.
import { store } from './web.js';

export function hasArchivePass() {
  return store.get('entitlements', {}).archive === true;
}

export function grantArchivePass() {
  store.set('entitlements', { ...store.get('entitlements', {}), archive: true });
}
