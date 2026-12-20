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
export const PRODUCT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
export class Product {
    id;
    name;
    group;
    motifSubtitle;
    price;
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