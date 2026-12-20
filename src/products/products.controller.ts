import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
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
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { type AuthUser } from '../auth/auth.types.js';

const PRODUCT_STATUS_ENUM = Object.fromEntries(
  PRODUCT_STATUSES.map((s) => [s, s]),
);

// katalog publik, kelola produk staf, hapus & harga modal khusus OWNER
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /** harga modal cuma boleh diisi OWNER */
  private assertCostPriceAccess(user: AuthUser, costPrice: unknown) {
    if (costPrice !== undefined && user.role !== 'OWNER') {
      throw new ForbiddenException(
        'Hanya Owner yang dapat mengatur harga modal.',
      );
    }
  }

  @Post() // POST /products (staf)
  @Roles('OWNER', 'ADMIN')
  async create(
    @Body() createProductDto: CreateProductDto,
    @CurrentUser() user: AuthUser,
  ) {
    this.assertCostPriceAccess(user, createProductDto.costPrice);
    const product = await this.productsService.create(createProductDto);
    return this.productsService.toView(product, user.role);
  }

  @Public()
  @Get() // GET /products (tamu cuma lihat PUBLISHED)
  findAll(
    @Query('status', new ParseEnumPipe(PRODUCT_STATUS_ENUM, { optional: true }))
    status: ProductStatus | undefined,
    @CurrentUser() user?: AuthUser,
  ) {
    return this.productsService.findVisible(user?.role, status);
  }

  // taruh di atas ':id', kalau gak 'stats' kebaca sebagai id
  @Get('stats') // GET /products/stats (staf)
  @Roles('OWNER', 'ADMIN')
  getStats() {
    return this.productsService.getStats();
  }

  @Public()
  @Get(':id') // GET /products/blus-parang-sogan
  findOne(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.productsService.findOneVisible(id, user?.role);
  }

  @Public()
  @Get(':id/related') // GET /products/blus-parang-sogan/related?limit=4
  findRelated(
    @Param('id') id: string,
    // pakai ParseIntPipe biar 'abc' ditolak, bukan diganti default
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const size = limit ?? 4;
    if (size < 1 || size > 12) {
      throw new BadRequestException('limit harus antara 1 dan 12.');
    }
    return this.productsService.findRelated(id, size);
  }

  @Patch(':id') // PATCH /products/:id (staf)
  @Roles('OWNER', 'ADMIN')
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() user: AuthUser,
  ) {
    this.assertCostPriceAccess(user, updateProductDto.costPrice);
    const product = await this.productsService.update(id, updateProductDto);
    return this.productsService.toView(product, user.role);
  }

  @Patch(':id/allocate') // PATCH /products/:id/allocate (staf)
  @Roles('OWNER', 'ADMIN')
  async allocateStock(
    @Param('id') id: string,
    @Body() allocateStockDto: AllocateStockDto,
    @CurrentUser() user: AuthUser,
  ) {
    const product = await this.productsService.allocateStock(
      id,
      allocateStockDto,
      user.name,
    );
    return this.productsService.toView(product, user.role);
  }

  @Delete(':id') // DELETE /products/:id (khusus OWNER)
  @Roles('OWNER')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
