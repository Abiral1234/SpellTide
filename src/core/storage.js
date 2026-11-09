/**
 * Tiny JSON key-value store over any synchronous adapter with
 * getItem/setItem/removeItem (localStorage on the web; on React Native,
 * hydrate an in-memory adapter from AsyncStorage at startup).
 * Never throws: storage can be full, blocked or missing.
 */
export function createStore(adapter, prefix) {
  return {
    get(key, fallback) {
      try {
        const raw = adapter?.getItem(prefix + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        adapter?.setItem(prefix + key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
  };
}

export function memoryAdapter() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}
