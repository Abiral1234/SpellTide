// Loads one word-length list on demand (only today's length is fetched).
const cache = new Map();
export function loadWordList(length) {
  if (!cache.has(length)) {
    const p = fetch(`${import.meta.env.BASE_URL}words/${length}.txt`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    });
    p.catch(() => cache.delete(length));
    cache.set(length, p);
  }
  return cache.get(length);
}
