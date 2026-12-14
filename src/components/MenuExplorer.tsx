import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CakeSlice,
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  Croissant,
  CupSoda,
  Instagram,
  LayoutGrid,
  List,
  MapPin,
  Phone,
  Pizza,
  Sandwich,
  Search,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  UNIFIED_CATEGORIES,
  type MenuItem,
  type Restaurant,
  type UnifiedCategory,
} from '../types/menu';
import {
  formatPhoneDisplay,
  formatPhoneHref,
  formatPrice,
  getMapsUrl,
} from '../utils/wheelLogic';
import { FoodImage } from './CategoryPlaceholder';
import { ProductModal } from './ProductModal';
import { MenuItemCard } from './ui/menu-item-card';

/**
 * Categorized restaurant menu layout inspired by 21st.dev Restaurant Menu Block (#27052)
 * https://21st.dev/@olewandowski1/components/menu-1
 */
interface MenuExplorerProps {
  restaurants: Restaurant[];
  items: MenuItem[];
}

type SortMode = 'default' | 'price-asc' | 'price-desc' | 'name-asc';
type ViewMode = 'menu' | 'cards';

const CATEGORY_META: Record<
  UnifiedCategory,
  { Icon: typeof Pizza; subtitle: string }
> = {
  Pizza: { Icon: Pizza, subtitle: 'Klasik, tavuklu, kavurmalı ve gurme pizzalar' },
  'Burger & Tost': {
    Icon: Sandwich,
    subtitle: 'Hamburger menüler, tostlar ve sıcak atıştırmalıklar',
  },
  'Yiyecek & Makarna': {
    Icon: UtensilsCrossed,
    subtitle: 'Makarnalar, salatalar ve sıcak tabaklar',
  },
  'Kahvaltı & Fırın': {
    Icon: Croissant,
    subtitle: 'Serpme kahvaltı, omlet ve taze fırın ürünleri',
  },
  'Tatlı & Waffle': {
    Icon: CakeSlice,
    subtitle: 'Waffle, cheesecake, magnolia ve pastalar',
  },
  'Sıcak İçecekler': {
    Icon: Coffee,
    subtitle: 'Espresso bazlı kahveler, Türk kahvesi ve çaylar',
  },
  'Soğuk İçecekler': {
    Icon: CupSoda,
    subtitle: 'Soğuk kahveler, milkshake, frozen ve meşrubatlar',
  },
};

const INITIAL_PREVIEW_PER_SECTION = 8;

