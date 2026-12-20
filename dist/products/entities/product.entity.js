export const PRODUCT_GROUPS = [
    'Blus Batik Doby Ritsleting Belakang',
    'Tunik Kombinasi Batik Doby dan Toyobo',
    'Kemeja Batik Kombinasi Kerah Rempel',
];
export const PRODUCT_STATUSES = [
    'PUBLISHED',
    'DRAFT',
    'HIDDEN',
    'ARCHIVED',
];
export const DEFAULT_PRODUCT_STOCK = 10;
export const DEFAULT_LOW_STOCK_THRESHOLD = 3;
export const MAX_RECOMMENDED_PRODUCTS = 5;
export const PRODUCT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
export class Product {
    id;
    name;
    group;
    motifSubtitle;
    price;
    costPrice;
    stock;
    isRecommended;
    status;
    image;
    modelImage;
    shortTitle;
    groupSubtitle;
    materialMeta;
    description;
    skuStock;
    unallocated;
    lowStockThreshold;
    createdAt;
    updatedAt;
}
//# sourceMappingURL=product.entity.js.map