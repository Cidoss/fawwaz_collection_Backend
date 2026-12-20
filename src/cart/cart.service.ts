import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { type ProductSize } from '../generated/prisma/client.js';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart-item.dto.js';

export interface CartLineView {
  variantId: string;
  size: ProductSize;
  quantity: number;
  name: string;
  image: string;
  unitPrice: number;
  lineTotal: number;
  /** Stok ukuran ini yang tersedia saat ini. */
  availableStock: number;
  /** false bila produk sudah tidak dijual atau stok tidak cukup. */
  isAvailable: boolean;
}

export interface CartView {
  items: CartLineView[];
  totalQuantity: number;
  subtotal: number;
}

/** Keranjang per akun, tersimpan di tabel cart_items. */
@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  /** Produk harus PUBLISHED dan stok ukuran harus mencukupi. */
  private async assertAvailable(
    productId: string,
    size: ProductSize,
    quantity: number,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        name: true,
        status: true,
        sizeStocks: { where: { size }, select: { quantity: true } },
      },
    });
    if (!product || product.status !== 'PUBLISHED') {
      throw new NotFoundException('Produk tidak ditemukan.');
    }
    const available = product.sizeStocks[0]?.quantity ?? 0;
    if (quantity > available) {
      throw new ConflictException(
        `Stok "${product.name}" ukuran ${size} hanya tersisa ${available}.`,
      );
    }
  }

  async getCart(userId: string): Promise<CartView> {
    const rows = await this.prisma.cartItem.findMany({
      where: { userId },
      orderBy: { addedAt: 'asc' },
      include: {
        product: {
          select: {
            name: true,
            image: true,
            price: true,
            status: true,
            sizeStocks: { select: { size: true, quantity: true } },
          },
        },
      },
    });

    const items = rows.map((row): CartLineView => {
      const availableStock =
        row.product.sizeStocks.find((s) => s.size === row.size)?.quantity ?? 0;
      return {
        variantId: row.productId,
        size: row.size,
        quantity: row.quantity,
        name: row.product.name,
        image: row.product.image,
        unitPrice: row.product.price,
        lineTotal: row.product.price * row.quantity,
        availableStock,
        isAvailable:
          row.product.status === 'PUBLISHED' && row.quantity <= availableStock,
      };
    });

    return {
      items,
      totalQuantity: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.lineTotal, 0),
    };
  }

  async addItem(userId: string, dto: AddCartItemDto): Promise<CartView> {
    const key = { userId, productId: dto.variantId, size: dto.size };
    const existing = await this.prisma.cartItem.findUnique({
      where: { userId_productId_size: key },
      select: { quantity: true },
    });
    const nextQty = (existing?.quantity ?? 0) + dto.quantity;
    await this.assertAvailable(dto.variantId, dto.size, nextQty);

    await this.prisma.cartItem.upsert({
      where: { userId_productId_size: key },
      create: { ...key, quantity: dto.quantity },
      update: { quantity: nextQty },
    });
    return this.getCart(userId);
  }

  async updateItem(userId: string, dto: UpdateCartItemDto): Promise<CartView> {
    if (dto.quantity === 0) {
      return this.removeItem(userId, dto.variantId, dto.size);
    }
    const key = { userId, productId: dto.variantId, size: dto.size };
    const existing = await this.prisma.cartItem.findUnique({
      where: { userId_productId_size: key },
      select: { quantity: true },
    });
    if (!existing) {
      throw new NotFoundException('Item tidak ada di keranjang.');
    }
    await this.assertAvailable(dto.variantId, dto.size, dto.quantity);
    await this.prisma.cartItem.update({
      where: { userId_productId_size: key },
      data: { quantity: dto.quantity },
    });
    return this.getCart(userId);
  }

  async removeItem(
    userId: string,
    productId: string,
    size: ProductSize,
  ): Promise<CartView> {
    await this.prisma.cartItem.deleteMany({
      where: { userId, productId, size },
    });
    return this.getCart(userId);
  }

  async clear(userId: string): Promise<CartView> {
    await this.prisma.cartItem.deleteMany({ where: { userId } });
    return this.getCart(userId);
  }
}
