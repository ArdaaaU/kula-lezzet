import { useState } from 'react';
import {
  CakeSlice,
  Coffee,
  Croissant,
  CupSoda,
  Pizza,
  Sandwich,
  UtensilsCrossed,
} from 'lucide-react';
import type { UnifiedCategory } from '../types/menu';
import { cn } from '../lib/utils';

interface CategoryStyle {
  classes: string;
  Icon: typeof Pizza;
}

const CATEGORY_STYLES: Record<UnifiedCategory, CategoryStyle> = {
  Pizza: {
    classes:
      'bg-gradient-to-br from-orange-100 to-amber-50 text-orange-700 dark:from-orange-950/60 dark:to-amber-950/40 dark:text-orange-300',
    Icon: Pizza,
  },
  'Burger & Tost': {
    classes:
      'bg-gradient-to-br from-amber-100 to-orange-50 text-amber-800 dark:from-amber-950/60 dark:to-orange-950/40 dark:text-amber-300',
    Icon: Sandwich,
  },
  'Yiyecek & Makarna': {
    classes:
      'bg-gradient-to-br from-rose-100 to-orange-50 text-rose-800 dark:from-rose-950/60 dark:to-orange-950/40 dark:text-rose-300',
    Icon: UtensilsCrossed,
  },
  'Kahvaltı & Fırın': {
    classes:
      'bg-gradient-to-br from-yellow-100 to-amber-50 text-amber-700 dark:from-yellow-950/60 dark:to-amber-950/40 dark:text-yellow-300',
    Icon: Croissant,
  },
  'Tatlı & Waffle': {
    classes:
      'bg-gradient-to-br from-pink-100 to-rose-50 text-pink-700 dark:from-pink-950/60 dark:to-rose-950/40 dark:text-pink-300',
    Icon: CakeSlice,
  },
  'Sıcak İçecekler': {
    classes:
      'bg-gradient-to-br from-stone-200 to-amber-50 text-stone-700 dark:from-stone-800 dark:to-stone-900 dark:text-amber-200',
    Icon: Coffee,
  },
  'Soğuk İçecekler': {
    classes:
      'bg-gradient-to-br from-sky-100 to-cyan-50 text-sky-700 dark:from-sky-950/60 dark:to-cyan-950/40 dark:text-sky-300',
    Icon: CupSoda,
  },
};

export function CategoryPlaceholder({
  category,
  className = '',
  iconSize = 28,
}: {
  category: UnifiedCategory;
  className?: string;
  iconSize?: number;
}) {
  const style = CATEGORY_STYLES[category] ?? CATEGORY_STYLES['Yiyecek & Makarna'];
  const Icon = style.Icon;
  return (
    <div
      className={cn('flex items-center justify-center', style.classes, className)}
      aria-hidden="true"
    >
      <Icon size={iconSize} strokeWidth={1.75} />
    </div>
  );
}

export function FoodImage({
  src,
  alt,
  category,
  className = '',
  iconSize = 32,
}: {
  src: string | null;
  alt: string;
  category: UnifiedCategory;
  className?: string;
  iconSize?: number;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <CategoryPlaceholder
        category={category}
        className={className}
        iconSize={iconSize}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
    />
  );
}
