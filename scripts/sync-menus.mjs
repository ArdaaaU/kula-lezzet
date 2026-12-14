import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'menus.json');

const SOURCES = [
  {
    id: 'pizza-burada',
    tenantId: '3a1eabee-d539-5ba0-206f-33847c22827f',
    channelId: '3a1eabee-f152-4883-33c9-e1cceed712e6',
    qrAllUrl:
      'https://view.qrall.co/tr?tenantId=3a1eabee-d539-5ba0-206f-33847c22827f&channelId=3a1eabee-f152-4883-33c9-e1cceed712e6',
  },
  {
    id: 'medcezir-cafe',
    tenantId: '3a18d997-bd29-d269-9b96-c738c0748573',
    channelId: '3a18d997-bedd-0357-f90e-c84b911e3f98',
    qrAllUrl:
      'https://view.qrall.co/tr?tenantId=3a18d997-bd29-d269-9b96-c738c0748573&channelId=3a18d997-bedd-0357-f90e-c84b911e3f98',
  },
  {
    id: 'coffee-luck',
    tenantId: '3a1719f8-d770-00ea-63a5-a0e0145a8502',
    channelId: '3a1719f8-d906-d0ad-8b00-dbafa7c274df',
    qrAllUrl:
      'https://view.qrall.co/tr?tenantId=3a1719f8-d770-00ea-63a5-a0e0145a8502&channelId=3a1719f8-d906-d0ad-8b00-dbafa7c274df',
  },
  {
    id: 'story-firin-cafe',
    tenantId: '3a17005b-f93d-665e-6cdf-46db2564bdfd',
    channelId: '3a17005c-36b3-2d89-2f0c-f82c356cede1',
    qrAllUrl:
      'https://view.qrall.co/tr?tenantId=3a17005b-f93d-665e-6cdf-46db2564bdfd&channelId=3a17005c-36b3-2d89-2f0c-f82c356cede1',
  },
];

const UUID_RE = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';

function apiHeaders(tenantId) {
  return {
    Accept: 'application/json',
    'Accept-Language': 'tr',
    __tenant: tenantId,
    Origin: 'https://view.qrall.co',
    Referer: 'https://view.qrall.co/',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  };
}

function htmlHeaders(cookieHeader) {
  const headers = {
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  };
  if (cookieHeader) {
    headers.Cookie = cookieHeader;
  }
  return headers;
}

