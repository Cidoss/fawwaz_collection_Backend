import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
import { type ProductStatus } from './entities/product.entity.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductDto: CreateProductDto): import("./entities/product.entity.js").Product;
    findAll(status?: ProductStatus): import("./entities/product.entity.js").Product[];
    findOne(id: string): import("./entities/product.entity.js").Product;
    update(id: string, updateProductDto: UpdateProductDto): import("./entities/product.entity.js").Product;
    allocateStock(id: string, allocateStockDto: AllocateStockDto): import("./entities/product.entity.js").Product;
    remove(id: string): {
        id: string;
    };
}
