export declare const PRODUCT_GROUPS: readonly ["Blus Batik Doby Ritsleting Belakang", "Tunik Kombinasi Batik Doby dan Toyobo", "Kemeja Batik Kombinasi Kerah Rempel"];
export type ProductGroup = (typeof PRODUCT_GROUPS)[number];
export declare const PRODUCT_STATUSES: readonly ["PUBLISHED", "DRAFT", "HIDDEN", "ARCHIVED"];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export declare const PRODUCT_SIZES: readonly ["S", "M", "L", "XL", "XXL"];
export type ProductSize = (typeof PRODUCT_SIZES)[number];
export type SkuStock = Record<ProductSize, number>;
export declare class Product {
    id: string;
    name: string;
    group: ProductGroup;
    motifSubtitle: string;
    price: number;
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
    createdAt: string;
    updatedAt: string;
}
