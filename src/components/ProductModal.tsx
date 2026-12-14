import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, MapPin, Phone, Store, X } from 'lucide-react';
import type { MenuItem, Restaurant } from '../types/menu';
import {
  formatPhoneDisplay,
  formatPhoneHref,
  formatPrice,
  getMapsUrl,
} from '../utils/wheelLogic';
import { FoodImage } from './CategoryPlaceholder';

interface ProductModalProps {
  item: MenuItem | null;
  restaurant: Restaurant | undefined;
  onClose: () => void;
}

export function ProductModal({ item, restaurant, onClose }: ProductModalProps) {
  const reduceMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  const phone = restaurant?.phone || item?.restaurantPhone || '';
  const mapsUrl = getMapsUrl(restaurant);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="product-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="product-card"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm transition-colors hover:bg-card cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="relative h-52 w-full bg-muted">
              <FoodImage
                src={item.imageUrl}
                alt={item.name}
                category={item.category}
                className="h-full w-full"
                iconSize={48}
              />
              <div className="absolute bottom-3 left-3.5 flex items-center gap-2">
                <span className="rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                  {item.rawCategory}
                </span>
                {!item.isStockAvailable && (
                  <span className="rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground">
                    Tükendi
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="product-modal-title"
                  className="text-xl font-extrabold leading-snug text-card-foreground"
                >
                  {item.name}
                </h2>
                <span className="font-mono tabular-nums shrink-0 rounded-xl bg-secondary px-3 py-1 text-sm font-bold text-primary">
                  {formatPrice(item.price)}
                </span>
              </div>

              {item.hasMultipleVariant && (
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  Farklı boyut / porsiyon seçenekleri restoranda mevcuttur.
                </p>
              )}

              {item.description ? (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              ) : (
                <p className="mt-3 text-xs italic text-muted-foreground">
                  Bu ürün için menüde ek malzeme açıklaması yer almıyor.
                </p>
              )}

              <div className="mt-5 rounded-2xl border border-border bg-muted/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-card-foreground">
                    <Store size={16} className="text-primary" />
                    <span>{restaurant?.name || item.restaurantName}</span>
                  </div>
                  {restaurant?.qrAllUrl && (
                    <a
                      href={restaurant.qrAllUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>QrAll Menü</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {restaurant?.address && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {restaurant.address}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {phone && (
                    <a
                      href={formatPhoneHref(phone)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-92"
                    >
                      <Phone size={15} />
                      <span>{formatPhoneDisplay(phone)}</span>
                    </a>
                  )}
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-card-foreground transition-colors hover:bg-secondary"
                    >
                      <MapPin size={15} className="text-primary" />
                      <span>Yol Tarifi</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
