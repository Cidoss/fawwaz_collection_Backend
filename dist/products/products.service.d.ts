import { PrismaService } from '../prisma/prisma.service.js';
import { StockMovementsService } from '../stock-movements/stock-movements.service.js';
import { Prisma, type StockMovementReason } from '../generated/prisma/client.js';
import { type Product, type ProductSize, type ProductStatus } from './entities/product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
export interface StockLine {
    variantId: string;
    size: ProductSize;
    quantity: number;
}
export interface StockContext {
    reason: StockMovementReason;
    reference: string;
}
export declare class ProductsService {
    private readonly prisma;
    private readonly stockMovements;
    constructor(prisma: PrismaService, stockMovements: StockMovementsService);
    private toProduct;
    private sumSkuStock;
    private findRow;
    private assertUniqueName;
    private assertRecommendationLimit;
    private mergeLines;
    create(dto: CreateProductDto): Promise<Product>;
    findAll(status?: ProductStatus): Promise<Product[]>;
    findOne(id: string): Promise<Product>;
    update(id: string, dto: UpdateProductDto): Promise<Product>;
    remove(id: string): Promise<{
        id: string;
    }>;
    allocateStock(id: string, dto: AllocateStockDto): Promise<Product>;
    reserveStock(tx: Prisma.TransactionClient, lines: StockLine[], context: StockContext): Promise<Product[]>;
    releaseStock(tx: Prisma.TransactionClient, lines: StockLine[], context: StockContext): Promise<void>;
    findRelated(id: string, limit?: number): Promise<Product[]>;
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
            size: ProductSize;
            quantity: number;
            threshold: number;
        }[];
    }>;
}
