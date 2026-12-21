# Fawwaz Collection

Fawwaz Collection adalah toko batik fisik di Lantai Dasar Blok H18 No. 3, Thamrin City, yang selama ini hanya berjualan langsung di gerai dan belum memiliki toko daring. Proyek ini membangun etalase digital resmi agar pelanggan dari luar Thamrin City dapat menjelajahi 19 motif batik koleksi wanita (blus, tunik, dan kemeja), memilih ukuran S–XXL, lalu melanjutkan pesanan ke konsultasi WhatsApp toko. Pengelola toko juga dapat mengatur produk, stok per ukuran, dan pesanan melalui panel admin.

## Data yang Disimpan di PostgreSQL

- **Akun pengguna** (`users`): nama, username, email, nomor HP, role (owner, admin, pelanggan), dan password yang disimpan sebagai hash bcrypt.
- **Produk** (`products`): nama, kelompok koleksi, motif dan warna, harga jual, harga modal, deskripsi, foto, status tampil (terbit, draf, disembunyikan, arsip), dan label rekomendasi.
- **Stok per ukuran** (`product_size_stocks`): jumlah stok tiap produk untuk ukuran S, M, L, XL, dan XXL.
- **Keranjang** (`cart_items`) dan **favorit** (`favorites`): milik tiap akun pelanggan, tetap tersimpan walau logout atau berganti perangkat.
- **Pesanan** (`orders`): nomor pesanan, pelanggan pemesan, nama penerima, nomor HP, alamat, layanan pengiriman JNE beserta ongkir, metode pembayaran QRIS, total biaya, dan status pesanan.
- **Item pesanan** (`order_items`): produk, ukuran, jumlah, dan harga yang dipesan dalam setiap pesanan.
- **Riwayat status pesanan** (`order_status_changes`): perubahan status dari Baru, Diproses, Dikirim, hingga Selesai atau Dibatalkan, beserta waktu dan keterangannya.
- **Nomor urut pesanan** (`order_counters`): penomoran pesanan harian dengan format `ORD-YYYYMMDD-NNNN`.
- **Riwayat stok** (`stock_movements`): catatan setiap perubahan stok karena alokasi, penjualan, atau pembatalan pesanan, beserta nama pengguna yang melakukannya.

## Autentikasi & Keamanan

- **Registrasi dan login** dengan password yang di-hash menggunakan **bcrypt**.
- **JWT** diterbitkan saat login berhasil dan dikirim lewat header `Authorization: Bearer <token>` untuk mengakses endpoint privat.
- **Guard** menolak request tanpa token atau dengan token tidak valid (**401**), serta membatasi fitur berdasarkan role (**403**): pelanggan, admin, dan owner.
- **Security header** dengan **helmet** dan **rate limiting** pada login (maksimal 5 percobaan per menit, lebih dari itu **429**).
- Mitigasi **SQL Injection** lewat query terparameter Prisma, **XSS** lewat escaping otomatis React dan Content-Security-Policy, serta **CSRF** karena token dikirim lewat header, bukan cookie.
