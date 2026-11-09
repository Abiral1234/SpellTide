// Web-only glue: storage, "today", clipboard, theme.
import { createStore, memoryAdapter, toDateKey, isDateKey } from '../core/index.js';
import { STORAGE_PREFIX } from '../config.js';

function safeLocalStorage() {
  try {
    const ls = window.localStorage;
    ls.setItem('__probe', '1');
    ls.removeItem('__probe');
    return ls;
  } catch {
    return memoryAdapter(); // private mode / blocked storage: play still works, just not saved
  }
}

export const store = createStore(safeLocalStorage(), STORAGE_PREFIX);

/** Today's local date. In dev, ?date=YYYY-MM-DD simulates another day. */
export function todayKey() {
  if (import.meta.env.DEV) {
    const d = new URLSearchParams(window.location.search).get('date');
    if (isDateKey(d)) return d;
  }
  return toDateKey(new Date());
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const BAR_COLOR = { light: '#eef7f7', dark: '#0b1520' };

/** theme: 'system' | 'light' | 'dark'. Also tints the browser bar to match. */
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  else root.removeAttribute('data-theme');
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? BAR_COLOR.dark : BAR_COLOR.light);
}
