import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
import {
  PRODUCT_STATUSES,
  type ProductStatus,
} from './entities/product.entity.js';

const PRODUCT_STATUS_ENUM = Object.fromEntries(
  PRODUCT_STATUSES.map((s) => [s, s]),
);

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post() // POST /products
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get() // GET /products
  findAll(
    @Query('status', new ParseEnumPipe(PRODUCT_STATUS_ENUM, { optional: true }))
    status?: ProductStatus,
  ) {
    return this.productsService.findAll(status);
  }

  @Get('stats') // GET /products/stats
  getStats() {
    return this.productsService.getStats();
  }

  @Get(':id') // GET /products/blus-parang-sogan
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Get(':id/related')
  findRelated(
    @Param('id') id: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const size = limit ?? 4;
    if (size < 1 || size > 12) {
      throw new BadRequestException('limit harus antara 1 dan 12.');
    }
    return this.productsService.findRelated(id, size);
  }

  @Patch(':id') // PATCH /products/blus-parang-sogan
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Patch(':id/allocate') // PATCH /products/blus-parang-sogan/allocate
  allocateStock(
    @Param('id') id: string,
    @Body() allocateStockDto: AllocateStockDto,
  ) {
    return this.productsService.allocateStock(id, allocateStockDto);
  }

  @Delete(':id') // DELETE /products/blus-parang-sogan
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