export function MenuExplorer({ restaurants, items }: MenuExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | UnifiedCategory
  >('all');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [viewMode, setViewMode] = useState<ViewMode>('menu');
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);

  const restaurantMap = useMemo(
    () => new Map(restaurants.map((r) => [r.id, r])),
    [restaurants]
  );

  const restaurantPriceBounds = useMemo(() => {
    const map = new Map<string, { min: number; max: number }>();
    for (const item of items) {
      if (item.price <= 0) continue;
      const cur = map.get(item.restaurantId);
      if (!cur) {
        map.set(item.restaurantId, { min: item.price, max: item.price });
      } else {
        cur.min = Math.min(cur.min, item.price);
        cur.max = Math.max(cur.max, item.price);
      }
    }
    return map;
  }, [items]);

  // Base filtered items (before category tab) so category badges always reflect live counts
  const baseFilteredItems = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    const minP = minPriceInput.trim() === '' ? null : Number(minPriceInput);
    const maxP = maxPriceInput.trim() === '' ? null : Number(maxPriceInput);

    return items.filter((item) => {
      if (
        selectedRestaurantId !== 'all' &&
        item.restaurantId !== selectedRestaurantId
      ) {
        return false;
      }
      if (minP !== null && Number.isFinite(minP) && item.price < minP) {
        return false;
      }
      if (maxP !== null && Number.isFinite(maxP) && item.price > maxP) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.name} ${item.description} ${item.rawCategory} ${item.category} ${item.restaurantName}`.toLocaleLowerCase(
            'tr-TR'
          );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQuery, selectedRestaurantId, minPriceInput, maxPriceInput]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<UnifiedCategory, number>();
    for (const cat of UNIFIED_CATEGORIES) counts.set(cat, 0);
    for (const item of baseFilteredItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [baseFilteredItems]);

  const filteredItems = useMemo(() => {
    const list =
      selectedCategory === 'all'
        ? baseFilteredItems
        : baseFilteredItems.filter((item) => item.category === selectedCategory);

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => {
        if (a.price <= 0 && b.price > 0) return 1;
        if (b.price <= 0 && a.price > 0) return -1;
        return a.price - b.price;
      });
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortMode === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'tr-TR'));
    }
    return list;
  }, [baseFilteredItems, selectedCategory, sortMode]);

  // Group into ordered culinary sections for clean scanning
  const groupedSections = useMemo(() => {
    const categoriesToShow =
      selectedCategory === 'all' ? UNIFIED_CATEGORIES : [selectedCategory];

    return categoriesToShow
      .map((category) => ({
        category,
        items: filteredItems.filter((i) => i.category === category),
      }))
      .filter((section) => section.items.length > 0);
  }, [filteredItems, selectedCategory]);

  const resetAll = () => {
    setSearchQuery('');
    setSelectedRestaurantId('all');
    setSelectedCategory('all');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSortMode('default');
    setExpandedSections({});
  };

  const toggleSection = (cat: UnifiedCategory) => {
    setExpandedSections((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const hasActiveFilters = Boolean(
    searchQuery ||
      selectedRestaurantId !== 'all' ||
      selectedCategory !== 'all' ||
      minPriceInput ||
      maxPriceInput
  );

  const isSingleFocus =
    selectedCategory !== 'all' || searchQuery.trim().length > 0;

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact Restaurant Selector Strip */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Kula Menü Rehberi
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              Restoran seçerek veya kategoriye göre tüm yemekleri kolayca incele.
            </p>
          </div>
          {selectedRestaurantId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedRestaurantId('all')}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              Tüm Restoranlar
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {restaurants.map((rest) => {
            const isSelected = selectedRestaurantId === rest.id;
            const bounds = restaurantPriceBounds.get(rest.id);
            const mapsUrl = getMapsUrl(rest);

            return (
              <div
                key={rest.id}
                onClick={() =>
                  setSelectedRestaurantId((prev) =>
                    prev === rest.id ? 'all' : rest.id
                  )
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedRestaurantId((prev) =>
                      prev === rest.id ? 'all' : rest.id
                    );
                  }
                }}
                className={cn(
                  'flex flex-col justify-between rounded-2xl border bg-card p-3.5 text-card-foreground shadow-xs transition-[color,background-color,border-color,box-shadow,transform] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isSelected
                    ? 'border-primary ring-2 ring-primary/35'
                    : 'border-border hover:-translate-y-0.5 hover:shadow-md'
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                        <Store size={14} />
                      </span>
                      <h3 className="text-sm font-bold leading-tight text-card-foreground">
                        {rest.name}
                      </h3>
                    </div>
                    {isSelected && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                        Seçili
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-medium text-muted-foreground">
                    {rest.itemCount} ürün
                    {bounds
                      ? ` · ${formatPrice(bounds.min)} – ${formatPrice(bounds.max)}`
                      : ''}
                  </p>

                  {rest.workingHours && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <Clock size={11} />
                      <span>{rest.workingHours}</span>
                    </p>
                  )}
                </div>

                <div
                  className="mt-3 flex items-center gap-1.5 border-t border-border pt-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  {rest.phone && (
                    <a
                      href={formatPhoneHref(rest.phone)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      <Phone size={11} />
                      <span>{formatPhoneDisplay(rest.phone)}</span>
                    </a>
                  )}
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${rest.name} konum`}
                      className="inline-flex items-center justify-center rounded-lg bg-secondary p-1.5 text-muted-foreground hover:text-primary"
                    >
                      <MapPin size={13} />
                    </a>
                  )}
                  {rest.instagramUrl && (
                    <a
                      href={rest.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${rest.name} Instagram`}
                      className="inline-flex items-center justify-center rounded-lg bg-secondary p-1.5 text-muted-foreground hover:text-primary"
                    >
                      <Instagram size={13} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search, Filter & Category Navigation Card */}
      <div className="mb-6 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Yemek, malzeme veya restoran ara (örn. Waffle, Pizza)..."
              className="w-full rounded-xl border border-border bg-background py-2.5 pr-9 pl-10 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Min / Max */}
          <div className="grid grid-cols-2 gap-2 md:col-span-3">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="Min TL"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
            />
            <input
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="Max TL"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
            />
          </div>

          {/* Sort + View toggle */}
          <div className="flex items-center gap-2 md:col-span-4">
            <div className="relative flex-1">
              <ArrowUpDown
                size={14}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sıralama"
                className="w-full appearance-none rounded-xl border border-border bg-background py-2.5 pr-3 pl-8 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 cursor-pointer"
              >
                <option value="default">Önerilen</option>
                <option value="price-asc">En Ucuz</option>
                <option value="price-desc">En Pahalı</option>
                <option value="name-asc">A–Z</option>
              </select>
            </div>

            <div
              role="group"
              aria-label="Görünüm modu"
              className="inline-flex shrink-0 rounded-xl border border-border bg-background p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('menu')}
                aria-pressed={viewMode === 'menu'}
                title="Menü Listesi"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  viewMode === 'menu'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <List size={14} />
                <span className="hidden sm:inline">Liste</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                title="Fotoğraflı Kartlar"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  viewMode === 'cards'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutGrid size={14} />
                <span className="hidden sm:inline">Kart</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills with Icons & Live Counts */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-border pt-3.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
              selectedCategory === 'all'
                ? 'bg-foreground text-background'
                : 'bg-secondary text-secondary-foreground hover:text-foreground'
            )}
          >
            <span>Tümü</span>
            <span className="font-mono text-[11px] opacity-75">
              {baseFilteredItems.length}
            </span>
          </button>

          {UNIFIED_CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat) ?? 0;
            const Icon = CATEGORY_META[cat].Icon;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                disabled={count === 0 && !active}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                  active
                    ? 'bg-primary text-primary-foreground shadow-2xs'
                    : 'bg-secondary text-secondary-foreground hover:text-foreground'
                )}
              >
                <Icon size={13} />
                <span>{cat}</span>
                <span className="font-mono text-[11px] opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="mb-4 flex items-center justify-between text-sm">
        <p className="font-medium text-muted-foreground">
          <strong className="font-bold text-foreground">
            {filteredItems.length}
          </strong>{' '}
          ürün ·{' '}
          <strong className="font-bold text-foreground">
            {groupedSections.length}
          </strong>{' '}
          kategori
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAll}
            className="text-xs font-bold text-primary hover:underline cursor-pointer"
          >
            Filtreleri Temizle
          </button>
        )}
      </div>

      {/* Empty State */}
      {groupedSections.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-xl font-bold text-foreground">
            Aramana uygun ürün bulunamadı
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Farklı bir arama kelimesi deneyebilir veya filtreleri
            temizleyebilirsin.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-92 cursor-pointer"
          >
            Filtreleri Temizle
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {groupedSections.map(({ category, items: sectionItems }) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.Icon;
            const isExpanded =
              isSingleFocus || Boolean(expandedSections[category]);
            const visibleItems = isExpanded
              ? sectionItems
              : sectionItems.slice(0, INITIAL_PREVIEW_PER_SECTION);
            const hiddenCount = sectionItems.length - visibleItems.length;

            return (
              <div
                key={category}
                className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs sm:p-6"
              >
                {/* Course Section Header */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                      <Icon size={20} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-extrabold tracking-tight text-card-foreground">
                          {category}
                        </h3>
                        <span className="font-mono rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-secondary-foreground">
                          {sectionItems.length}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {meta.subtitle}
                      </p>
                    </div>
                  </div>

                  {!isSingleFocus && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer"
                    >
                      Sadece bu kategoriyi aç
                    </button>
                  )}
                </div>

                {/* View Mode 1: 21st.dev Restaurant Menu Editorial Two-Column Course List */}
                {viewMode === 'menu' ? (
                  <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
                    {visibleItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setActiveItem(item)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveItem(item);
                          }
                        }}
                        className="group flex items-start gap-3.5 rounded-xl p-2 -mx-2 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                          <FoodImage
                            src={item.imageUrl}
                            alt={item.name}
                            category={item.category}
                            className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                            iconSize={22}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          {/* Dish Name .... Price (21st Restaurant Menu dotted leader line) */}
                          <div className="flex items-baseline gap-2">
                            <h4 className="truncate text-sm font-bold text-card-foreground group-hover:text-primary transition-colors">
                              {item.name}
                            </h4>
                            <span
                              aria-hidden="true"
                              className="min-w-[16px] flex-1 border-b border-dotted border-border/90"
                            />
                            <span className="font-mono tabular-nums shrink-0 text-sm font-bold text-primary">
                              {formatPrice(item.price)}
                            </span>
                          </div>

                          {item.description && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {item.description}
                            </p>
                          )}

                          <div
                            className="mt-1.5 flex items-center justify-between gap-2 text-[11px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                              <span className="truncate font-semibold text-foreground/85">
                                {item.restaurantName}
                              </span>
                              <span>·</span>
                              <span className="truncate">{item.rawCategory}</span>
                              {!item.isStockAvailable && (
                                <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-[10px] font-bold text-destructive">
                                  Tükendi
                                </span>
                              )}
                            </div>

                            {item.restaurantPhone && (
                              <a
                                href={formatPhoneHref(item.restaurantPhone)}
                                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                              >
                                <Phone size={10} />
                                <span>Ara</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* View Mode 2: 21st.dev MenuItemCard Photo Grid */
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleItems.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        onSelect={setActiveItem}
                      />
                    ))}
                  </div>
                )}

                {/* Expand / Collapse button when viewing all categories */}
                {!isSingleFocus && sectionItems.length > INITIAL_PREVIEW_PER_SECTION && (
                  <div className="mt-5 flex justify-center border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => toggleSection(category)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-4 py-2 text-xs font-bold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp size={14} />
                          <span>Daha Az Göster</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown size={14} />
                          <span>
                            {category} kategorisinde +{hiddenCount} ürün daha göster
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ProductModal
        item={activeItem}
        restaurant={
          activeItem ? restaurantMap.get(activeItem.restaurantId) : undefined
        }
        onClose={() => setActiveItem(null)}
      />
    </section>
  );
}
