# Kula Lezzet — Kula Restoran Menüleri & "Bugün Ne Yesem?" Çarkı

[![Canlı Demo](https://img.shields.io/badge/GitHub%20Pages-Canl%C4%B1%20Demo-c96442?style=for-the-badge&logo=github)](https://ardaaau.github.io/kula-lezzet/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Kula Lezzet**, Manisa'nın Kula ilçesindeki yerel restoranların menülerini tek bir çatı altında toplayan ve kararsız kalanlar için akıllı filtrelemeli **"Bugün Ne Yesem?"** döner sini çarkı sunan modern bir web uygulamasıdır.

🔗 **Canlı Yayın:** https://ardaaau.github.io/kula-lezzet/

---

## Öne Çıkan Özellikler

### 1. "Bugün Ne Yesem?" — Kula Sofrası Döner Sini Çarkı
- **Özgün Bakır & Taş Döner Sini Tasarımı:** Tıklanabilir tabaklar, sürükleyerek döndürme, ok tuşları ve akıcı 4 saniyelik yavaşlama animasyonu (isteğe bağlı Web Audio API ses efektleriyle).
- **Akıllı Fiyat & Kategori Filtreleri:**
  - En az / en çok TL girişi ve hızlı bütçe butonları (*150 TL altı*, *150–300 TL*, *300–500 TL*, *500 TL+*).
  - 7 temiz yemek ve içecek kategorisi (*Pizza*, *Burger & Tost*, *Yiyecek & Makarna*, *Kahvaltı & Fırın*, *Tatlı & Waffle*, *Sıcak İçecekler*, *Soğuk İçecekler*).
  - Restoran seçimi ve çarktaki seçenek sayısı ayarı (`6`, `8`, `10`, `12`).
- **Tekrar Etmeyen & En Uygun Fiyatlı Seçim:** Seçilen filtrelere uyan ürünler arasında aynı isimdeki yemeklerden çarka yalnızca **1 tane (fiyatı en uygun olan)** alınır; fiyatı 0 TL olan veya tükenen ürünler otomatik hariç tutulur.
- **Kazanan Kartı:** Çark durduğunda kazanan yemeğin görselini, fiyatını, **restoran adını**, tek tıkla aranabilir **telefon numarasını (`tel:`)** ve varsa konum bağlantısını gösterir.

### 2. Birleşik Kula Menü Rehberi ("Tüm Menüler")
- **Restoran Özet Kartları:** Her restoranın ürün sayısı, fiyat aralığı, çalışma saatleri, telefon numarası, konum ve Instagram bağlantıları.
- **İki Farklı Görünüm Modu:**
  - **Liste Görünümü:** Kategori başlıkları altında iki sütunlu, noktalı fiyat hizalamalı ve küçük fotoğraflı restoran menüsü düzeni.
  - **Kart Görünümü:** Fotoğraflı ürün kartları.
- **Anlık Arama & Sıralama:** Türkçe büyük/küçük harf duyarlı arama, fiyat aralığı filtresi, ucuzdan pahalıya / pahalıdan ucuza / A–Z sıralama ve ürün detay penceresi.
- **Açık / Koyu Tema:** **Orange Soft** renk paletiyle tek tıkla açık/koyu tema geçişi.

---

## Kayıtlı Restoranlar

| Restoran | Ürün Sayısı | İletişim |
| :--- | :---: | :--- |
| **Pizza Burada** | 160 | `0555 195 17 55` |
| **MEDCEZİR CAFE** | 65 | `0545 211 32 04` |
| **Coffee Luck** | 140 | `0501 091 55 52` |
| **STORY FIRIN CAFE** | 202 | `0544 445 12 13` |

---

## Teknoloji Yığını

- **Arayüz:** React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Derleme:** Vite 6
- **Veri Senkronizasyonu:** Node.js QrAll API & RSC veri çekme scripti (`scripts/sync-menus.mjs`) + görsel tamamlama scripti (`scripts/fill-missing-images.mjs`)

---

## Kurulum ve Komutlar

```bash
# 1. Bağımlılıkları yükleyin
npm install

# 2. Geliştirme sunucusunu başlatın
npm run dev

# 3. Üretim derlemesi alın
npm run build
```

### Menü Verilerini Güncelleme & Yayınlama

```bash
# QrAll bağlantılarından güncel menüleri çek
npm run sync-menus

# Görseli eksik kalan ürünler için yemek fotoğraflarını tamamla
npm run fill-images

# GitHub Pages'e (gh-pages dalına) yayınla
npm run deploy
```

---

## Proje Yapısı

```text
├── scripts/
│   ├── sync-menus.mjs          # QrAll menü verilerini çeker ve normalize eder
│   └── fill-missing-images.mjs # Eksik ürün görsellerini tamamlar
├── src/
│   ├── components/
│   │   ├── ui/menu-item-card.tsx
│   │   ├── CategoryPlaceholder.tsx
│   │   ├── Header.tsx
│   │   ├── KulaSofrasiWheel.tsx # Döner sini yemek çarkı
│   │   ├── MenuExplorer.tsx     # Kategorize tüm menüler görünümü
│   │   ├── ProductModal.tsx
│   │   ├── WheelSection.tsx
│   │   └── WinnerModal.tsx
│   ├── data/menus.json          # Senkronize edilmiş restoran ve ürün verileri
│   ├── types/menu.ts
│   ├── utils/wheelLogic.ts      # Filtreleme ve en uygun fiyatlı tekilleştirme mantığı
│   ├── App.tsx
│   └── index.css
├── index.html
└── vite.config.ts
```
