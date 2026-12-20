import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
import { type ProductStatus } from './entities/product.entity.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductDto: CreateProductDto): Promise<import("./entities/product.entity.js").Product>;
    findAll(status?: ProductStatus): Promise<import("./entities/product.entity.js").Product[]>;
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
    findOne(id: string): Promise<import("./entities/product.entity.js").Product>;
    findRelated(id: string, limit?: number): Promise<import("./entities/product.entity.js").Product[]>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<import("./entities/product.entity.js").Product>;
    allocateStock(id: string, allocateStockDto: AllocateStockDto): Promise<import("./entities/product.entity.js").Product>;
    remove(id: string): Promise<{
        id: string;
    }>;
}
