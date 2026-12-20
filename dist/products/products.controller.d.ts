import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
import { type ProductStatus } from './entities/product.entity.js';
import { type AuthUser } from '../auth/auth.types.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    private assertCostPriceAccess;
    create(createProductDto: CreateProductDto, user: AuthUser): Promise<import("./products.service.js").ProductView>;
    findAll(status: ProductStatus | undefined, user?: AuthUser): Promise<import("./products.service.js").ProductView[]>;
    getStats(): Promise<{
        totalProducts: number;
        byStatus: Record<"PUBLISHED" | "DRAFT" | "HIDDEN" | "ARCHIVED", number>;
        totalStock: number;
        totalUnallocated: number;
        recommendedPublished: number;
        maxRecommended: number;
        lowStock: {
            variantId: string;
            name: string;
            size: import("./entities/product.entity.js").ProductSize;
            quantity: number;
            threshold: number;
        }[];
    }>;
    findOne(id: string, user?: AuthUser): Promise<import("./products.service.js").ProductView>;
    findRelated(id: string, limit?: number): Promise<import("./products.service.js").ProductView[]>;
    update(id: string, updateProductDto: UpdateProductDto, user: AuthUser): Promise<import("./products.service.js").ProductView>;
    allocateStock(id: string, allocateStockDto: AllocateStockDto, user: AuthUser): Promise<import("./products.service.js").ProductView>;
    remove(id: string): Promise<{
        id: string;
    }>;
}
