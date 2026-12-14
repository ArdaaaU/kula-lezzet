import { motion } from 'framer-motion';
import { Disc3, MapPin, Moon, Sun, Utensils } from 'lucide-react';
import { cn } from '../lib/utils';

export type AppTab = 'wheel' | 'menus';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  restaurantCount: number;
  itemCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
}

const TABS: Array<{ id: AppTab; label: string; Icon: typeof Disc3 }> = [
  { id: 'wheel', label: 'Bugün Ne Yesem?', Icon: Disc3 },
  { id: 'menus', label: 'Tüm Menüler', Icon: Utensils },
];

export function Header({
  activeTab,
  onTabChange,
  restaurantCount,
  itemCount,
  isDark,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <Utensils size={19} strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                  Kula Lezzet
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                  <MapPin size={11} className="text-primary" />
                  Kula
                </span>
              </div>
              <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                <span>
                  {restaurantCount} restoran · {itemCount} menü ürünü
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-foreground/85">
                  Made By <span className="text-primary">Arda Utancak</span>
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-secondary text-secondary-foreground transition-colors hover:text-foreground sm:hidden cursor-pointer"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Animated sliding tab switcher inspired by 21st.dev Animated Tabs */}
          <nav
            aria-label="Ana sekmeler"
            className="relative grid flex-1 grid-cols-2 rounded-xl border border-border bg-muted p-1 sm:flex-initial"
          >
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={cn(
                    'relative z-10 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
                    active
                      ? 'text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-primary shadow-xs"
                    />
                  )}
                  <Icon size={15} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
            title={isDark ? 'Açık tema' : 'Koyu tema'}
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground sm:flex cursor-pointer"
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
}
