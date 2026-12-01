/**
 * Build a filter object from the full restaurant list, so the UI can
 * populate <select> options with only values that actually exist.
 */
export function buildFilterOptions(restaurants) {
  const unique = (key) =>
    [...new Set(restaurants.map(r => r[key]).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b),
    );

  return {
    cities: unique("city"),
    providers: unique("provider"),
    // Add more facets here (e.g. "cuisine") as your data grows.
  };
}

/**
 * @param {object} restaurant
 * @param {{ city?: string, provider?: string, favoritesOnly?: boolean }} filters
 * @param {(id: string) => boolean} isFavorite
 */
export function matchesFilters(restaurant, filters, isFavorite) {
  if (filters.city && restaurant.city !== filters.city) return false;
  if (filters.provider && restaurant.provider !== filters.provider) return false;
  if (filters.favoritesOnly && !isFavorite(restaurant._id)) return false;
  return true;
}

export function applyFilters(restaurants, filters, isFavorite) {
  return restaurants.filter(r => matchesFilters(r, filters, isFavorite));
}