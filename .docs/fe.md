# Frontend Technical Design --- Restaurant POS

**Stack:** Vue 3 · TypeScript · Vite · Vue Router · Pinia\
**Status:** Draft teknis

## 1. Tujuan

Frontend menyediakan tiga pengalaman dalam satu aplikasi: 1. Customer
ordering melalui QR meja. 2. Dashboard operasional Cashier. 3. Dashboard
administrasi Manager.

Tampilan harus responsif dan mendukung Light Mode serta Dark Mode.

## 2. Struktur Route

``` text
/
  /order/:tableToken                 Customer QR ordering
  /order/:tableToken/cart            Keranjang
  /order/:tableToken/checkout        Checkout
  /order/:tableToken/payment/:id     Instruksi/status pembayaran
  /order/:tableToken/receipt/:id     Struk digital

  /login                             Login staff

  /cashier                           Dashboard cashier
  /cashier/orders                    Daftar pesanan
  /cashier/orders/new                Input manual
  /cashier/orders/:id                Detail pesanan
  /cashier/cash-transactions         Kas masuk/keluar
  /cashier/transactions              Riwayat transaksi

  /manager                           Dashboard manager
  /manager/menus                     Kelola menu
  /manager/categories                Kelola kategori
  /manager/tables                    Kelola meja dan QR
  /manager/cashiers                  Kelola akun cashier
  /manager/reports                   Laporan
  /manager/audit-logs                Audit aktivitas
```

Route aktual boleh disesuaikan, tetapi pemisahan area Customer, Cashier,
dan Manager harus jelas.

## 3. Struktur Folder

``` text
frontend/
  src/
    app/
      router/
      layouts/
      stores/
    modules/
      customer/
        pages/
        components/
        services/
        types/
      cashier/
        pages/
        components/
        services/
        types/
      manager/
        pages/
        components/
        services/
        types/
      auth/
        pages/
        services/
    shared/
      components/
      composables/
      api/
      types/
      utils/
      styles/
    assets/
    main.ts
```

## 4. Aturan UI per Role

### Customer

-   Mobile-first; nyaman digunakan dari browser ponsel.
-   Identitas meja terlihat selama proses order.
-   Menu ditampilkan berdasarkan kategori.
-   Keranjang mudah diakses dan jumlah item jelas.
-   Checkout menampilkan ringkasan dan total dari server.
-   Pilihan pembayaran Cash/Payment Gateway ditampilkan sesuai
    konfigurasi backend.
-   Status pembayaran dan status pesanan ditampilkan terpisah.
-   Struk hanya dapat dibuka setelah pembayaran terkonfirmasi.
-   Jangan menganggap redirect gateway sebagai bukti pembayaran; refresh
    status dari API.

### Cashier

-   Layout desktop/tablet dengan navigasi yang jelas.
-   Daftar pesanan dapat difilter berdasarkan status, sumber, tipe, dan
    waktu.
-   Pesanan QR dan manual diberi penanda sumber.
-   Form input manual mendukung Dine-in/Takeaway; meja wajib untuk
    Dine-in.
-   Konfirmasi Cash harus menampilkan ringkasan nominal dan dialog
    konfirmasi.
-   Tombol status hanya menampilkan transisi yang diizinkan backend.
-   Form kas masuk/keluar mewajibkan jenis, nominal, dan keterangan.
-   Riwayat transaksi dan struk mudah dicari serta dicetak ulang.

### Manager

-   Dashboard ringkasan penjualan.
-   CRUD menu dan kategori.
-   Pengelolaan meja dengan aksi tampilkan/unduh/cetak QR.
-   Pengelolaan akun Cashier.
-   Laporan dengan filter tanggal.
-   Audit log dengan actor, aksi, objek, dan waktu.

## 5. Design System dan Tema

### Theme modes

-   Sediakan Light Mode, Dark Mode, dan pilihan mengikuti system
    preference.
-   Simpan pilihan tema di local storage.
-   Terapkan tema pada seluruh area Customer, Cashier, dan Manager.
-   Hindari hard-coded warna di komponen; gunakan CSS variables/design
    tokens.
-   Pastikan kontras teks, focus state, disabled state, dan status badge
    dapat dibaca pada kedua tema.

