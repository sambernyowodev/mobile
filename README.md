# Kasir Bakso — Aplikasi POS Warung Bakso Realtime

Aplikasi Point of Sale (POS) mobile berbasis **React Native (Expo SDK 54)** dan **Supabase Cloud Realtime** yang dirancang khusus untuk operasional harian warung bakso & kuliner UMKM. Mendukung sinkronisasi multi-perangkat secara *realtime*, pengelolaan pesanan belum dibayar (*open bills / cart*), analitik dashboard bergaya merchant, serta ukuran build Android yang dioptimalkan di bawah **50 MB**.

---

## Fitur Utama

### 1. Beranda Merchant & Grafik Interaktif
- Tampilan bergaya **Merchant Dashboard** dengan profil outlet (Logo, Nama Toko, Alamat), indikator status **`BUKA • LIVE`**, dan ringkasan stok menu aktif/habis.
- **Kartu Performa Outlet**: Menampilkan total omzet, capaian **Target Omzet Harian**, jumlah nota, porsi terjual, rata-rata per nota, serta komposisi pembayaran **Tunai vs QRIS/Transfer**.
- **Grafik Pendapatan & Grafik Menu Terlaris (Top 5)**:
  - Filter periode cepat: **Hari Ini**, **Kemarin**, **Minggu Ini**, **Minggu Lalu**, **Bulan Ini**, **Bulan Lalu**, serta **Pilih Tanggal** dengan rentang kalender bebas (*Start Date* s/d *End Date*).
  - Mendukung *switch* peringkat menu terlaris berdasarkan **Porsi (Qty)** atau **Omzet (Rp)**.
- **Pull-to-Refresh**: Tarik layar ke bawah untuk menyegarkan data kapan saja.

### 2. Kasir & Halaman Cart (Pesanan Belum Dibayar)
- Katalog menu aktif dengan filter kategori, pencarian instan, badge jumlah pesanan per item, dan sinkronisasi stok/harga secara *realtime*.
- **Dua Alur Transaksi**:
  - **Bayar Langsung**: Pembayaran tunai (input manual + tombol nominal cepat + hitung kembalian otomatis), **QRIS**, atau **Transfer Bank**, lengkap dengan tombol **Catatan Cepat** (*Makan di Tempat*, *Bungkus*, *Pisah Kuah*, *Sambal Pisah*, *Ekstra Pedas*).
  - **Simpan ke Cart (Bayar Nanti)**: Simpan pesanan berdasarkan nomor meja atau nama pelanggan (*Meja 1–5*, *Bungkus*, dll.) ke daftar **Cart Belum Dibayar**.
- **Halaman Cart (`/cart`)**: Dapat diakses langsung dari ikon keranjang di header Kasir (dengan badge jumlah pesanan belum lunas). Kasir dapat **mengedit item** (tambah menu baru, ubah jumlah, hapus item), **menghapus cart**, atau **melunasi pembayaran** sehingga otomatis hilang dari Cart dan masuk ke transaksi resmi.

### 3. Manajemen Menu & Direct Upload Gambar
- Tambah, ubah, soft-delete, dan atur ketersediaan stok (**Tersedia / Habis**) secara *realtime*.
- **Direct Upload ke Supabase Storage** (dari Galeri atau Kamera HP) dengan validasi format (`JPG`, `PNG`, `WEBP`) serta kompresi & *resize* otomatis:
  - **Logo Toko**: Rasio `1:1`, otomatis `400 × 400 px`, batas file asli `2 MB`, hasil upload maks. `300 KB`.
  - **Gambar Menu**: Rasio `1:1`, otomatis `600 × 600 px`, batas file asli `3 MB`, hasil upload maks. `500 KB`.

### 4. Laporan Penjualan & Struk Digital
- Filter periode lengkap (*Hari Ini*, *Kemarin*, *Minggu Ini*, *Minggu Lalu*, *Bulan Ini*, *Bulan Lalu*, dan *Pilih Tanggal* rentang *Start Date* – *End Date*) akurat pada zona waktu **WIB (`Asia/Jakarta`)**.
- Rincian omzet, pemisahan Tunai vs Non-Tunai, breakdown penjualan per menu, serta riwayat nota transaksi.
- **Detail Struk & Bagikan Nota**: Menampilkan identitas warung, kasir, rincian item, catatan, serta tombol **Bagikan / Cetak Struk** ke WhatsApp atau aplikasi printer thermal Bluetooth.

### 5. Pengaturan Outlet, Akun & Operasional Kasir
- **Edit Profil Akun Login**: Pembaruan Nama Lengkap, Email, dan No. HP/WhatsApp serta **Ubah Password Login**.
- **Pengaturan Profil Toko Bakso**: Pembaruan Nama Warung, Alamat, No. Telepon/WA, dan Logo Toko (khusus `owner`).
- **Operasional Kasir**: Pengaturan Target Omzet Harian, aktivasi metode pembayaran (`QRIS` & `Transfer`), kustomisasi tombol catatan cepat pesanan, tampilan nama kasir di struk, dan pesan *footer* nota.

---

## Hak Akses Role (`owner` vs `staf`)

