import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import type { MenuItem, Restaurant } from '../types/menu';
import {
  formatPhoneDisplay,
  formatPhoneHref,
  formatPrice,
  getMapsUrl,
} from '../utils/wheelLogic';
import { FoodImage } from './CategoryPlaceholder';

interface WinnerModalProps {
  winner: MenuItem | null;
  restaurant: Restaurant | undefined;
  onClose: () => void;
  onSpinAgain: () => void;
  onReshuffleAndSpin: () => void;
}

export function WinnerModal({
  winner,
  restaurant,
  onClose,
  onSpinAgain,
  onReshuffleAndSpin,
}: WinnerModalProps) {
  const reduceMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!winner) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [winner, onClose]);

  const phone = restaurant?.phone || winner?.restaurantPhone || '';
  const mapsUrl = getMapsUrl(restaurant);

  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          key="winner-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="winner-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="winner-card"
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
              className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur-xs transition-colors hover:bg-card cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="relative h-52 w-full overflow-hidden bg-muted">
              <FoodImage
                src={winner.imageUrl}
                alt={winner.name}
                category={winner.category}
                className="h-full w-full"
                iconSize={52}
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
              <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-sm">
                <Sparkles size={13} />
                <span>Bugünün Seçimi</span>
              </div>
              <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-2 text-white">
                <span className="rounded-lg bg-black/50 px-2.5 py-1 text-xs font-semibold backdrop-blur-xs">
                  {winner.rawCategory}
                </span>
                <span className="font-mono tabular-nums rounded-xl bg-primary px-3 py-1 text-base font-bold text-primary-foreground shadow-sm">
                  {formatPrice(winner.price)}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <h2
                id="winner-modal-title"
                className="text-2xl font-extrabold leading-tight text-card-foreground"
              >
                {winner.name}
              </h2>

              {winner.description && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {winner.description}
                </p>
              )}

              <div className="mt-4 rounded-2xl border border-border bg-muted/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                      <Store size={14} />
                      <span>Restoran</span>
                    </div>
                    <p className="mt-0.5 text-lg font-bold text-card-foreground">
                      {restaurant?.name || winner.restaurantName}
                    </p>
                  </div>
                  {restaurant?.workingHours && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {restaurant.workingHours}
                    </span>
                  )}
                </div>

                {phone && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <a
                      href={formatPhoneHref(phone)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-92"
                    >
                      <Phone size={15} />
                      <span>Hemen Ara · {formatPhoneDisplay(phone)}</span>
                    </a>
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-card-foreground transition-colors hover:bg-secondary"
                      >
                        <MapPin size={15} className="text-primary" />
                        <span>Konum</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onSpinAgain}
                  className="flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-3 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:text-foreground cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>Tekrar Çevir</span>
                </button>
                <button
                  type="button"
                  onClick={onReshuffleAndSpin}
                  className="flex items-center justify-center gap-2 rounded-xl bg-foreground px-3 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <RefreshCw size={15} />
                  <span>Karıştır &amp; Çevir</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