Contoh token semantik:

``` css
:root {
  color-scheme: light;
  --color-bg: #f7f8fa;
  --color-surface: #ffffff;
  --color-text: #171923;
  --color-muted: #667085;
  --color-border: #e4e7ec;
  --color-primary: #2563eb;
  --color-success: #16a34a;
  --color-warning: #d97706;
  --color-danger: #dc2626;
}

[data-theme="dark"] {
  color-scheme: dark;
  --color-bg: #101318;
  --color-surface: #191f28;
  --color-text: #f3f4f6;
  --color-muted: #a1a1aa;
  --color-border: #303846;
  --color-primary: #60a5fa;
  --color-success: #4ade80;
  --color-warning: #fbbf24;
  --color-danger: #f87171;
}
```

Gunakan token tersebut sebagai contoh awal; sesuaikan setelah uji
kontras dan desain final.

## 6. State Management

Pinia digunakan untuk state lintas halaman: - Auth store: user, role,
session state. - Theme store: `light`, `dark`, `system`. - Customer cart
store: item pilihan dan meja aktif. - Cashier filters/store: filter UI
sementara, bukan sumber kebenaran transaksi. - Realtime
store/composable: status koneksi SignalR dan notifikasi.

Cart boleh disimpan lokal untuk kenyamanan, tetapi harga dan total wajib
dihitung ulang backend saat order dibuat.

## 7. API Client

-   Buat satu API client terpusat.
-   Atur base URL melalui environment variable seperti
    `VITE_API_BASE_URL`.
-   Tambahkan interceptor untuk token staff dan penanganan 401/403.
-   Validasi dan tampilkan error API secara konsisten.
-   Jangan menyimpan server key payment gateway di frontend.
-   Jangan mengirim nominal total sebagai nilai otoritatif.

Contoh `.env.example`:

``` env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_SIGNALR_HUB_URL=http://localhost:5000/hubs/pos
```

## 8. Real-time

Gunakan SignalR untuk notifikasi order baru, perubahan pembayaran, dan
perubahan status. - Reconnect bila koneksi terputus. - Tampilkan
indikator koneksi bila relevan. - Setelah reconnect, fetch ulang data
melalui REST API. - Jangan mengandalkan event SignalR sebagai
satu-satunya penyimpanan state.

## 9. Timestamp

-   API mengirim timestamp ISO 8601 dengan informasi zona waktu/UTC.
-   Frontend memformat waktu menggunakan locale `id-ID` dan zona
    `Asia/Jakarta`.
-   Tampilkan tanggal dan jam pada detail order, pembayaran, kas,
    receipt, serta audit.
-   Jangan membuat timestamp transaksi dari jam perangkat client.

## 10. Komponen Bersama

-   `AppButton`, `AppInput`, `AppSelect`, `AppTextarea`
-   `AppModal`, `ConfirmDialog`, `Toast`
-   `DataTable`, `Pagination`, `DateRangeFilter`
-   `StatusBadge`, `PaymentMethodBadge`
-   `ThemeToggle`, `EmptyState`, `LoadingState`, `ErrorState`
-   `MoneyDisplay`, `DateTimeDisplay`
-   `ReceiptPreview`

## 11. UX dan Validasi

-   Tampilkan loading, empty, error, dan success state.
-   Cegah double submit pada checkout dan konfirmasi pembayaran.
-   Form kas menolak keterangan kosong dan nominal tidak valid.
-   Beri konfirmasi sebelum aksi sensitif.
-   Tampilkan status Pending, Paid, Failed, Expired dengan label yang
    tidak membingungkan.
-   Jangan menyimpulkan payment sukses hanya dari halaman redirect.
-   Sediakan tampilan struk yang ramah printer.

## 12. Accessibility dan Responsive

-   Semua kontrol dapat digunakan dengan keyboard.
-   Label input terhubung dengan field.
-   Focus ring terlihat pada Light dan Dark Mode.
-   Kontras warna memenuhi standar aksesibilitas yang layak.
-   Customer ordering dioptimalkan untuk ponsel.
-   Dashboard cashier/manager mendukung tablet dan desktop.
