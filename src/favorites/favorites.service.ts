import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ProductsService,
  type ProductView,
} from '../products/products.service.js';

export interface FavoritesView {
  favoriteIds: string[];
  products: ProductView[];
}

@Injectable()
export class FavoritesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly productsService: ProductsService,
  ) {}

  async get(userId: string): Promise<FavoritesView> {
    const rows = await this.prisma.favorite.findMany({
      // produk yang gak dijual gak ditampilin
      where: { userId, product: { status: 'PUBLISHED' } },
      orderBy: { addedAt: 'asc' },
      select: { productId: true },
    });
    const ids = rows.map((r) => r.productId);
    const published = await this.productsService.findVisible(undefined);
    const products = ids
      .map((id) => published.find((p) => p.id === id))
      .filter((p): p is ProductView => Boolean(p));
    return { favoriteIds: products.map((p) => p.id), products };
  }

  /** kalau udah difavoritin, gak bikin duplikat */
  async add(userId: string, productId: string): Promise<FavoritesView> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { status: true },
    });
    if (!product || product.status !== 'PUBLISHED') {
      throw new NotFoundException('Produk tidak ditemukan.');
    }
    await this.prisma.favorite.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
    return this.get(userId);
  }

  async remove(userId: string, productId: string): Promise<FavoritesView> {
    await this.prisma.favorite.deleteMany({ where: { userId, productId } });
    return this.get(userId);
  }
}
