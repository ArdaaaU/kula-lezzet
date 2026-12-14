import type { MenuItem, Restaurant, WheelFilters } from '../types/menu';

/**
 * Normalizes a dish name for Turkish-aware deduplication.
 * Lowercases with tr-TR locale, trims wrapping punctuation, and collapses whitespace.
 */
export function normalizeDishName(name: string): string {
  return name
    .toLocaleLowerCase('tr-TR')
    .replace(/^[.,;:!?\-–—'"()[\]]+|[.,;:!?\-–—'"()[\]]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Filters menu items for the spin wheel and deduplicates identical dish names
 * by keeping ONLY the single item with the lowest price.
 */
export function getEligibleWheelPool(
  items: MenuItem[],
  filters: WheelFilters
): MenuItem[] {
  const restaurantSet = new Set(filters.selectedRestaurantIds);
  const categorySet = new Set(filters.selectedCategories);

  const byNormalizedName = new Map<string, MenuItem>();

  for (const item of items) {
    if (!item.isStockAvailable || item.price <= 0) continue;
    if (restaurantSet.size > 0 && !restaurantSet.has(item.restaurantId)) continue;
    if (categorySet.size > 0 && !categorySet.has(item.category)) continue;
    if (filters.minPrice !== null && item.price < filters.minPrice) continue;
    if (filters.maxPrice !== null && item.price > filters.maxPrice) continue;

    // If user explicitly unchecked all restaurants or all categories, yield empty
    if (filters.selectedRestaurantIds.length === 0) continue;
    if (filters.selectedCategories.length === 0) continue;

    const key = normalizeDishName(item.name);
    if (!key) continue;

    const existing = byNormalizedName.get(key);
    if (!existing) {
      byNormalizedName.set(key, item);
      continue;
    }

    if (isBetterCheaperCandidate(item, existing)) {
      byNormalizedName.set(key, item);
    }
  }

  return Array.from(byNormalizedName.values());
}

function isBetterCheaperCandidate(candidate: MenuItem, current: MenuItem): boolean {
  if (candidate.price !== current.price) {
    return candidate.price < current.price;
  }
  const candHasImage = Boolean(candidate.imageUrl);
  const currHasImage = Boolean(current.imageUrl);
  if (candHasImage !== currHasImage) {
    return candHasImage;
  }
  const candHasDesc = candidate.description.length > 0;
  const currHasDesc = current.description.length > 0;
  if (candHasDesc !== currHasDesc) {
    return candHasDesc;
  }
  return false;
}

/**
 * Picks up to `sliceCount` random items from the already-deduplicated pool
 * using Fisher-Yates shuffle so no dish appears twice on the wheel.
 */
export function pickWheelSlices(pool: MenuItem[], sliceCount: number): MenuItem[] {
  if (pool.length === 0 || sliceCount <= 0) return [];
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(sliceCount, copy.length));
}

export function formatPrice(price: number): string {
  if (price <= 0) return 'Fiyat sorunuz';
  return `${new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 2,
  }).format(price)} TL`;
}

export function formatPhoneHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  // Format +90 5XX XXX XX XX nicely if 12 digits starting with 90
  if (digits.length === 12 && digits.startsWith('90')) {
    return `0${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
  }
  return phone.trim();
}

export function getMapsUrl(restaurant: Restaurant | undefined): string | null {
  if (!restaurant) return null;
  if (restaurant.latitude !== null && restaurant.longitude !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${restaurant.latitude},${restaurant.longitude}`;
  }
  if (restaurant.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`;
  }
  return null;
}
