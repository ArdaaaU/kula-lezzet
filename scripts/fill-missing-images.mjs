import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const MENUS_PATH = path.join(ROOT_DIR, 'src', 'data', 'menus.json');

function normalizeName(name) {
  return (name || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Maps a Turkish menu item (name + rawCategory + category) to a specific,
 * high-precision food photography search query for Wikimedia Commons.
 */
function getDishSearchQuery(item) {
  const n = normalizeName(item.name);
  const rc = normalizeName(item.rawCategory);
  const all = `${n} ${rc}`;

  // Specific non-food / special items
  if (n.includes('playstation') || rc.includes('oyun')) {
    return 'PlayStation DualSense controller gaming';
  }
  if (rc.includes('nargile') || n.includes('marpuç') || n.includes('marpuc')) {
    return 'Turkish hookah shisha lounge';
  }

  // Sauces
  if (rc.includes('sos')) {
    if (n.includes('bbq') || n.includes('barbekü')) return 'barbecue sauce bowl dip';
    if (n.includes('acı') || n.includes('aci')) return 'red chili hot sauce bowl';
    if (n.includes('hardal')) return 'honey mustard sauce bowl';
    if (n.includes('sarımsak') || n.includes('sarimsak') || n.includes('ranch')) {
      return 'garlic ranch dipping sauce bowl';
    }
    return 'dipping sauce small bowl';
  }

  // Specific Beverages & Coffees
  if (n.includes('ube latte')) return 'purple ube iced latte glass';
  if (n.includes('matcha')) return 'matcha latte cup green tea';
  if (n.includes('affagato') || n.includes('affogato')) return 'affogato espresso ice cream';
  if (n.includes('frappe') || n.includes('frappucino') || n.includes('frappuccino')) {
    return 'iced coffee frappe whipped cream';
  }
  if (n.includes('freddo')) return 'espresso freddo iced coffee';
  if (n.includes('ice ') || n.includes('iced') || rc.includes('soğuk kahve')) {
    if (n.includes('mocha')) return 'iced mocha coffee glass';
    if (n.includes('americano')) return 'iced americano black coffee glass';
    if (n.includes('cappuc')) return 'iced cappuccino coffee glass';
    return 'iced latte coffee glass';
  }
  if (n.includes('milkshake') || rc.includes('milkshake') || n.includes('pink done')) {
    if (n.includes('oreo') || n.includes('bisküvi')) return 'oreo cookies milkshake glass';
    if (n.includes('çilek') || n.includes('cilek') || n.includes('frambuaz') || n.includes('pink')) {
      return 'strawberry milkshake glass';
    }
    if (n.includes('çikolata') || n.includes('cikolata')) return 'chocolate milkshake glass';
    if (n.includes('karamel')) return 'caramel milkshake glass';
    if (n.includes('mango') || n.includes('kavun')) return 'mango smoothie milkshake glass';
    if (n.includes('muz')) return 'banana milkshake glass';
    return 'vanilla milkshake glass';
  }
  if (n.includes('espresso') || n.includes('doppio') || n.includes('ristret')) {
    return 'espresso shot coffee cup crema';
  }
  if (n.includes('americano') || n.includes('filtre kahve') || n.includes('nescafe')) {
    return 'black americano filter coffee mug';
  }
  if (n.includes('mocha')) return 'cafe mocha chocolate coffee cup';
  if (n.includes('cappuc') || n.includes('coppuc')) return 'cappuccino latte art cup';
  if (n.includes('flat white')) return 'flat white coffee latte art';
  if (n.includes('macchiato') || n.includes('machiato')) return 'caramel macchiato layered glass';
  if (n.includes('latte')) return 'cafe latte art ceramic cup';
  if (n.includes('salep')) return 'Turkish salep cinnamon cup';
  if (n.includes('ıhlamur') || n.includes('ihlamur')) return 'linden herbal tea cup';
  if (n.includes('ada çayı') || n.includes('ada cayi')) return 'sage herbal tea glass cup';

  // Cold drinks
  if (n.includes('ayran')) return 'Turkish ayran yogurt drink glass';
  if (n.includes('şalgam') || n.includes('salgam')) return 'Turkish salgam turnip juice glass';
  if (n.includes('churchill')) return 'lemon soda lime salt glass';
  if (n.includes('cool lime')) return 'mint lime refresher iced drink';
  if (n.includes('berry hibiscus') || n.includes('hibiscus')) {
    return 'iced hibiscus berry tea glass';
  }
  if (n.includes('kola') || n.includes('cola')) return 'glass of cola with ice';
  if (n.includes('fanta') || n.includes('portakal')) return 'orange soda drink glass ice';
  if (n.includes('ice tea')) return 'iced tea lemon glass';
  if (n.includes('gazoz') || n.includes('soda') || n.includes('hotline')) {
    return 'sparkling soda water lemon glass';
  }
  if (n.includes('meyve suyu') || n.includes('tropicana')) return 'fresh fruit juice glass';
  if (n === 'su') return 'glass of cold water';

  // Desserts & Waffles
  if (n.includes('waffle')) {
    if (n.includes('dondurma')) return 'belgian waffle ice cream chocolate';
    if (n.includes('çilek') || n.includes('oreo')) return 'belgian waffle strawberries chocolate';
    return 'belgian waffle fruit chocolate syrup';
  }
  if (n.includes('cheescake') || n.includes('cheesecake')) return 'slice of cheesecake dessert plate';
  if (n.includes('magnol')) return 'strawberry magnolia pudding cup dessert';
  if (n.includes('red velvet')) return 'red velvet cake slice';
  if (n.includes('ekler')) return 'chocolate eclair pastry';
  if (n.includes('profiterol')) return 'profiteroles chocolate sauce dessert';
  if (n.includes('donut')) return 'glazed chocolate donut';
  if (n.includes('pasta')) return 'chocolate cake slice dessert plate';

  // Breakfast & Bakery
  if (n.includes('serpme kahvaltı') || n.includes('kahvaltı tabağı')) {
    return 'Turkish breakfast table kahvalti';
  }
  if (n.includes('sucuklu yumurta')) return 'sucuklu yumurta Turkish pan eggs';
  if (n.includes('menemen')) return 'Turkish menemen scrambled eggs tomato';
  if (n.includes('omlet')) return 'cheese omelette plate breakfast';
  if (n.includes('börek') || n.includes('borek')) return 'Turkish cheese borek pastry';
  if (n.includes('poğaça') || n.includes('pogaca')) return 'Turkish pogaca savory pastry';
  if (n.includes('kruvasan')) return 'chocolate butter croissant pastry';

  // Burgers & Tosts & Mains
  if (n.includes('burger') || rc.includes('hamburger')) {
    if (n.includes('tavuk') || n.includes('chicken') || n.includes('crispy')) {
      return 'crispy chicken burger fries';
    }
    if (n.includes('mantar') || n.includes('mushroom')) return 'mushroom swiss burger plate';
    if (n.includes('double')) return 'double cheeseburger fries';
    return 'gourmet beef cheeseburger french fries';
  }
  if (n.includes('tost')) return 'grilled cheese toast sandwich';
  if (n.includes('köri') || n.includes('kori')) return 'chicken curry dish plate';
  if (n.includes('tavuklu pilav') || n.includes('pilav')) return 'Turkish tavuk pilav chicken rice';
  if (n.includes('makarna')) return 'creamy alfredo pasta plate';

  // Pizzas
  if (all.includes('pizza') || all.includes('margarita')) {
    if (n.includes('ton') || n.includes('balık')) return 'tuna pizza mozzarella';
    if (n.includes('vejeteryan')) return 'vegetarian vegetable pizza';
    if (n.includes('tavuk') || rc.includes('tavuklu')) return 'barbecue chicken pizza';
    if (n.includes('margarita')) return 'margherita pizza fresh basil';
    if (n.includes('pastırma') || n.includes('kayseri') || n.includes('kavurma') || n.includes('füme') || n.includes('kaburga') || n.includes('antrikot')) {
      return 'gourmet smoked beef meat pizza';
    }
    if (n.includes('mantar')) return 'mushroom pepperoni pizza';
    return 'pepperoni sausage pizza slice';
  }

  return 'delicious restaurant food dish plate';
}

const BAD_EXT_RE = /\.(svg|pdf|ogg|ogv|webm|mp4|tif|tiff|djvu|gif)$/i;
const BAD_TITLE_RE = /(logo|icon|map|flag|coat of arms|diagram|chart|sign|bottle label|patent|wikimedia|wikipedia)/i;

async function searchWikimediaImage(query) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: '8',
    prop: 'imageinfo',
    iiprop: 'url|mime|size',
    iiurlwidth: '640',
    format: 'json',
    origin: '*',
  });

  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'KulaLezzetMenuApp/1.0 (https://github.com/kula-lezzet; contact@kulalezzet.local)',
    },
  });
  if (!res.ok) return null;

  const json = await res.json();
  const pages = Object.values(json?.query?.pages || {});
  pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));

  for (const page of pages) {
    const title = page.title || '';
    if (BAD_EXT_RE.test(title) || BAD_TITLE_RE.test(title)) continue;
    const info = page.imageinfo?.[0];
    if (!info) continue;
    if (!/^image\/(jpeg|png|webp)$/i.test(info.mime || '')) continue;
    if ((info.width || 0) < 300 || (info.height || 0) < 200) continue;

    const candidateUrl = info.thumburl || info.url;
    if (!candidateUrl) continue;

    try {
      const head = await fetch(candidateUrl, {
        method: 'HEAD',
        headers: {
          'User-Agent': 'KulaLezzetMenuApp/1.0 (contact@kulalezzet.local)',
        },
      });
      if (head.ok) {
        return candidateUrl;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

async function main() {
  const raw = await fs.readFile(MENUS_PATH, 'utf8');
  const data = JSON.parse(raw);

  // Step A: Build cross-restaurant photo lookup from existing QrAll photos
  const existingByName = new Map();
  for (const item of data.items) {
    if (!item.imageUrl) continue;
    const key = normalizeName(item.name);
    if (key && !existingByName.has(key)) {
      existingByName.set(key, item.imageUrl);
    }
  }

  let matchedFromMenus = 0;
  const stillMissing = [];

  for (const item of data.items) {
    if (item.imageUrl) continue;
    const key = normalizeName(item.name);
    const localMatch = existingByName.get(key);
    if (localMatch) {
      item.imageUrl = localMatch;
      matchedFromMenus++;
    } else {
      stillMissing.push(item);
    }
  }

  console.log(
    `Matched ${matchedFromMenus} missing images from other restaurants in menus.json.`
  );
  console.log(`Fetching web photos for ${stillMissing.length} remaining items...`);

  // Step B: Deduplicate Wikimedia queries so we fetch each unique dish query once
  const queryToItems = new Map();
  for (const item of stillMissing) {
    const q = getDishSearchQuery(item);
    if (!queryToItems.has(q)) queryToItems.set(q, []);
    queryToItems.get(q).push(item);
  }

  console.log(`Unique Wikimedia food queries: ${queryToItems.size}`);

  let matchedFromWeb = 0;
  const fallbackPool = new Map();

  for (const [query, group] of queryToItems.entries()) {
    let imgUrl = await searchWikimediaImage(query);
    if (!imgUrl) {
      // Retry with shorter 2-word fallback query
      const shortQuery = query.split(' ').slice(0, 2).join(' ');
      imgUrl = await searchWikimediaImage(shortQuery);
    }
    if (imgUrl) {
      for (const item of group) {
        item.imageUrl = imgUrl;
        matchedFromWeb++;
        if (!fallbackPool.has(item.category)) {
          fallbackPool.set(item.category, imgUrl);
        }
      }
      console.log(`  [OK] "${query}" -> ${group.length} item(s)`);
    } else {
      console.warn(`  [MISS] "${query}" (${group.length} items)`);
    }
  }

  // Final safety net: if any query missed, assign a verified image from the same category
  let filledFromCategoryFallback = 0;
  for (const item of data.items) {
    if (item.imageUrl) continue;
    const catImg =
      fallbackPool.get(item.category) ||
      data.items.find((x) => x.category === item.category && x.imageUrl)
        ?.imageUrl ||
      null;
    if (catImg) {
      item.imageUrl = catImg;
      filledFromCategoryFallback++;
    }
  }

  const remainingMissing = data.items.filter((i) => !i.imageUrl).length;
  await fs.writeFile(MENUS_PATH, JSON.stringify(data, null, 2), 'utf8');

  console.log(`\nSummary:`);
  console.log(`  Matched from sibling restaurants: ${matchedFromMenus}`);
  console.log(`  Matched from Wikimedia Commons:   ${matchedFromWeb}`);
  console.log(`  Category fallback:                ${filledFromCategoryFallback}`);
  console.log(`  Remaining without image:          ${remainingMissing}`);
}

main().catch((err) => {
  console.error('fill-missing-images failed:', err);
  process.exit(1);
});
