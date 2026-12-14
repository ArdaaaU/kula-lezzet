import { motion, useReducedMotion } from 'framer-motion';
import { Phone, Store } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { MenuItem } from '../../types/menu';
import { formatPhoneHref, formatPrice } from '../../utils/wheelLogic';
import { FoodImage } from '../CategoryPlaceholder';

/**
 * Adapted from 21st.dev Menu Item Card (#7794)
 * https://21st.dev/@ravikatiyar162/components/menu-item-card
 */
interface MenuItemCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  className?: string;
}

export function MenuItemCard({ item, onSelect, className }: MenuItemCardProps) {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <motion.article
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2 }}
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xs transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
        className
      )}
    >
      {/* Image & Hover Reveal CTA */}
      <div className="relative h-44 w-full overflow-hidden bg-muted">
        <FoodImage
          src={item.imageUrl}
          alt={item.name}
          category={item.category}
          className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-105"
          iconSize={36}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        <span className="absolute top-3 left-3 rounded-full bg-card/92 px-2.5 py-1 text-[11px] font-semibold text-card-foreground shadow-xs backdrop-blur-sm">
          {item.rawCategory}
        </span>

        {!item.isStockAvailable && (
          <span className="absolute top-3 right-3 rounded-full bg-destructive px-2.5 py-1 text-[11px] font-bold text-destructive-foreground">
            Tükendi
          </span>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <span className="translate-y-2 rounded-xl border border-white/25 bg-card/90 px-4 py-1.5 text-xs font-bold text-card-foreground opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
            Detayları Gör
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold leading-snug text-card-foreground">
              {item.name}
            </h3>
            <span className="font-mono tabular-nums shrink-0 rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
              {formatPrice(item.price)}
            </span>
          </div>

          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>

        <div
          className="mt-3.5 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-card-foreground">
            <Store size={13} className="shrink-0 text-primary" />
            <span className="truncate">{item.restaurantName}</span>
          </span>

          {item.restaurantPhone && (
            <a
              href={formatPhoneHref(item.restaurantPhone)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Phone size={11} />
              <span>Ara</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
