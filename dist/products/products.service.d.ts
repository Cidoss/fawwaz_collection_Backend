import { type Product, type ProductStatus } from './entities/product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
export declare class ProductsService {
    private products;
    private normalizeKey;
    private sumSkuStock;
    create(createProductDto: CreateProductDto): Product;
    findAll(status?: ProductStatus): Product[];
    findOne(id: string): Product;
    update(id: string, updateProductDto: UpdateProductDto): Product;
    remove(id: string): {
        id: string;
    };
    allocateStock(id: string, dto: AllocateStockDto): Product;
}
