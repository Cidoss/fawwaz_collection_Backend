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

export const DEFAULT_PRODUCT_STOCK = 10;
export const DEFAULT_LOW_STOCK_THRESHOLD = 3;
/** maks 5 varian di Pilihan Toko */
export const MAX_RECOMMENDED_PRODUCTS = 5;

export const PRODUCT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export type ProductSize = (typeof PRODUCT_SIZES)[number];
export type SkuStock = Record<ProductSize, number>;

export class Product {
  id: string;
  name: string;
  group: string;
  motifSubtitle: string;
  price: number;
  /** harga modal, null = belum diisi */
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
