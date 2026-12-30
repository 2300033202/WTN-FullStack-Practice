const WISHLIST_KEY = 'gadapa_wishlist';
const COMPARE_KEY = 'gadapa_compare';
const RECENT_KEY = 'gadapa_recent';

function readIds(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function getWishlist() {
  return readIds(WISHLIST_KEY);
}

export function toggleWishlist(property) {
  const list = readIds(WISHLIST_KEY);
  const exists = list.some((p) => p.id === property.id);
  const next = exists ? list.filter((p) => p.id !== property.id) : [property, ...list];
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  return !exists;
}

export function getCompare() {
  return readIds(COMPARE_KEY);
}

export function toggleCompare(property) {
  const list = readIds(COMPARE_KEY);
  const exists = list.some((p) => p.id === property.id);
  if (exists) {
    const next = list.filter((p) => p.id !== property.id);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    return { added: false, list: next };
  }
  if (list.length >= 3) {
    return { added: false, limitReached: true, list };
  }
  const next = [...list, property];
  localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  return { added: true, list: next };
}

export function clearCompare() {
  localStorage.removeItem(COMPARE_KEY);
}

export function getRecentlyViewed() {
  return readIds(RECENT_KEY);
}

export function recordRecentlyViewed(property) {
  if (!property?.id) return;
  const list = readIds(RECENT_KEY).filter((p) => p.id !== property.id);
  const next = [property, ...list].slice(0, 6);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}
