const cache = new Map();

export function setCache(key, data) {
  cache.set(key, { data });
}

export function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  return item.data;
}

export function clearCache() {
  cache.clear();
}

