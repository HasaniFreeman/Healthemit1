/**
 * In-memory cache storage
 * @type {Map<string, {data: any}>}
 */
const cache = new Map();

/**
 * Stores data in the cache with the specified key.
 * 
 * @param {string} key - The cache key
 * @param {*} data - The data to cache (can be any type)
 * @returns {void}
 * 
 */
export function setCache(key, data) {
  cache.set(key, { data });
}

/**
 * Retrieves data from the cache by key.
 * 
 * @param {string} key - The cache key to retrieve
 * @returns {*|null} The cached data if found, null otherwise
 */
export function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  return item.data;
}

/**
 * Clears all entries from the cache.
 * 
 * @returns {void}
 */
export function clearCache() {
  cache.clear();
}