| Fitur | Owner (`admin`) | Staf (`staf`) |
| :--- | :---: | :---: |
| Kasir, Cart Belum Dibayar & Checkout | ✅ | ✅ |
| Ubah Status Stok Menu (Tersedia / Habis) | ✅ | ✅ |
| Tambah, Edit Harga & Hapus Master Menu | ✅ | ❌ |
| Lihat Dashboard Grafik & Laporan | ✅ | ✅ |
| Hapus Riwayat Transaksi (Soft Delete) | ✅ | ❌ |
| Edit Profil Toko (Nama, Alamat, Logo) | ✅ | ❌ |
| Edit Profil Akun Sendiri & Ubah Password | ✅ | ✅ |

---

## Tech Stack

- **Framework**: React Native `0.81.5` + Expo SDK `54` (`expo-router` v6, Hermes JS Engine)
- **Styling**: NativeWind v4 (`tailwindcss` v3) + Google Fonts (`Inter`)
- **Backend & Database**: Supabase (PostgreSQL, Auth, Row Level Security, RPC Atomik, Storage, Realtime CDC & Broadcast)
- **Media & UI**: `expo-image-picker`, `expo-image-manipulator`, `@gorhom/bottom-sheet`, `react-native-safe-area-context`, `@expo/vector-icons/MaterialIcons`
- **Build & Size Optimization**: `expo-build-properties` (R8/ProGuard, Resource Shrinking, `useLegacyPackaging: true`, target `arm64-v8a` & `armeabi-v7a`) + direct import font/ikon → estimasi ukuran APK **~26–34 MB** (< 50 MB).

---

## Struktur Proyek

```text
Kasir Bakso/
├── assets/                          # Icon aplikasi, adaptive icon & splash screen Warung Bakso
├── supabase/
│   └── schema.sql                   # Skema SQL lengkap (Tables, RPC, RLS, Grants, Storage, Realtime, Seed)
├── src/
│   ├── app/                         # Thin routing layer (Expo Router)
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── login.tsx
│   │   ├── cart.tsx
│   │   └── (tabs)/                  # Beranda, Kasir, Menu, Laporan, Pengaturan
│   ├── components/                  # Komponen lintas fitur (SafeScreen, PeriodFilterBar, DateRangePickerModal)
│   ├── constants/                   # Design tokens (theme.ts) & batas media (media.ts)
│   ├── features/                    # Modul berbasis fitur (screens, components, hooks, context)
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── kasir/
│   │   ├── laporan/
│   │   ├── menu/
│   │   └── settings/
│   ├── services/                    # Data access layer (Supabase client, realtime, auth, menu, cart, transaksi, stats, storage, store)
│   ├── types/                       # Definisi tipe TypeScript (models.ts, assets.d.ts)
│   └── utils/                       # Helper zona waktu WIB, format Rupiah & rentang periode
├── app.json                         # Konfigurasi Expo, Splash Screen & Build Properties
├── eas.json                         # Profil build EAS (preview APK & production AAB)
├── metro.config.js                  # Konfigurasi Metro & minifikasi produksi
├── tailwind.config.js               # Konfigurasi NativeWind v4
├── tsconfig.json                    # TypeScript strict mode & path alias (@/*, @assets/*)
└── .env.example                     # Contoh variabel environment Supabase
```

---

## Panduan Setup & Menjalankan Aplikasi

### 1. Prasyarat
- Node.js `>= 20` & npm `>= 10`
- Akun [Supabase](https://supabase.com/) (untuk database, auth, storage, dan realtime)
- Akun [Expo / EAS](https://expo.dev/) (jika ingin melakukan cloud build APK/AAB)

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Setup Database Supabase
1. Buka **Supabase Dashboard → SQL Editor**.
2. Salin dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
3. Buat akun login awal di **Supabase Dashboard → Authentication → Users → Add User** (centang **Auto Confirm User**):
   - Owner: `admin@kasirbakso.local` (di aplikasi cukup login dengan username `admin`)
   - Staf: `staf@kasirbakso.local` (di aplikasi cukup login dengan username `staf`)
4. Jalankan perintah berikut di SQL Editor agar akun `admin` berstatus `owner`:
   ```sql
   UPDATE public.profiles
   SET role = 'owner', nama = 'Owner Bakso'
   WHERE username = 'admin';
   ```

### 4. Konfigurasi Environment Variable
Salin `.env.example` menjadi `.env.local` dan isi dengan **Project URL** serta **Publishable Key** Supabase Anda (jangan pernah memasukkan `service_role` / `secret key` ke aplikasi mobile):

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_<your-publishable-key>
```

### 5. Menjalankan Secara Lokal
```bash
# Jalankan Expo development server
npm start

# Atau bersihkan cache Metro terlebih dahulu
npm run clear

# Validasi TypeScript strict & unused checks
npm run typecheck
```

---

## Build Android APK (< 50 MB) via EAS Build

Pastikan `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_KEY` pada `eas.json` sesuai dengan project Supabase Anda, lalu jalankan:

```bash
# Build file .apk internal (< 50 MB, siap instal langsung di HP Android)
npx eas-cli@latest build -p android --profile preview

# Build file .aab untuk rilis Google Play Store
npx eas-cli@latest build -p android --profile production
```
