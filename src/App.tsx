import { useEffect, useState } from 'react';
import rawMenuData from './data/menus.json';
import { Header, type AppTab } from './components/Header';
import { MenuExplorer } from './components/MenuExplorer';
import { WheelSection } from './components/WheelSection';
import type { MenuData } from './types/menu';

const menuData = rawMenuData as MenuData;

function formatSyncDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('wheel');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        restaurantCount={menuData.restaurants.length}
        itemCount={menuData.items.length}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <main className="flex-1">
        {activeTab === 'wheel' ? (
          <WheelSection
            restaurants={menuData.restaurants}
            items={menuData.items}
            isDark={isDark}
          />
        ) : (
          <MenuExplorer
            restaurants={menuData.restaurants}
            items={menuData.items}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-border bg-card/70 py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-semibold text-foreground">
            Kula Lezzet — Kula Restoran Menüleri &amp; Bugün Ne Yesem? Çarkı
          </p>
          <p className="mt-1">
            Son menü güncellemesi: {formatSyncDate(menuData.syncedAt)}
          </p>
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-foreground">
            Made By <span className="text-primary">Arda Utancak</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
