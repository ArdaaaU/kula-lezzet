export type UnifiedCategory =
  | 'Pizza'
  | 'Burger & Tost'
  | 'Yiyecek & Makarna'
  | 'Kahvaltı & Fırın'
  | 'Tatlı & Waffle'
  | 'Sıcak İçecekler'
  | 'Soğuk İçecekler';

export const UNIFIED_CATEGORIES: UnifiedCategory[] = [
  'Pizza',
  'Burger & Tost',
  'Yiyecek & Makarna',
  'Kahvaltı & Fırın',
  'Tatlı & Waffle',
  'Sıcak İçecekler',
  'Soğuk İçecekler',
];

export interface Restaurant {
  id: string;
  tenantId: string;
  channelId: string;
  name: string;
  phone: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  workingHours: string | null;
  instagramUrl: string | null;
  instagramHandle: string | null;
  logoUrl: string | null;
  announcement: string;
  qrAllUrl: string;
  categoryCount: number;
  itemCount: number;
}

export interface MenuItem {
  id: string;
  productId: string;
  restaurantId: string;
  restaurantName: string;
  restaurantPhone: string;
  name: string;
  description: string;
  price: number;
  rawCategory: string;
  category: UnifiedCategory;
  imageUrl: string | null;
  isStockAvailable: boolean;
  hasMultipleVariant: boolean;
}

export interface MenuData {
  syncedAt: string;
  restaurants: Restaurant[];
  items: MenuItem[];
}

export interface WheelFilters {
  minPrice: number | null;
  maxPrice: number | null;
  selectedRestaurantIds: string[];
  selectedCategories: UnifiedCategory[];
}
