import { type ProductGroup, type ProductStatus } from '../entities/product.entity.js';
export declare class CreateProductDto {
    name: string;
    group: ProductGroup;
    motifSubtitle: string;
    price: number;
    costPrice?: number | null;
    stock?: number;
    lowStockThreshold?: number;
    isRecommended?: boolean;
    status?: ProductStatus;
    image: string;
    modelImage?: string;
    shortTitle?: string;
    groupSubtitle?: string;
    materialMeta?: string;
    description?: string;
}