function decodeHtmlEntities(str) {
  const named = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&ccedil;': 'ç',
    '&Ccedil;': 'Ç',
    '&ouml;': 'ö',
    '&Ouml;': 'Ö',
    '&uuml;': 'ü',
    '&Uuml;': 'Ü',
    '&rsquo;': "'",
    '&lsquo;': "'",
    '&rdquo;': '"',
    '&ldquo;': '"',
    '&ndash;': '–',
    '&mdash;': '—',
  };

  return str
    .replace(/&[a-zA-Z0-9#]+;/g, (entity) => {
      if (named[entity]) return named[entity];
      if (entity.startsWith('&#x') || entity.startsWith('&#X')) {
        const code = parseInt(entity.slice(3, -1), 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
      }
      if (entity.startsWith('&#')) {
        const code = parseInt(entity.slice(2, -1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
      }
      return entity;
    });
}

function cleanText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const withBreaks = raw
    .replace(/<\s*br\s*\/?>/gi, ' ')
    .replace(/<\/\s*(p|div|li|h[1-6])\s*>/gi, ' ');
  const stripped = withBreaks.replace(/<[^>]*>/g, '');
  return decodeHtmlEntities(stripped).replace(/\s+/g, ' ').trim();
}

function isExcludedNonFood(rawCategory, name) {
  const rc = (rawCategory || '').toLocaleLowerCase('tr-TR');
  const nm = (name || '').toLocaleLowerCase('tr-TR');
  return (
    rc.includes('nargile') ||
    rc.includes('oyun') ||
    rc.includes('ekstra sos') ||
    rc === 'soslar' ||
    nm.includes('nargile') ||
    nm.includes('playstation') ||
    nm.includes('marpuç') ||
    nm.includes('marpuc')
  );
}

function mapUnifiedCategory(rawCategory, productName = '') {
  const c = (rawCategory || '').toLocaleLowerCase('tr-TR');
  const n = (productName || '').toLocaleLowerCase('tr-TR');
  if (c.includes('pizza') || n.includes('pizza') || c.includes('margarita')) {
    return 'Pizza';
  }
  if (
    c.includes('hamburger') ||
    c.includes('burger') ||
    c.includes('tost') ||
    c.includes('atıştırmalık') ||
    c.includes('atistirmalik') ||
    c.includes('çocuk menü') ||
    c.includes('cocuk menu') ||
    c.includes('sos') ||
    n.includes('burger') ||
    n.includes('tost')
  ) {
    return 'Burger & Tost';
  }
  if (
    c.includes('kahvaltı') ||
    c.includes('kahvalti') ||
    c.includes('unlu') ||
    c.includes('fırın') ||
    c.includes('firin') ||
    c.includes('börek') ||
    c.includes('poğaça')
  ) {
    return 'Kahvaltı & Fırın';
  }
  if (
    c.includes('tatlı') ||
    c.includes('tatli') ||
    c.includes('waffle') ||
    c.includes('pasta') ||
    c.includes('kek') ||
    c.includes('cheesecake')
  ) {
    return 'Tatlı & Waffle';
  }
  if (
    c.includes('soğuk') ||
    c.includes('soguk') ||
    c.includes('milkshake') ||
    c.includes('mılkshake') ||
    c.includes('frozen')
  ) {
    return 'Soğuk İçecekler';
  }
  if (
    c.includes('sıcak') ||
    c.includes('sicak') ||
    c.includes('kahve') ||
    c.includes('çay')
  ) {
    return 'Sıcak İçecekler';
  }
  return 'Yiyecek & Makarna';
}

function cleanInstagramUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let value = raw.trim();
  if (!value) return null;
  // Fix malformed double prefixes such as https://instagram.com/http://instagram.com/storycafe.kula
  const nestedMatch = value.match(/(https?:\/\/(?:www\.)?instagram\.com\/[^\s"']+)$/i);
  if (nestedMatch) {
    value = nestedMatch[1].replace(/^http:\/\//i, 'https://');
  } else if (value.startsWith('@')) {
    value = `https://instagram.com/${value.slice(1)}`;
  } else if (!/^https?:\/\//i.test(value)) {
    value = `https://instagram.com/${value.replace(/^\/+/, '')}`;
  }
  const handleMatch = value.match(/instagram\.com\/([^/?#]+)/i);
  return {
    url: value,
    handle: handleMatch ? `@${handleMatch[1]}` : value,
  };
}

function formatWorkingHoursSummary(workingHours) {
  if (!workingHours || !Array.isArray(workingHours.days) || workingHours.days.length === 0) {
    return null;
  }
  const activeDays = workingHours.days.filter((d) => d.isActive);
  if (activeDays.length === 7) {
    const all24h = activeDays.every(
      (d) => d.openingTime === '00:00' && d.closingTime === '00:00'
    );
    if (all24h) return 'Her gün 24 saat açık';
    const first = activeDays[0];
    const sameHours = activeDays.every(
      (d) => d.openingTime === first.openingTime && d.closingTime === first.closingTime
    );
    if (sameHours) return `Her gün ${first.openingTime} – ${first.closingTime}`;
  }
  return workingHours.isOpenNow ? 'Açık' : 'Çalışma saatlerini arayarak teyit edin';
}

function decodeRscText(html) {
  return html
    .replace(/\\u0026/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/\\\//g, '/');
}

function extractCategoriesFromRsc(html) {
  const unescaped = html
    .replace(/\\"/g, '"')
    .replace(/\\u0026/g, '&')
    .replace(/\\\//g, '/');

  const marker = '"categories":[';
  let searchFrom = 0;
  const collected = [];
  const seen = new Set();

  while (true) {
    const idx = unescaped.indexOf(marker, searchFrom);
    if (idx === -1) break;
    const start = idx + marker.length - 1; // points to '['
    let depth = 0;
    let inStr = false;
    let escaped = false;
    let end = -1;

    for (let i = start; i < unescaped.length; i++) {
      const ch = unescaped[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (ch === '[') depth++;
      else if (ch === ']') {
        depth--;
        if (depth === 0) {
          end = i + 1;
          break;
        }
      }
    }

    searchFrom = idx + marker.length;
    if (end === -1) continue;

    try {
      const arr = JSON.parse(unescaped.slice(start, end));
      if (Array.isArray(arr)) {
        for (const c of arr) {
          if (!c?.id || seen.has(c.id)) continue;
          if (c.isActive === false || c.isDraft === true) continue;
          seen.add(c.id);
          collected.push(c);
        }
      }
    } catch {
      // Ignore malformed slice and continue searching
    }
  }

  collected.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  return collected.map((c) => c.id);
}

function extractUuidsByParam(html, paramName) {
  const decoded = decodeRscText(html);
  const regex = new RegExp(`${paramName}=(${UUID_RE})`, 'gi');
  const seen = new Set();
  const list = [];
  let match;
  while ((match = regex.exec(decoded)) !== null) {
    const id = match[1].toLowerCase();
    if (!seen.has(id)) {
      seen.add(id);
      list.push(id);
    }
  }
  return list;
}

async function fetchJson(url, tenantId) {
  const res = await fetch(url, { headers: apiHeaders(tenantId) });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchHtml(url, cookieJar = new Map()) {
  let currentUrl = url;
  for (let i = 0; i < 6; i++) {
    const cookieHeader = Array.from(cookieJar.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
    const res = await fetch(currentUrl, {
      headers: htmlHeaders(cookieHeader),
      redirect: 'manual',
    });

    const setCookies =
      typeof res.headers.getSetCookie === 'function'
        ? res.headers.getSetCookie()
        : [];
    for (const sc of setCookies) {
      const pair = sc.split(';')[0];
      const eqIdx = pair.indexOf('=');
      if (eqIdx > 0) {
        cookieJar.set(pair.slice(0, eqIdx).trim(), pair.slice(eqIdx + 1).trim());
      }
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error(`Redirect ${res.status} without location for ${currentUrl}`);
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${currentUrl}`);
    }
    return res.text();
  }
  throw new Error(`Too many redirects for ${url}`);
}

let cdnRewriteWorks = null;

async function resolveImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('https://minio-api-prod.qrall.co/')) {
    const candidate = trimmed.replace(
      'https://minio-api-prod.qrall.co/',
      'https://cdn.qrall.co/'
    );
    if (cdnRewriteWorks === null) {
      try {
        const head = await fetch(candidate, { method: 'HEAD' });
        cdnRewriteWorks = head.ok;
      } catch {
        cdnRewriteWorks = false;
      }
    }
    return cdnRewriteWorks ? candidate : trimmed;
  }

  return trimmed;
}

function pickTranslation(translations) {
  if (!Array.isArray(translations) || translations.length === 0) return null;
  return (
    translations.find((t) => !t.isDeleted && t.languageCode === 'tr') ||
    translations.find((t) => !t.isDeleted) ||
    translations[0]
  );
}

function pickPrice(prices) {
  if (!Array.isArray(prices) || prices.length === 0) return 0;
  const tryEntry = prices.find((p) => p.currencyCode === 'TRY') || prices[0];
  const num = Number(tryEntry?.price ?? 0);
  return Number.isFinite(num) ? num : 0;
}

function extractSocialFromTheme(themeObj) {
  if (!themeObj || typeof themeObj !== 'object') return null;
  const serialized = JSON.stringify(themeObj);
  const igMatch = serialized.match(/https?:\/\/(?:www\.)?instagram\.com\/[^"\\]+/i);
  if (igMatch) {
    return cleanInstagramUrl(igMatch[0]);
  }
  return null;
}

async function syncRestaurant(source) {
  const { id, tenantId, channelId, qrAllUrl } = source;
  console.log(`\nSyncing ${id} (${tenantId})...`);

  const [about, theme] = await Promise.all([
    fetchJson(
      `https://viewapi.qrall.co/api/app/account/about-page/${tenantId}?languageCode=tr`,
      tenantId
    ),
    fetchJson(
      `https://viewapi.qrall.co/api/app/menu-theme/for-menu/${tenantId}?languageCode=tr&platformType=1`,
      tenantId
    ),
  ]);

  let themeObj = null;
  if (theme?.themeJson && typeof theme.themeJson === 'string') {
    try {
      themeObj = JSON.parse(theme.themeJson);
    } catch {
      themeObj = null;
    }
  }

  const sections = Array.isArray(about?.sections) ? about.sections : [];
  const phoneSection = sections.find((s) => s.key === 'Phone' || s.phone);
  const locationSection = sections.find((s) => s.key === 'Location' || s.location);
  const hoursSection = sections.find((s) => s.key === 'WorkingHours' || s.workingHours);

  const phone = phoneSection?.phone ? String(phoneSection.phone).trim() : '';
  const location = locationSection?.location
    ? {
        address: cleanText(locationSection.location.address || ''),
        latitude: locationSection.location.latitude ?? null,
        longitude: locationSection.location.longitude ?? null,
      }
    : null;

  const cookieJar = new Map([
    ['tenantId', tenantId],
    ['channelId', channelId],
  ]);
  const welcomeHtml = await fetchHtml(qrAllUrl, cookieJar);

  const categoryIdSet = new Set();
  const categoryIds = [];
  const addCategoryId = (cid) => {
    const lower = cid.toLowerCase();
    if (!categoryIdSet.has(lower)) {
      categoryIdSet.add(lower);
      categoryIds.push(lower);
    }
  };

  for (const cid of extractCategoriesFromRsc(welcomeHtml)) {
    addCategoryId(cid);
  }
  for (const cid of extractUuidsByParam(welcomeHtml, 'category')) {
    addCategoryId(cid);
  }

  if (categoryIds.length === 0) {
    const menuIds = extractUuidsByParam(welcomeHtml, 'menu');
    const menuId = menuIds[0];
    const pageUrls = menuId
      ? [
          `https://view.qrall.co/tr/categories?tenantId=${tenantId}&menu=${menuId}&channelId=${channelId}`,
          `https://view.qrall.co/tr/menu?tenantId=${tenantId}&menu=${menuId}&channelId=${channelId}`,
        ]
      : [
          `https://view.qrall.co/tr/categories?tenantId=${tenantId}&channelId=${channelId}`,
          `https://view.qrall.co/tr/menu?tenantId=${tenantId}&channelId=${channelId}`,
        ];

    for (const url of pageUrls) {
      try {
        const html = await fetchHtml(url, cookieJar);
        for (const cid of extractCategoriesFromRsc(html)) {
          addCategoryId(cid);
        }
        for (const cid of extractUuidsByParam(html, 'category')) {
          addCategoryId(cid);
        }
      } catch (err) {
        console.warn(`  Warning fetching ${url}: ${err.message}`);
      }
    }
  }

  if (categoryIds.length === 0) {
    throw new Error(`No category IDs extracted for ${id}`);
  }

  // Also check welcome HTML for Instagram link if not found in themeJson
  let instagram = extractSocialFromTheme(themeObj);
  if (!instagram) {
    const igHtmlMatch = decodeRscText(welcomeHtml).match(
      /https?:\/\/(?:www\.)?instagram\.com\/[^\s"'<>\\]+/i
    );
    if (igHtmlMatch) {
      instagram = cleanInstagramUrl(igHtmlMatch[0]);
    }
  }

  const rawLogo =
    themeObj?.LogoImageUrl ||
    themeObj?.Sliders?.[0]?.SliderFileUrl ||
    null;
  const logoUrl = rawLogo ? await resolveImageUrl(rawLogo) : null;

  const restaurantName = cleanText(about?.businessName || theme?.name || id);
  const items = [];
  const seenProductIds = new Set();

  for (const categoryId of categoryIds) {
    const catData = await fetchJson(
      `https://viewapi.qrall.co/api/app/catalog/categories-with-variants-from-cache?categoryId=${categoryId}&tenantId=${tenantId}`,
      tenantId
    );
    const catTrans = pickTranslation(catData?.translations);
    const rawCategory = cleanText(catTrans?.name || 'Yiyecek');
    if (isExcludedNonFood(rawCategory, '')) continue;
    const products = Array.isArray(catData?.products) ? catData.products : [];

    for (const product of products) {
      if (!product?.id || seenProductIds.has(product.id)) continue;
      seenProductIds.add(product.id);

      const pTrans = pickTranslation(product.translations);
      const name = cleanText(pTrans?.name || '');
      if (!name || isExcludedNonFood(rawCategory, name)) continue;
      const unifiedCategory = mapUnifiedCategory(rawCategory, name);

      const description = cleanText(pTrans?.description || '');
      const price = pickPrice(product.prices);
      const defaultFile =
        (Array.isArray(product.files) &&
          (product.files.find((f) => f.isDefault) || product.files[0])) ||
        null;
      const imageUrl = defaultFile?.filePath
        ? await resolveImageUrl(defaultFile.filePath)
        : null;

      items.push({
        id: `${id}:${product.id}`,
        productId: product.id,
        restaurantId: id,
        restaurantName,
        restaurantPhone: phone,
        name,
        description,
        price,
        rawCategory,
        category: unifiedCategory,
        imageUrl,
        isStockAvailable: product.isStockAvailable !== false,
        hasMultipleVariant: Boolean(product.hasMultipleVariant),
      });
    }
  }

  const restaurant = {
    id,
    tenantId,
    channelId,
    name: restaurantName,
    phone,
    address: location?.address || null,
    latitude: location?.latitude ?? null,
    longitude: location?.longitude ?? null,
    workingHours: formatWorkingHoursSummary(hoursSection?.workingHours),
    instagramUrl: instagram?.url || null,
    instagramHandle: instagram?.handle || null,
    logoUrl,
    announcement: cleanText(themeObj?.Announcement || ''),
    qrAllUrl,
    categoryCount: categoryIds.length,
    itemCount: items.length,
  };

  console.log(
    `  -> ${restaurant.name}: ${categoryIds.length} categories, ${items.length} items, phone: ${restaurant.phone}`
  );

  return { restaurant, items };
}

async function main() {
  const restaurants = [];
  const allItems = [];

  for (const source of SOURCES) {
    const { restaurant, items } = await syncRestaurant(source);
    restaurants.push(restaurant);
    allItems.push(...items);
  }

  const output = {
    syncedAt: new Date().toISOString(),
    restaurants,
    items: allItems,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  console.log(
    `\nSaved ${restaurants.length} restaurants and ${allItems.length} total items to ${OUTPUT_PATH}`
  );
}

main().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
