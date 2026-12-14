import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Filter,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  UNIFIED_CATEGORIES,
  type MenuItem,
  type Restaurant,
  type UnifiedCategory,
  type WheelFilters,
} from '../types/menu';
import {
  formatPrice,
  getEligibleWheelPool,
  pickWheelSlices,
} from '../utils/wheelLogic';
import { KulaSofrasiWheel } from './KulaSofrasiWheel';
import { WinnerModal } from './WinnerModal';

interface WheelSectionProps {
  restaurants: Restaurant[];
  items: MenuItem[];
  isDark: boolean;
}

const SLICE_COUNTS = [6, 8, 10, 12] as const;

const BUDGET_PRESETS: Array<{
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { label: 'Tümü', min: null, max: null },
  { label: '150 TL altı', min: null, max: 150 },
  { label: '150–300 TL', min: 150, max: 300 },
  { label: '300–500 TL', min: 300, max: 500 },
  { label: '500 TL+', min: 500, max: null },
];

export function WheelSection({
  restaurants,
  items,
  isDark,
}: WheelSectionProps) {
  const allRestaurantIds = useMemo(
    () => restaurants.map((r) => r.id),
    [restaurants]
  );

  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<
    UnifiedCategory[]
  >(() => [...UNIFIED_CATEGORIES]);
  const [selectedRestaurantIds, setSelectedRestaurantIds] = useState<string[]>(
    () => allRestaurantIds
  );
  const [sliceCount, setSliceCount] = useState<number>(8);
  const [shuffleNonce, setShuffleNonce] = useState<number>(0);
  const [winner, setWinner] = useState<MenuItem | null>(null);
  const [spinTriggerKey, setSpinTriggerKey] = useState<number>(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const filters: WheelFilters = useMemo(() => {
    const parsedMin = minPriceInput.trim() === '' ? null : Number(minPriceInput);
    const parsedMax = maxPriceInput.trim() === '' ? null : Number(maxPriceInput);
    return {
      minPrice:
        parsedMin !== null && Number.isFinite(parsedMin) && parsedMin >= 0
          ? parsedMin
          : null,
      maxPrice:
        parsedMax !== null && Number.isFinite(parsedMax) && parsedMax >= 0
          ? parsedMax
          : null,
      selectedRestaurantIds,
      selectedCategories,
    };
  }, [minPriceInput, maxPriceInput, selectedRestaurantIds, selectedCategories]);

  const eligiblePool = useMemo(
    () => getEligibleWheelPool(items, filters),
    [items, filters]
  );

  const [slices, setSlices] = useState<MenuItem[]>(() =>
    pickWheelSlices(eligiblePool, sliceCount)
  );

  useEffect(() => {
    setSlices(pickWheelSlices(eligiblePool, sliceCount));
  }, [eligiblePool, sliceCount, shuffleNonce]);

  const restaurantMap = useMemo(
    () => new Map(restaurants.map((r) => [r.id, r])),
    [restaurants]
  );

  const toggleCategory = (cat: UnifiedCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleRestaurant = (id: string) => {
    setSelectedRestaurantIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const applyBudgetPreset = (min: number | null, max: number | null) => {
    setMinPriceInput(min === null ? '' : String(min));
    setMaxPriceInput(max === null ? '' : String(max));
  };

  const resetFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    setSelectedCategories([...UNIFIED_CATEGORIES]);
    setSelectedRestaurantIds([...allRestaurantIds]);
    setSliceCount(8);
    setShuffleNonce((n) => n + 1);
  };

  const handleSpinAgain = () => {
    setWinner(null);
    setTimeout(() => {
      setSpinTriggerKey((k) => k + 1);
    }, 80);
  };

  const handleReshuffleAndSpin = () => {
    setWinner(null);
    setShuffleNonce((n) => n + 1);
    setTimeout(() => {
      setSpinTriggerKey((k) => k + 1);
    }, 110);
  };

  const isPresetActive = (min: number | null, max: number | null) =>
    filters.minPrice === min && filters.maxPrice === max;

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Intro Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-3 py-1 text-xs font-bold text-primary">
            <Sparkles size={13} />
            <span>Kararsız Kaldıysan Çarkı Çevir</span>
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Bugün Ne Yesem?
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Bütçeni ve kategorilerini belirle; aynı yemekler arasında yalnızca
            fiyatı en uygun olan seçilip Kula sofrasına dizilsin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((o) => !o)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-card-foreground shadow-xs lg:hidden cursor-pointer"
        >
          <SlidersHorizontal size={16} className="text-primary" />
          <span>{mobileFiltersOpen ? 'Filtreleri Gizle' : 'Filtreleri Aç'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Filters Sidebar */}
        <aside
          className={cn(
            'rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm lg:col-span-5',
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          )}
        >
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div className="flex items-center gap-2 text-base font-bold text-card-foreground">
              <Filter size={17} className="text-primary" />
              <span>Çark Filtreleri</span>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Sıfırla</span>
            </button>
          </div>

          {/* Price Range */}
          <div className="mt-4">
            <label className="text-xs font-bold tracking-wider text-muted-foreground">
              Fiyat Aralığı (TL)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <div>
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  En Az
                </span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="0 TL"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
                />
              </div>
              <div>
                <span className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  En Çok
                </span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Limitsiz"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
                />
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {BUDGET_PRESETS.map((preset) => {
                const active = isPresetActive(preset.min, preset.max);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyBudgetPreset(preset.min, preset.max)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'bg-foreground text-background'
                        : 'bg-secondary text-secondary-foreground hover:text-foreground'
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categories */}
          <div className="mt-5 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold tracking-wider text-muted-foreground">
                Kategoriler ({selectedCategories.length}/
                {UNIFIED_CATEGORIES.length})
              </label>
              <div className="flex gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedCategories([...UNIFIED_CATEGORIES])}
                  className="text-primary hover:underline cursor-pointer"
                >
                  Tümü
                </button>
                <span className="text-border">|</span>
                <button
                  type="button"
                  onClick={() => setSelectedCategories([])}
                  className="text-muted-foreground hover:underline cursor-pointer"
                >
                  Temizle
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {UNIFIED_CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-[color,background-color,box-shadow] cursor-pointer',
                      active
                        ? 'bg-primary text-primary-foreground shadow-2xs'
                        : 'bg-secondary text-secondary-foreground hover:text-foreground'
                    )}
                  >
                    {active && <Check size={12} strokeWidth={3} />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Restaurants */}
          <div className="mt-5 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold tracking-wider text-muted-foreground">
                Restoranlar ({selectedRestaurantIds.length}/
                {restaurants.length})
              </label>
              <button
                type="button"
                onClick={() => setSelectedRestaurantIds([...allRestaurantIds])}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Tümünü Seç
              </button>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {restaurants.map((rest) => {
                const active = selectedRestaurantIds.includes(rest.id);
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => toggleRestaurant(rest.id)}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-[color,background-color,border-color,opacity] cursor-pointer',
                      active
                        ? 'border-primary/40 bg-primary/8 text-card-foreground'
                        : 'border-border bg-background text-muted-foreground opacity-75 hover:opacity-100'
                    )}
                  >
                    <span className="truncate">{rest.name}</span>
                    <span
                      className={cn(
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded-md',
                        active
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-input bg-card'
                      )}
                    >
                      {active && <Check size={11} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slice count + Reshuffle */}
          <div className="mt-5 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold tracking-wider text-muted-foreground">
                Çarktaki Seçenek Sayısı
              </label>
              <div className="flex gap-1">
                {SLICE_COUNTS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setSliceCount(count)}
                    className={cn(
                      'h-8 w-9 rounded-lg text-xs font-bold transition-colors cursor-pointer',
                      sliceCount === count
                        ? 'bg-foreground text-background'
                        : 'bg-secondary text-secondary-foreground hover:text-foreground'
                    )}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShuffleNonce((n) => n + 1)}
              disabled={eligiblePool.length < 2}
              className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Shuffle size={16} />
              <span>Çarkı Yeniden Karıştır</span>
            </button>
          </div>
        </aside>

        {/* Curved Wheel Stage */}
        <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-6 lg:col-span-7">
          {/* Pool Info Banner */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-muted px-4 py-2.5 text-xs sm:text-sm">
            <span className="font-medium text-card-foreground">
              Filtreye uyan{' '}
              <strong className="font-extrabold text-primary">
                {eligiblePool.length}
              </strong>{' '}
              benzersiz üründen{' '}
              <strong className="font-extrabold">{slices.length}</strong> tanesi
              çarkta
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Aynı yemeklerde en uygun fiyatlı olan seçilir
            </span>
          </div>

          {eligiblePool.length < 2 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background px-6 py-16 text-center">
              <Sparkles size={32} className="text-primary" />
              <h3 className="mt-3 text-xl font-bold text-foreground">
                Çark için yeterli ürün bulunamadı
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                Çarkı çevirebilmek için seçtiğin filtrelere uyan en az 2 farklı
                ürün gerekiyor. Fiyat aralığını veya kategorileri
                genişletebilirsin.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:opacity-92 cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Filtreleri Sıfırla</span>
              </button>
            </div>
          ) : (
            <>
              <KulaSofrasiWheel
                slices={slices}
                onSpinEnd={(item) => setWinner(item)}
                spinTriggerKey={spinTriggerKey}
                isDark={isDark}
              />

              {/* Compact Current Slices List */}
              <div className="mt-6 border-t border-border pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-xs font-bold tracking-wider text-muted-foreground">
                    Şu An Çarktaki Seçenekler ({slices.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShuffleNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <Shuffle size={12} />
                    <span>Değiştir</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {slices.map((slice) => (
                    <div
                      key={slice.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-foreground">
                          {slice.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {slice.restaurantName}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums shrink-0 rounded-lg bg-secondary px-2 py-1 font-semibold text-primary">
                        {formatPrice(slice.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <WinnerModal
        winner={winner}
        restaurant={winner ? restaurantMap.get(winner.restaurantId) : undefined}
        onClose={() => setWinner(null)}
        onSpinAgain={handleSpinAgain}
        onReshuffleAndSpin={handleReshuffleAndSpin}
      />
    </section>
  );
}
