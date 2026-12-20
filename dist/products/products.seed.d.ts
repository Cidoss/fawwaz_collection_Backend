import { type Product } from './entities/product.entity.js';
export type SeedProduct = Omit<Product, 'createdAt' | 'updatedAt'>;
export declare const INITIAL_PRODUCTS_SEED: SeedProduct[];
