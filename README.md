# Restaurant POS

Aplikasi POS restoran dengan tiga area: **Customer** (QR ordering), **Cashier**, dan **Manager**.
Stack: Vue 3 · TypeScript · Vite · Vue Router · Pinia · Tailwind CSS v4.

Dokumen produk dan desain ada di `.docs/`:

- `.docs/prd (3).md` — kebutuhan produk
- `.docs/fe.md` — technical design frontend
- `.docs/design (1).md` — UI/UX brief

## Status

**UI lengkap, backend belum terhubung.** Semua data memakai store demo in-memory
(`src/app/stores/pos.ts`). Perubahan bertahan selama sesi browser, hilang saat reload.

Sudah tersedia:

- Customer QR: menu + kategori + search, keranjang, checkout Cash/Gateway, status pembayaran,
  struk (cetak/unduh).
- Cashier: dashboard, daftar pesanan + filter, input manual Dine-in/Takeaway, detail pesanan,
  konfirmasi pembayaran Cash, transisi status Cooking → Ready → Completed, kas masuk/keluar,
  riwayat transaksi + cetak ulang struk.
- Manager: dashboard + grafik 7 hari, CRUD menu & kategori, pengelolaan meja + QR
  (preview/unduh/cetak), akun cashier, laporan + ekspor CSV, audit log.
- Light / Dark / System theme, responsif, komponen shared, print stylesheet.

## Setup

```sh
npm install
cp .env.example .env   # belum dipakai; disiapkan untuk integrasi API
npm run dev
```

Perintah lain:

```sh
npm run type-check
npm run build
npm run preview
```

## Mode demo

Backend belum ada, jadi login memakai tombol demo di `/login`:

- **Cashier** → `Siti Rahma`
- **Manager** → `Manager Demo`

Form login asli menampilkan pesan bahwa endpoint `/auth/login` belum terhubung.
Alur Payment Gateway punya tombol demo "Simulasikan pembayaran berhasil" di halaman pembayaran
customer untuk melihat status Paid + struk.

Demo data: 16 menu, 8 meja, 16 order (7 hari terakhir), kas, 3 akun cashier, audit log.
URL menu customer: `/order/table-01` … `/order/table-08`.

## Environment

| Variable | Default | Fungsi |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | Base URL API (client siap, belum dipakai) |
| `VITE_SIGNALR_HUB_URL` | — | URL hub SignalR (belum dipakai) |

## Struktur

```text
src/
  app/
    router/        # route + guard role
    layouts/       # CustomerLayout, StaffLayout, AuthLayout
    stores/        # auth, theme, pos (demo data)
    navigation.ts
  modules/
    auth/pages/       LoginPage
    customer/
      pages/          Menu, Cart, Checkout, Payment, Receipt
      stores/         cart
    cashier/pages/    Dashboard, Orders, OrderNew, OrderDetail, CashTransactions, Transactions
    manager/pages/    Dashboard, Menus, Categories, Tables, Cashiers, Reports, AuditLogs
  shared/
    api/           # fetch client + ApiError (belum dipakai)
    components/    # AppButton, AppModal, ConfirmDialog, StatusBadge, StatCard, PageHeader,
                   # ReceiptPreview, QrCode, ThemeToggle
    pages/         # NotFoundPage
    styles/        # Tailwind entry + design tokens + komponen (.input, .card, dst.)
    types/         # auth, api, domain
    utils/         # storage, format (IDR + Asia/Jakarta)
```

## Konvensi

- Styling pakai Tailwind utility. Token warna di `src/shared/styles/main.css` (`@theme`),
  override dark mode via `[data-theme='dark']`. Jangan hard-code warna di komponen.
- Tema: `light`, `dark`, `system`; disimpan di `localStorage` (`pos.theme`).
- Guard: `cashier/*` hanya role cashier, `manager/*` hanya role manager.
- Harga/total dari frontend tidak otoritatif; backend wajib menghitung ulang saat integrasi.
- Timestamp API ISO 8601; format tampilan lewat `formatDateTime` (Asia/Jakarta, `id-ID`).
- Jangan anggap redirect gateway sebagai bukti pembayaran; selalu refresh status dari API.
- Struk hanya tampil setelah payment `Paid`.

## Saat backend siap

1. Ganti seed `usePosStore` dengan service API per modul (`services/`).
2. Sambungkan auth (`POST /auth/login`, token, 401 → logout) dan hapus tombol demo.
3. Pasang SignalR client (`@microsoft/signalr`) untuk order/payment/status.
4. Ganti simulasi webhook demo dengan polling/refresh status pembayaran.
5. Pertahankan struktur tipe domain sebagai dasar kontrak API.
