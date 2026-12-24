import { describe, it, expect } from 'vitest';
import { adSlotHtml } from '../src/ads.js';

const ads = { enabled: true, adsenseClient: 'ca-pub-1', slots: { home: '111', guide: '' } };

describe('adSlotHtml', () => {
  it('renders the unit with its client and slot', () => {
    const html = adSlotHtml(ads, 'home');
    expect(html).toContain('data-ad-client="ca-pub-1" data-ad-slot="111"');
    expect(html).not.toContain('data-adtest');
  });
  it('uses a label Google allows', () => {
    expect(adSlotHtml(ads, 'home')).toContain('>Advertisements</span>');
  });
  it('is empty while ads are off, or the slot or client is missing', () => {
    expect(adSlotHtml({ ...ads, enabled: false }, 'home')).toBe('');
    expect(adSlotHtml({ ...ads, adsenseClient: '' }, 'home')).toBe('');
    expect(adSlotHtml(ads, 'guide')).toBe('');
  });
  it('marks local development as test traffic', () => {
    expect(adSlotHtml(ads, 'home', { test: true })).toContain('data-adtest="on"');
  });
});
