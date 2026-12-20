export const PRODUCT_GROUPS = [
  'Blus Batik Doby Ritsleting Belakang',
  'Tunik Kombinasi Batik Doby dan Toyobo',
  'Kemeja Batik Kombinasi Kerah Rempel',
] as const;
export type ProductGroup = (typeof PRODUCT_GROUPS)[number];

export const PRODUCT_STATUSES = [
  'PUBLISHED',
  'DRAFT',
  'HIDDEN',
  'ARCHIVED',
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

/** Sama dengan DEFAULT_PRODUCT_STOCK di frontend. */
export const DEFAULT_PRODUCT_STOCK = 10;
export const DEFAULT_LOW_STOCK_THRESHOLD = 3;
/** Etalase "Pilihan Toko" menampilkan maksimal 5 varian terbit. */
export const MAX_RECOMMENDED_PRODUCTS = 5;

export const PRODUCT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export type ProductSize = (typeof PRODUCT_SIZES)[number];
export type SkuStock = Record<ProductSize, number>;

/**
 * Bentuk produk yang dikirim ke client (kontrak dengan frontend).
 * Di database, stok per ukuran disimpan di tabel terpisah (product_size_stocks)
 * lalu digabung menjadi objek `skuStock` oleh ProductsService.
 */
export class Product {
  id: string;
  name: string;
  group: string;
  motifSubtitle: string;
  price: number;
  /** Harga modal per unit. null = belum diisi. */
  costPrice: number | null;
  stock: number;
  isRecommended: boolean;
  status: ProductStatus;
  image: string;
  modelImage: string;
  shortTitle: string;
  groupSubtitle: string;
  materialMeta: string;
  description: string;
  skuStock: SkuStock;
  unallocated: number;
  lowStockThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}
