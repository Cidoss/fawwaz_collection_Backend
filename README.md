# Fawwaz Collection

Fawwaz Collection adalah toko batik fisik di Lantai Dasar Blok H18 No. 3, Thamrin City, yang selama ini hanya berjualan langsung di gerai dan belum memiliki toko daring. Proyek ini membangun etalase digital resmi agar pelanggan dari luar Thamrin City dapat menjelajahi 19 motif batik koleksi wanita (blus, tunik, dan kemeja), memilih ukuran S–XXL, lalu melanjutkan pesanan ke konsultasi WhatsApp toko. Pengelola toko juga dapat mengatur produk, stok per ukuran, dan pesanan melalui panel admin.

## Data yang Disimpan di PostgreSQL

- **Produk** (`products`): nama, kelompok koleksi, motif dan warna, harga jual, harga modal, deskripsi, foto, status tampil (terbit, draf, disembunyikan, arsip), dan label rekomendasi.
- **Stok per ukuran** (`product_size_stocks`): jumlah stok tiap produk untuk ukuran S, M, L, XL, dan XXL.
- **Pesanan** (`orders`): nomor pesanan, nama penerima, nomor HP, alamat, layanan pengiriman JNE beserta ongkir, metode pembayaran QRIS, total biaya, dan status pesanan.
- **Item pesanan** (`order_items`): produk, ukuran, jumlah, dan harga yang dipesan dalam setiap pesanan.
- **Riwayat status pesanan** (`order_status_changes`): perubahan status dari Baru, Diproses, Dikirim, hingga Selesai atau Dibatalkan, beserta waktu dan keterangannya.
- **Nomor urut pesanan** (`order_counters`): penomoran pesanan harian dengan format `ORD-YYYYMMDD-NNNN`.
- **Riwayat stok** (`stock_movements`): catatan setiap perubahan stok karena alokasi, penjualan, atau pembatalan pesanan.