import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Loader2,
  Sparkles,
  Store,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { MenuItem } from '../types/menu';
import { formatPrice } from '../utils/wheelLogic';
import { FoodImage } from './CategoryPlaceholder';

/**
 * Original "Kula Sofrası" circular rotating artisan copper & stone serving platter (Döner Sini).
 * Plates orbit a circular platter; the top 12 o'clock serving arch spotlights the active dish.
 */
interface KulaSofrasiWheelProps {
  slices: MenuItem[];
  onSpinEnd: (winner: MenuItem) => void;
  spinTriggerKey?: number;
  isDark: boolean;
}

function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function KulaSofrasiWheel({
  slices,
  onSpinEnd,
  spinTriggerKey = 0,
  isDark,
}: KulaSofrasiWheelProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const count = slices.length;

  const [rotation, setRotation] = useState(0); // in item-index units
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const platterRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef(0);
  const selectedRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const dragStartAngleRef = useRef(0);
  const dragStartRotRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setIsSpinning(false);
    }
    const safe = wrapIndex(selectedRef.current, Math.max(count, 1));
    selectedRef.current = safe;
    rotationRef.current = safe;
    setSelectedIndex(safe);
    setRotation(safe);
  }, [slices, count]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const playTick = useCallback(() => {
    if (!soundEnabledRef.current) return;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch {
      // Optional audio
    }
  }, []);

  const playWinChime = useCallback(() => {
    if (!soundEnabledRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + i * 0.075;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.32);
      });
    } catch {
      // Optional audio
    }
  }, []);

  const commitRotation = useCallback(
    (nextRot: number, withTick = false) => {
      rotationRef.current = nextRot;
      setRotation(nextRot);
      if (count <= 0) return;
      const idx = wrapIndex(Math.round(nextRot), count);
      if (idx !== selectedRef.current) {
        selectedRef.current = idx;
        setSelectedIndex(idx);
        if (withTick) playTick();
      }
    },
    [count, playTick]
  );

  const animateTo = useCallback(
    (targetRot: number, durationMs: number, onComplete?: () => void) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const startRot = rotationRef.current;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        commitRotation(startRot + (targetRot - startRot) * eased, true);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          commitRotation(targetRot, false);
          onComplete?.();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [commitRotation]
  );

  const spin = useCallback(() => {
    if (isSpinning || count < 2) return;
    setIsSpinning(true);

    const currentRounded = Math.round(rotationRef.current);
    const currentIndex = wrapIndex(currentRounded, count);
    const targetIndex = Math.floor(Math.random() * count);

    let forwardDelta = (targetIndex - currentIndex + count) % count;
    if (forwardDelta === 0) forwardDelta = count;

    const extraLoops = reduceMotion ? 1 : count <= 6 ? 4 : 3;
    const targetRot = currentRounded + extraLoops * count + forwardDelta;

    animateTo(targetRot, reduceMotion ? 450 : 4200, () => {
      setIsSpinning(false);
      playWinChime();
      const winner = slices[targetIndex];
      if (winner) {
        onSpinEnd(winner);
      }
    });
  }, [animateTo, count, isSpinning, onSpinEnd, playWinChime, reduceMotion, slices]);

  const stepPlatter = (delta: number) => {
    if (isSpinning || count < 2) return;
    animateTo(Math.round(rotationRef.current) + delta, reduceMotion ? 80 : 320);
  };

  const focusPlate = (index: number) => {
    if (isSpinning || count < 2) return;
    const currentRounded = Math.round(rotationRef.current);
    const currentIdx = wrapIndex(currentRounded, count);
    let delta = index - currentIdx;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    animateTo(currentRounded + delta, reduceMotion ? 80 : 360);
  };

  const getPointerAngle = (clientX: number, clientY: number) => {
    const el = platterRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isSpinning || !e.isPrimary || e.button !== 0 || count < 2) return;
    // Don't hijack button clicks on plates or center hub
    if ((e.target as HTMLElement).closest('button')) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    draggingRef.current = true;
    setIsDragging(true);
    dragStartAngleRef.current = getPointerAngle(e.clientX, e.clientY);
    dragStartRotRef.current = rotationRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || isSpinning) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    let deltaRad = angle - dragStartAngleRef.current;
    while (deltaRad > Math.PI) deltaRad -= 2 * Math.PI;
    while (deltaRad < -Math.PI) deltaRad += 2 * Math.PI;
    const deltaItems = (-deltaRad / (2 * Math.PI)) * count;
    commitRotation(dragStartRotRef.current + deltaItems, true);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    animateTo(Math.round(rotationRef.current), reduceMotion ? 60 : 240);
  };

  const lastTriggerRef = useRef(spinTriggerKey);
  useEffect(() => {
    if (spinTriggerKey !== lastTriggerRef.current) {
      lastTriggerRef.current = spinTriggerKey;
      spin();
    }
  }, [spinTriggerKey, spin]);

  const safeIndex = wrapIndex(selectedIndex, Math.max(count, 1));
  const activeItem = slices[safeIndex];
  if (!activeItem) return null;

  const rotationDeg = (-rotation / Math.max(count, 1)) * 360;
  // Orbit radius as % of platter container (center is 50%, 50%)
  const orbitRadiusPct = 36.5;

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Top 12 o'clock "Şefin Seçimi" Serving Arch */}
      <div className="relative isolate flex w-full max-w-[440px] flex-col items-center pt-5">
        <div className="z-20 -mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary px-3.5 py-1 text-[11px] font-bold tracking-wide text-primary-foreground shadow-md">
          <Flame size={12} />
          <span>ŞEFİN SEÇİMİ</span>
        </div>
        <div
          aria-hidden="true"
          className="z-20 mb-1 h-0 w-0 border-x-[8px] border-t-[9px] border-x-transparent border-t-primary drop-shadow-xs"
        />

        {/* Circular Copper & Sandstone Rotating Platter (Döner Sini) */}
        <div
          ref={platterRef}
          role="region"
          aria-label="Kula Sofrası döner tepsi çarkı"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className={cn(
            'relative aspect-square w-full max-w-[420px] select-none touch-none',
            isSpinning
              ? 'cursor-wait'
              : isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
          )}
        >
          {/* Artisan Copper & Stone Sini SVG Base */}
          <svg
            viewBox="0 0 400 400"
            className="h-full w-full drop-shadow-xl"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="siniStone" cx="50%" cy="45%" r="55%">
                <stop
                  offset="0%"
                  stopColor={isDark ? '#3a342e' : '#fbf6ee'}
                />
                <stop
                  offset="72%"
                  stopColor={isDark ? '#2a2520' : '#efe5d5'}
                />
                <stop
                  offset="100%"
                  stopColor={isDark ? '#211d19' : '#e2d2bc'}
                />
              </radialGradient>
              <linearGradient id="copperRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e29a6b" />
                <stop offset="45%" stopColor="#c96442" />
                <stop offset="100%" stopColor="#8a3d24" />
              </linearGradient>
              <radialGradient id="topGlow" cx="50%" cy="13%" r="26%">
                <stop
                  offset="0%"
                  stopColor={isDark ? 'rgba(217,119,87,0.34)' : 'rgba(201,100,66,0.22)'}
                />
                <stop offset="100%" stopColor="rgba(201,100,66,0)" />
              </radialGradient>
            </defs>

            {/* Outer hammered copper tray rim */}
            <circle
              cx="200"
              cy="200"
              r="194"
              fill="url(#copperRim)"
            />
            {/* Inner stone platter surface */}
            <circle
              cx="200"
              cy="200"
              r="185"
              fill="url(#siniStone)"
              stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(138,61,36,0.18)'}
              strokeWidth="1.5"
            />
            {/* Warm spotlight glow behind 12 o'clock winner position */}
            <circle cx="200" cy="200" r="184" fill="url(#topGlow)" />

            {/* Rotating ornamental Aegean compass & copper spoke lines */}
            <g transform={`rotate(${rotationDeg} 200 200)`}>
              {/* Outer scalloped dotted ring */}
              <circle
                cx="200"
                cy="200"
                r="175"
                fill="none"
                stroke={isDark ? 'rgba(226,154,107,0.26)' : 'rgba(201,100,66,0.28)'}
                strokeWidth="1.5"
                strokeDasharray="3 8"
              />
              {/* Plate orbit guide ring */}
              <circle
                cx="200"
                cy="200"
                r="146"
                fill="none"
                stroke={isDark ? 'rgba(255,255,255,0.07)' : 'rgba(138,61,36,0.14)'}
                strokeWidth="1.2"
              />
              {/* Subtle radial serving dividers */}
              {slices.map((s, i) => {
                const a = ((i + 0.5) / count) * 2 * Math.PI - Math.PI / 2;
                const x1 = 200 + Math.cos(a) * 62;
                const y1 = 200 + Math.sin(a) * 62;
                const x2 = 200 + Math.cos(a) * 181;
                const y2 = 200 + Math.sin(a) * 181;
                return (
                  <line
                    key={s.id}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(138,61,36,0.1)'}
                    strokeWidth="1"
                  />
                );
              })}
            </g>

            {/* Inner decorative brass ring */}
            <circle
              cx="200"
              cy="200"
              r="58"
              fill="none"
              stroke="url(#copperRim)"
              strokeWidth="2.5"
              opacity="0.7"
            />
          </svg>

          {/* Orbiting Artisan Ceramic Plates */}
          {slices.map((item, index) => {
            // Angle: index === rotation places item at -PI/2 (12 o'clock)
            const angleRad =
              ((index - rotation) / count) * 2 * Math.PI - Math.PI / 2;
            const xPct = 50 + Math.cos(angleRad) * orbitRadiusPct;
            const yPct = 50 + Math.sin(angleRad) * orbitRadiusPct;
            const isTop = index === safeIndex;
            const plateSizeClass =
              count >= 11
                ? 'h-[17.5%] w-[17.5%]'
                : count >= 9
                  ? 'h-[19.5%] w-[19.5%]'
                  : 'h-[21.5%] w-[21.5%]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => focusPlate(index)}
                aria-label={`${item.name} — ${formatPrice(item.price)} (${item.restaurantName})`}
                aria-pressed={isTop}
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  zIndex: isTop ? 20 : 10,
                  transform: `translate(-50%, -50%) scale(${isTop ? 1.24 : 0.94})`,
                }}
                className={cn(
                  'group absolute rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  plateSizeClass
                )}
              >
                {/* Ceramic rim */}
                <div
                  className={cn(
                    'relative h-full w-full rounded-full p-[3px] transition-shadow',
                    isTop
                      ? 'bg-primary shadow-[0_8px_22px_rgba(201,100,66,0.45)] ring-2 ring-white'
                      : 'bg-gradient-to-br from-amber-200/90 to-orange-900/40 shadow-md opacity-92 hover:opacity-100 dark:from-amber-700/70 dark:to-stone-900'
                  )}
                >
                  <div className="h-full w-full overflow-hidden rounded-full border-2 border-white/95 bg-card">
                    <FoodImage
                      src={item.imageUrl}
                      alt={item.name}
                      category={item.category}
                      className="h-full w-full"
                      iconSize={20}
                    />
                  </div>
                </div>

                {/* Floating mini price tag on the active top plate */}
                {isTop && (
                  <span className="font-mono tabular-nums pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/80 bg-foreground px-2 py-0.5 text-[10px] font-bold text-background shadow-sm">
                    {formatPrice(item.price)}
                  </span>
                )}
              </button>
            );
          })}

          {/* Center Brass/Terracotta Spin Medallion */}
          <button
            type="button"
            onClick={spin}
            disabled={isSpinning || count < 2}
            aria-label="Sofrayı çevir"
            className="absolute top-1/2 left-1/2 z-20 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-[3px] border-amber-200/90 bg-gradient-to-br from-[#d97757] via-[#c96442] to-[#983f22] text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isSpinning ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <UtensilsCrossed size={19} strokeWidth={2.2} />
            )}
            <span className="mt-1 text-[11px] font-extrabold tracking-wider sm:text-xs">
              {isSpinning ? 'DÖNÜYOR' : 'ÇEVİR'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Chef Spotlight Card for the 12 o'clock dish */}
      <div className="w-full max-w-[460px] rounded-2xl border border-border bg-muted/65 p-3.5 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-card">
            <FoodImage
              src={activeItem.imageUrl}
              alt={activeItem.name}
              category={activeItem.category}
              className="h-full w-full"
              iconSize={22}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-base font-extrabold text-foreground">
                {activeItem.name}
              </h3>
              <span className="font-mono tabular-nums shrink-0 rounded-lg bg-primary/14 px-2.5 py-0.5 text-xs font-bold text-primary">
                {formatPrice(activeItem.price)}
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Store size={12} className="shrink-0 text-primary" />
              <span className="truncate">{activeItem.restaurantName}</span>
              <span>·</span>
              <span className="truncate">{activeItem.rawCategory}</span>
            </p>
            {activeItem.description && (
              <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                {activeItem.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tactile Controls Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => stepPlatter(-1)}
          disabled={isSpinning || count < 2}
          aria-label="Önceki tabak"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-secondary disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={spin}
          disabled={isSpinning || count < 2}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-base font-bold text-primary-foreground shadow-md transition-[opacity,transform] hover:opacity-92 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isSpinning ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Sparkles size={17} />
          )}
          <span>{isSpinning ? 'Sofrada Dönüyor...' : 'Sofrayı Çevir!'}</span>
        </button>

        <button
          type="button"
          onClick={() => stepPlatter(1)}
          disabled={isSpinning || count < 2}
          aria-label="Sonraki tabak"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-secondary disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight size={18} />
        </button>

        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{soundEnabled ? 'Ses Açık' : 'Sessiz'}</span>
        </button>
      </div>
    </div>
  );
}
