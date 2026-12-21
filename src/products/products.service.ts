import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StockMovementsService } from '../stock-movements/stock-movements.service.js';
import {
  Prisma,
  type StockMovementReason,
  type UserRole,
} from '../generated/prisma/client.js';
import { isStaff } from '../auth/auth.types.js';
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  DEFAULT_PRODUCT_STOCK,
  MAX_RECOMMENDED_PRODUCTS,
  PRODUCT_SIZES,
  type Product,
  type ProductSize,
  type ProductStatus,
  type SkuStock,
} from './entities/product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';

/** satu baris permintaan stok */
export interface StockLine {
  variantId: string;
  size: ProductSize;
  quantity: number;
}

export interface StockContext {
  reason: StockMovementReason;
  reference: string;
  /** nama user yang ngubah stok */
  actorName?: string;
}

/** costPrice cuma kelihatan buat OWNER */
export type ProductView = Omit<Product, 'costPrice'> & {
  costPrice?: number | null;
};

/** sekalian ambil stok per ukuran */
const withSizes = { sizeStocks: true } satisfies Prisma.ProductInclude;
type ProductRow = Prisma.ProductGetPayload<{ include: typeof withSizes }>;

/** stok awal per ukuran buat produk baru */
const emptySizeRows = () =>
  PRODUCT_SIZES.map((size) => ({ size, quantity: 0 }));

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stockMovements: StockMovementsService,
  ) {}

  /** ubah data database ke bentuk produk yang dipakai frontend */
  private toProduct(row: ProductRow): Product {
    const { sizeStocks, ...fields } = row;
    const skuStock = PRODUCT_SIZES.reduce((acc, size) => {
      acc[size] = sizeStocks.find((s) => s.size === size)?.quantity ?? 0;
      return acc;
    }, {} as SkuStock);
    return { ...fields, skuStock };
  }

  private sumSkuStock(skuStock: SkuStock): number {
    return PRODUCT_SIZES.reduce((total, size) => total + skuStock[size], 0);
  }

  private async findRow(
    id: string,
    db: Prisma.TransactionClient = this.prisma,
  ): Promise<ProductRow> {
    const row = await db.product.findUnique({
      where: { id },
      include: withSizes,
    });
    if (!row) {
      throw new NotFoundException('Produk tidak ditemukan.');
    }
    return row;
  }

  /** nama produk gak boleh kembar dalam satu grup */
  private async assertUniqueName(
    db: Prisma.TransactionClient,
    group: string,
    name: string,
    excludeId?: string,
  ) {
    const duplicate = await db.product.findFirst({
      where: {
        group,
        name: { equals: name, mode: 'insensitive' },
        id: excludeId ? { not: excludeId } : undefined,
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new ConflictException(
        `Produk "${name}" pada grup "${group}" sudah ada.`,
      );
    }
  }

  /** maks 5 produk rekomendasi */
  private async assertRecommendationLimit(
    db: Prisma.TransactionClient,
    candidate: { id?: string; isRecommended: boolean; status: ProductStatus },
  ) {
    if (!candidate.isRecommended || candidate.status !== 'PUBLISHED') return;
    const others = await db.product.count({
      where: {
        isRecommended: true,
        status: 'PUBLISHED',
        id: candidate.id ? { not: candidate.id } : undefined,
      },
    });
    if (others >= MAX_RECOMMENDED_PRODUCTS) {
      throw new ConflictException(
        `Produk rekomendasi yang terbit sudah ${MAX_RECOMMENDED_PRODUCTS}. Lepas label rekomendasi produk lain terlebih dahulu.`,
      );
    }
  }

  /** gabungin baris dengan varian + ukuran yang sama */
  private mergeLines(lines: StockLine[]): StockLine[] {
    const map = new Map<string, StockLine>();
    for (const line of lines) {
      const key = `${line.variantId}::${line.size}`;
      const existing = map.get(key);
      if (existing) {
        existing.quantity += line.quantity;
      } else {
        map.set(key, { ...line });
      }
    }
    return [...map.values()];
  }

  /** sembunyiin harga modal selain OWNER */
  toView(product: Product, role?: UserRole): ProductView {
    if (role === 'OWNER') return product;
    const { costPrice: _hidden, ...rest } = product;
    return rest;
  }

  /** tamu & pelanggan cuma lihat PUBLISHED */
  async findVisible(
    role?: UserRole,
    status?: ProductStatus,
  ): Promise<ProductView[]> {
    const products = await this.findAll(isStaff(role) ? status : 'PUBLISHED');
    return products.map((p) => this.toView(p, role));
  }

  async findOneVisible(id: string, role?: UserRole): Promise<ProductView> {
    const product = await this.findOne(id);
    if (!isStaff(role) && product.status !== 'PUBLISHED') {
      throw new NotFoundException('Produk tidak ditemukan.');
    }
    return this.toView(product, role);
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const stock = dto.stock ?? DEFAULT_PRODUCT_STOCK;
    const isRecommended = dto.isRecommended ?? false;
    const status = dto.status ?? 'PUBLISHED';
    const image = dto.image.trim();

    const row = await this.prisma.$transaction(async (tx) => {
      await this.assertUniqueName(tx, dto.group, dto.name);
      await this.assertRecommendationLimit(tx, { isRecommended, status });

      return tx.product.create({
        data: {
          name: dto.name.trim(),
          group: dto.group,
          motifSubtitle: dto.motifSubtitle.trim(),
          price: dto.price,
          costPrice: dto.costPrice ?? null,
          stock,
          unallocated: stock,
          lowStockThreshold:
            dto.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
          isRecommended,
          status,
          image,
          modelImage: dto.modelImage?.trim() || image,
          shortTitle: dto.shortTitle?.trim() || dto.group,
          groupSubtitle: dto.groupSubtitle?.trim() || '',
          materialMeta: dto.materialMeta?.trim() || '',
          description: dto.description?.trim() || '',
          sizeStocks: { create: emptySizeRows() },
        },
        include: withSizes,
      });
    });
    return this.toProduct(row);
  }

  async findAll(status?: ProductStatus): Promise<Product[]> {
    const rows = await this.prisma.product.findMany({
      where: { status },
      include: withSizes,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map((row) => this.toProduct(row));
  }

  async findOne(id: string): Promise<Product> {
    return this.toProduct(await this.findRow(id));
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Minimal satu field harus dikirim untuk memperbarui produk.',
      );
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const current = this.toProduct(await this.findRow(id, tx));

      const nextGroup = dto.group ?? current.group;
      const nextName = dto.name !== undefined ? dto.name.trim() : current.name;
      await this.assertUniqueName(tx, nextGroup, nextName, id);

      const allocatedTotal = this.sumSkuStock(current.skuStock);
      const nextStock = dto.stock ?? current.stock;
      if (nextStock < allocatedTotal) {
        throw new ConflictException(
          `Stok total (${nextStock}) tidak boleh lebih kecil dari stok ukuran yang sudah teralokasi (${allocatedTotal}).`,
        );
      }

      await this.assertRecommendationLimit(tx, {
        id,
        isRecommended: dto.isRecommended ?? current.isRecommended,
        status: dto.status ?? current.status,
      });

      return tx.product.update({
        where: { id },
        data: {
          name: nextName,
          group: nextGroup,
          motifSubtitle: dto.motifSubtitle?.trim(),
          price: dto.price,
          costPrice: dto.costPrice,
          stock: nextStock,
          unallocated: nextStock - allocatedTotal,
          isRecommended: dto.isRecommended,
          status: dto.status,
          image: dto.image?.trim(),
          modelImage: dto.modelImage?.trim(),
          shortTitle: dto.shortTitle?.trim(),
          groupSubtitle: dto.groupSubtitle?.trim(),
          materialMeta: dto.materialMeta?.trim(),
          description: dto.description?.trim(),
          lowStockThreshold: dto.lowStockThreshold,
        },
        include: withSizes,
      });
    });
    return this.toProduct(row);
  }

  async remove(id: string): Promise<{ id: string }> {
    // stok ikut kehapus, pesanan lama aman karena nyimpen salinan nama & harga
    const { count } = await this.prisma.product.deleteMany({ where: { id } });
    if (count === 0) {
      throw new NotFoundException('Produk tidak ditemukan.');
    }
    return { id };
  }

  async allocateStock(
    id: string,
    dto: AllocateStockDto,
    actorName?: string,
  ): Promise<Product> {
    const allocations = dto.allocations ?? {};
    const totalRequested = PRODUCT_SIZES.reduce(
      (sum, size) => sum + (allocations[size] ?? 0),
      0,
    );
    if (totalRequested <= 0) {
      throw new BadRequestException(
        'Minimal satu ukuran harus memiliki jumlah alokasi lebih dari 0.',
      );
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const current = await this.findRow(id, tx);

      // update bersyarat: cuma jalan kalau stok masih cukup
      const { count } = await tx.product.updateMany({
        where: { id, unallocated: { gte: totalRequested } },
        data: { unallocated: { decrement: totalRequested } },
      });
      if (count === 0) {
        throw new ConflictException(
          `Total alokasi (${totalRequested}) melebihi sisa stok yang belum teralokasi (${current.unallocated}).`,
        );
      }

      for (const size of PRODUCT_SIZES) {
        const addQty = allocations[size] ?? 0;
        if (addQty <= 0) continue;
        const updated = await tx.productSizeStock.upsert({
          where: { productId_size: { productId: id, size } },
          create: { productId: id, size, quantity: addQty },
          update: { quantity: { increment: addQty } },
        });
        await this.stockMovements.record(tx, {
          variantId: id,
          size,
          beforeQty: updated.quantity - addQty,
          afterQty: updated.quantity,
          reason: 'ALOKASI_AWAL',
          actorName,
        });
      }

      return this.findRow(id, tx);
    });
    return this.toProduct(row);
  }

  /** kurangi stok per ukuran, pakai update bersyarat jadi stok gak bisa minus */
  async reserveStock(
    tx: Prisma.TransactionClient,
    lines: StockLine[],
    context: StockContext,
  ): Promise<Product[]> {
    const reserved = new Map<string, Product>();

    for (const line of this.mergeLines(lines)) {
      const product = await tx.product.findUnique({
        where: { id: line.variantId },
        select: { name: true, status: true },
      });
      if (!product) {
        throw new NotFoundException(
          `Produk ${line.variantId} tidak ditemukan.`,
        );
      }
      if (product.status !== 'PUBLISHED') {
        throw new ConflictException(
          `Produk "${product.name}" sedang tidak dijual.`,
        );
      }

      const { count } = await tx.productSizeStock.updateMany({
        where: {
          productId: line.variantId,
          size: line.size,
          quantity: { gte: line.quantity },
        },
        data: { quantity: { decrement: line.quantity } },
      });
      if (count === 0) {
        const sizeRow = await tx.productSizeStock.findUnique({
          where: {
            productId_size: { productId: line.variantId, size: line.size },
          },
        });
        throw new ConflictException(
          `Stok "${product.name}" ukuran ${line.size} hanya tersisa ${sizeRow?.quantity ?? 0}.`,
        );
      }

      await tx.product.update({
        where: { id: line.variantId },
        data: { stock: { decrement: line.quantity } },
      });

      const after = await tx.productSizeStock.findUniqueOrThrow({
        where: {
          productId_size: { productId: line.variantId, size: line.size },
        },
      });
      await this.stockMovements.record(tx, {
        variantId: line.variantId,
        size: line.size,
        beforeQty: after.quantity + line.quantity,
        afterQty: after.quantity,
        reason: context.reason,
        reference: context.reference,
        actorName: context.actorName,
      });

      reserved.set(
        line.variantId,
        this.toProduct(await this.findRow(line.variantId, tx)),
      );
    }
    return [...reserved.values()];
  }

  /** balikin stok, misal pesanan dibatalkan */
  async releaseStock(
    tx: Prisma.TransactionClient,
    lines: StockLine[],
    context: StockContext,
  ): Promise<void> {
    for (const line of this.mergeLines(lines)) {
      const { count } = await tx.productSizeStock.updateMany({
        where: { productId: line.variantId, size: line.size },
        data: { quantity: { increment: line.quantity } },
      });
      // produk udah dihapus, skip
      if (count === 0) continue;

      await tx.product.update({
        where: { id: line.variantId },
        data: { stock: { increment: line.quantity } },
      });
      const after = await tx.productSizeStock.findUniqueOrThrow({
        where: {
          productId_size: { productId: line.variantId, size: line.size },
        },
      });
      await this.stockMovements.record(tx, {
        variantId: line.variantId,
        size: line.size,
        beforeQty: after.quantity - line.quantity,
        afterQty: after.quantity,
        reason: context.reason,
        reference: context.reference,
        actorName: context.actorName,
      });
    }
  }

  /** produk terkait: grup yang sama duluan, cuma PUBLISHED */
  async findRelated(id: string, limit = 4): Promise<ProductView[]> {
    const product = await this.findRow(id);
    if (product.status !== 'PUBLISHED') {
      throw new NotFoundException('Produk tidak ditemukan.');
    }
    const base = {
      status: 'PUBLISHED' as const,
      id: { not: product.id },
    };
    const orderBy = [{ createdAt: 'asc' as const }, { id: 'asc' as const }];

    const sameGroup = await this.prisma.product.findMany({
      where: { ...base, group: product.group },
      include: withSizes,
      orderBy,
      take: limit,
    });
    const otherGroups =
      sameGroup.length < limit
        ? await this.prisma.product.findMany({
            where: { ...base, group: { not: product.group } },
            include: withSizes,
            orderBy,
            take: limit - sameGroup.length,
          })
        : [];

    return [...sameGroup, ...otherGroups].map((row) =>
      this.toView(this.toProduct(row)),
    );
  }

  /** statistik katalog: groupBy, aggregate, count, sama query JOIN stok menipis */
  async getStats() {
    const [byStatus, totals, recommendedPublished, lowStock] =
      await Promise.all([
        this.prisma.product.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        this.prisma.product.aggregate({
          _count: { _all: true },
          _sum: { stock: true, unallocated: true },
        }),
        this.prisma.product.count({
          where: { isRecommended: true, status: 'PUBLISHED' },
        }),
        // $queryRaw pakai template literal, nilainya jadi parameter jadi aman dari SQL injection
        this.prisma.$queryRaw<
          {
            variantId: string;
            name: string;
            size: ProductSize;
            quantity: number;
            threshold: number;
          }[]
        >`
        SELECT p."id" AS "variantId", p."name", s."size", s."quantity", p."lowStockThreshold" AS "threshold"
        FROM "product_size_stocks" s
        JOIN "products" p ON p."id" = s."productId"
        WHERE p."status" = 'PUBLISHED'
          AND s."quantity" > 0
          AND s."quantity" <= p."lowStockThreshold"
        ORDER BY s."quantity" ASC, p."name" ASC
        LIMIT ${50}
      `,
      ]);

    const statusCount = Object.fromEntries(
      ['PUBLISHED', 'DRAFT', 'HIDDEN', 'ARCHIVED'].map((s) => [s, 0]),
    ) as Record<ProductStatus, number>;
    for (const row of byStatus) {
      statusCount[row.status] = row._count._all;
    }

    return {
      totalProducts: totals._count._all,
      byStatus: statusCount,
      totalStock: totals._sum.stock ?? 0,
      totalUnallocated: totals._sum.unallocated ?? 0,
      recommendedPublished,
      maxRecommended: MAX_RECOMMENDED_PRODUCTS,
      lowStock,
    };
  }
}
