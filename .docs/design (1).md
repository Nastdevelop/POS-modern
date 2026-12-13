# UI/UX Design Brief --- Restaurant POS

**Arah desain:** modern, cepat dipahami, operasional, mobile-first untuk
customer, responsif untuk staff.\
**Tema:** Light Mode dan Dark Mode wajib tersedia.

## 1. Prinsip Desain

-   Prioritaskan kecepatan cashier saat jam ramai.
-   Customer dapat menyelesaikan order dengan sedikit langkah.
-   Informasi harga, jumlah, status, dan meja harus jelas.
-   Gunakan komponen dan pola interaksi konsisten.
-   Jangan membuat dashboard terlalu padat.
-   Setiap halaman memiliki loading, empty, error, dan success state.
-   Status tidak hanya dibedakan dengan warna; sertakan teks/ikon.

## 2. Visual Direction

-   Gaya modern seperti aplikasi quick-service restaurant.
-   Layout bersih, card seperlunya, radius moderat, border halus.
-   Tipografi sans-serif yang mudah dibaca.
-   Warna brand dapat dikonfigurasi; gunakan satu warna primary dan
    warna semantik untuk success, warning, danger.
-   Light Mode: latar netral terang, surface putih, teks gelap.
-   Dark Mode: latar charcoal, surface sedikit lebih terang, teks
    terang.
-   Hindari warna status yang terlalu menyala sebagai latar luas.

## 3. Customer QR Ordering

### Halaman Menu

-   Header nama restoran dan nomor meja.
-   Daftar kategori yang mudah dijangkau.
-   Kartu menu berisi foto, nama, harga, ketersediaan, dan tombol
    tambah.
-   Keranjang sticky di bagian bawah pada layar ponsel.
-   Indikator jumlah item.

### Keranjang

-   Daftar item, kuantitas, kontrol tambah/kurang, hapus.
-   Catatan item bila fitur diaktifkan.
-   Ringkasan subtotal dan total.
-   Tombol lanjut checkout.

### Checkout

-   Ringkasan order dan meja.
-   Pilihan Cash atau Payment Gateway.
-   Penjelasan singkat cara pembayaran.
-   Tombol buat pesanan/bayar.
-   Tampilkan nomor order setelah order tercipta.

### Status dan Struk

-   Tampilkan status pembayaran dan status pesanan secara terpisah.
-   Untuk Cash, jelaskan bahwa pesanan menunggu konfirmasi cashier.
-   Untuk Payment Gateway, tampilkan instruksi dan status menunggu
    verifikasi.
-   Setelah Paid, tampilkan struk digital dengan opsi cetak/unduh.
-   Jangan menampilkan status sukses sebelum backend mengonfirmasi.

## 4. Cashier Dashboard

### Ringkasan

-   Pesanan perlu tindakan.
-   Pesanan sedang diproses.
-   Pesanan siap.
-   Ringkasan transaksi hari ini.

### Daftar Pesanan

-   Tabel/list dengan nomor order, waktu, sumber QR/manual, tipe
    dine-in/takeaway, meja, total, metode, payment status, order status.
-   Filter dan pencarian.
-   Detail order menampilkan item dan riwayat status.
-   Tombol konfirmasi Cash hanya muncul untuk payment Cash yang masih
    Pending.
-   Aksi status sesuai transisi yang diperbolehkan.

### Input Manual

-   Pilih tipe order.
-   Pilih meja jika Dine-in.
-   Cari dan tambahkan menu.
-   Atur kuantitas.
-   Ringkasan total.
-   Pilih metode pembayaran dan lanjutkan sesuai alur.
-   Hindari form panjang yang tidak diperlukan.

### Kas Masuk/Keluar

-   Pilih Income atau Expense.
-   Input nominal.
-   Input keterangan wajib.
-   Tampilkan waktu dan pembuat pada riwayat.
-   Gunakan konfirmasi sebelum menyimpan.

### Struk

-   Preview dengan tampilan thermal receipt.
-   Tombol cetak dan cetak ulang.
-   Informasi nomor transaksi, tanggal, item, total, dan metode
    pembayaran.

## 5. Manager Dashboard

-   Ringkasan penjualan dan jumlah transaksi.
-   Grafik penjualan berdasarkan periode.
-   Ringkasan metode pembayaran.
-   Tautan cepat ke menu, kategori, meja, cashier, laporan, dan audit
    log.
-   Filter periode yang mudah dipakai.

### Pengelolaan

-   Menu: tabel, pencarian, filter kategori, tambah/edit, toggle
    tersedia.
-   Kategori: daftar dan form sederhana.
-   Meja: nomor meja, status aktif, preview/unduh/cetak QR.
-   Cashier: daftar akun, status aktif, tambah/edit.
-   Audit: actor, aksi, objek, waktu, detail.

## 6. Status Visual

Gunakan label konsisten: - Pending: warning/amber. - Paid:
success/green. - Failed/Expired: danger atau neutral sesuai konteks. -
Cooking: info/blue. - Ready: success/teal. - Completed:
neutral/success. - Cancelled: muted/danger.

Selalu sertakan teks status, bukan warna saja.

## 7. Responsive Behavior

-   Customer: desain mobile-first; navigasi kategori dan keranjang mudah
    dijangkau ibu jari.
-   Cashier: desktop/tablet; daftar pesanan dapat berubah menjadi card
    pada layar sempit.
-   Manager: desktop-first tetapi tetap usable di tablet.
-   Modal pada layar kecil berubah menjadi full-screen sheet bila
    diperlukan.

## 8. Light/Dark Mode

-   Theme toggle tersedia di area staff; customer dapat mengikuti system
    preference atau pilihan tema.
-   Pilihan tema disimpan di perangkat.
-   Semua komponen diuji pada kedua tema, termasuk tabel, modal,
    dropdown, chart, status, input, dan struk.
-   Gunakan design token/CSS variables, bukan warna hard-coded per
    komponen.

## 9. Hal yang Tidak Termasuk

-   Tidak ada layar KDS atau role Kitchen.
-   Tidak ada antarmuka untuk koki.
-   Tidak ada fitur split bill, loyalty, inventory bahan baku, atau
    multi-cabang pada versi awal kecuali ditambahkan ke scope.
