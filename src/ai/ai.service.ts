import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { type Prisma } from '../generated/prisma/client.js';
import {
  MAX_RECOMMENDED_PRODUCTS,
  PRODUCT_SIZES,
  type ProductSize,
} from '../products/entities/product.entity.js';
import { jakartaDayKey } from '../orders/order.utils.js';
import type { AuthUser } from '../auth/auth.types.js';
import { GroqClient } from './groq.client.js';
import {
  buildUserPrompt,
  FINDER_SYSTEM_PROMPT,
  RECOMMENDATION_SYSTEM_PROMPT,
} from './ai.prompts.js';
import {
  type CatalogEntry,
  type NormalizedItem,
  normalizeFinder,
  normalizeRecommendation,
} from './ai.normalize.js';
import { suggestSize } from './size-chart.js';
import type {
  ApproveRecommendationDto,
  CreateRecommendationDto,
  ProductFinderDto,
} from './dto/ai.dto.js';

const SOLD_WINDOW_DAYS = 30;
const dailyLimit = () => Number(process.env.AI_RECOMMENDATION_DAILY_LIMIT || 5);

interface CatalogProduct {
  id: string;
  name: string;
  shortTitle: string;
  motifSubtitle: string;
  group: string;
  materialMeta: string;
  description: string;
  price: number;
  image: string;
  status: string;
  sizeStock: Record<ProductSize, number>;
  stock: number;
  sold30Days: number;
}

interface StoredItem extends NormalizedItem {
  approved?: boolean;
}

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groq: GroqClient,
  ) {}

  /** produk + stok per ukuran + terjual 30 hari. harga modal sengaja gak diambil */
  private async loadProducts(ids?: string[]): Promise<CatalogProduct[]> {
    const since = new Date(Date.now() - SOLD_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const [rows, sold] = await Promise.all([
      this.prisma.product.findMany({
        where: ids ? { id: { in: ids } } : { status: 'PUBLISHED' },
        select: {
          id: true,
          name: true,
          shortTitle: true,
          motifSubtitle: true,
          group: true,
          materialMeta: true,
          description: true,
          price: true,
          image: true,
          status: true,
          sizeStocks: { select: { size: true, quantity: true } },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.orderItem.groupBy({
        by: ['variantId'],
        where: {
          order: { createdAt: { gte: since }, status: { not: 'DIBATALKAN' } },
        },
        _sum: { quantity: true },
      }),
    ]);
    const soldMap = new Map(
      sold.map((row) => [row.variantId, row._sum.quantity ?? 0]),
    );

    return rows.map(({ sizeStocks, ...row }) => {
      const sizeStock = Object.fromEntries(
        PRODUCT_SIZES.map((size) => [
          size,
          sizeStocks.find((item) => item.size === size)?.quantity ?? 0,
        ]),
      ) as Record<ProductSize, number>;
      return {
        ...row,
        sizeStock,
        stock: Object.values(sizeStock).reduce((sum, qty) => sum + qty, 0),
        sold30Days: soldMap.get(row.id) ?? 0,
      };
    });
  }

  /** cuma produk yang terbit & masih ada stok yang boleh dipilih AI */
  private async loadEligible() {
    const products = (await this.loadProducts()).filter(
      (product) => product.stock > 0,
    );
    const catalog = new Map<string, CatalogEntry>(
      products.map((product) => [
        product.id,
        {
          id: product.id,
          name: product.shortTitle,
          motif: product.motifSubtitle,
          group: product.group,
        },
      ]),
    );
    return { products, catalog };
  }

  private toPromptProduct(product: CatalogProduct) {
    return {
      productId: product.id,
      nama: product.name,
      kelompok: product.group,
      motifWarna: product.motifSubtitle,
      bahan: product.materialMeta,
      deskripsi: product.description.slice(0, 160),
      harga: product.price,
      ukuranTersedia: PRODUCT_SIZES.filter(
        (size) => product.sizeStock[size] > 0,
      ),
    };
  }

  private productSummary(product: CatalogProduct | undefined) {
    if (!product) return null;
    return {
      name: product.name,
      motif: product.motifSubtitle,
      image: product.image,
      price: product.price,
      status: product.status,
      stock: product.stock,
      sold30Days: product.sold30Days,
      sizeStock: product.sizeStock,
    };
  }

  private async toView(row: {
    id: string;
    dayKey: string;
    brief: string;
    items: Prisma.JsonValue;
    source: string;
    status: string;
    createdByName: string;
    decidedByName: string | null;
    decidedAt: Date | null;
    createdAt: Date;
  }) {
    const items = (Array.isArray(row.items)
      ? row.items
      : []) as unknown as StoredItem[];
    const products = await this.loadProducts(
      items.map((item) => item.productId),
    );
    const byId = new Map(products.map((product) => [product.id, product]));
    return {
      ...row,
      items: items.map((item) => ({
        ...item,
        product: this.productSummary(byId.get(item.productId)),
      })),
    };
  }

  private async usedToday(dayKey: string) {
    return this.prisma.aiRecommendation.count({ where: { dayKey } });
  }

  async findToday() {
    const dayKey = jakartaDayKey(new Date());
    const [latest, used] = await Promise.all([
      this.prisma.aiRecommendation.findFirst({
        where: { dayKey },
        orderBy: { createdAt: 'desc' },
      }),
      this.usedToday(dayKey),
    ]);
    return {
      dayKey,
      remainingToday: Math.max(dailyLimit() - used, 0),
      recommendation: latest ? await this.toView(latest) : null,
    };
  }

  async createRecommendation(dto: CreateRecommendationDto, user: AuthUser) {
    const dayKey = jakartaDayKey(new Date());
    // batas harian biar kuota AI gratis gak kebuang
    if ((await this.usedToday(dayKey)) >= dailyLimit()) {
      throw new HttpException(
        `Batas ${dailyLimit()} permintaan rekomendasi AI hari ini sudah tercapai. Coba lagi besok.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const { products, catalog } = await this.loadEligible();
    if (products.length === 0) {
      throw new ConflictException(
        'Belum ada produk terbit yang stoknya tersedia untuk direkomendasikan.',
      );
    }

    const raw = await this.groq.completeJson(
      RECOMMENDATION_SYSTEM_PROMPT,
      buildUserPrompt(
        'ARAHAN TREN',
        dto.brief,
        products.map((product) => ({
          ...this.toPromptProduct(product),
          stokTotal: product.stock,
          terjual30Hari: product.sold30Days,
        })),
      ),
    );

    // cadangan kalau AI gagal: terlaris dulu, lalu stok terbanyak
    const backupIds = [...products]
      .sort((a, b) => b.sold30Days - a.sold30Days || b.stock - a.stock)
      .map((product) => product.id);
    const result = normalizeRecommendation(
      raw,
      catalog,
      backupIds,
      MAX_RECOMMENDED_PRODUCTS,
    );

    const saved = await this.prisma.aiRecommendation.create({
      data: {
        dayKey,
        brief: dto.brief,
        items: result.items as unknown as Prisma.InputJsonValue,
        source: result.source,
        createdByName: user.name,
      },
    });
    return {
      remainingToday: Math.max(
        dailyLimit() - (await this.usedToday(dayKey)),
        0,
      ),
      recommendation: await this.toView(saved),
    };
  }

  private async findPending(id: string) {
    const row = await this.prisma.aiRecommendation.findUnique({
      where: { id },
    });
    if (!row)
      throw new NotFoundException('Usulan rekomendasi tidak ditemukan.');
    if (row.status !== 'MENUNGGU') {
      throw new ConflictException('Usulan ini sudah diproses sebelumnya.');
    }
    return row;
  }

  /** satu-satunya jalan hasil AI masuk ke etalase: lewat klik Setujui dari staf */
  async approve(id: string, dto: ApproveRecommendationDto, user: AuthUser) {
    const row = await this.findPending(id);
    const items = (Array.isArray(row.items)
      ? row.items
      : []) as unknown as StoredItem[];
    const proposed = new Set(items.map((item) => item.productId));
    const unknownId = dto.productIds.find(
      (productId) => !proposed.has(productId),
    );
    if (unknownId) {
      throw new BadRequestException(
        'Produk yang disetujui harus berasal dari usulan ini.',
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      // cek ulang: bisa aja produk diubah statusnya setelah usulan dibuat
      const live = await tx.product.findMany({
        where: { id: { in: dto.productIds }, status: 'PUBLISHED' },
        select: { id: true },
      });
      if (live.length !== dto.productIds.length) {
        throw new ConflictException(
          'Ada produk yang sudah tidak terbit. Muat ulang usulan lalu pilih lagi.',
        );
      }

      // Pilihan Toko diganti sepenuhnya dengan produk yang disetujui
      await tx.product.updateMany({
        where: { isRecommended: true },
        data: { isRecommended: false },
      });
      await tx.product.updateMany({
        where: { id: { in: dto.productIds } },
        data: { isRecommended: true },
      });

      const chosen = new Set(dto.productIds);
      return tx.aiRecommendation.update({
        where: { id },
        data: {
          status: 'DISETUJUI',
          decidedByName: user.name,
          decidedAt: new Date(),
          items: items.map((item) => ({
            ...item,
            approved: chosen.has(item.productId),
          })) as unknown as Prisma.InputJsonValue,
        },
      });
    });
    return this.toView(updated);
  }

  async reject(id: string, user: AuthUser) {
    await this.findPending(id);
    const updated = await this.prisma.aiRecommendation.update({
      where: { id },
      data: {
        status: 'DITOLAK',
        decidedByName: user.name,
        decidedAt: new Date(),
      },
    });
    return this.toView(updated);
  }

  /** isi pesan gak disimpan ke database dan gak ditulis ke log */
  async findProducts(dto: ProductFinderDto) {
    const { products, catalog } = await this.loadEligible();
    if (products.length === 0) {
      return { profile: null, size: null, items: [] };
    }

    const raw = await this.groq.completeJson(
      FINDER_SYSTEM_PROMPT,
      buildUserPrompt(
        'PESAN PELANGGAN',
        dto.message,
        products.map((p) => this.toPromptProduct(p)),
      ),
    );
    const result = normalizeFinder(raw, catalog);
    const size = suggestSize(result.profile.heightCm, result.profile.weightKg);
    const byId = new Map(products.map((product) => [product.id, product]));

    const items = result.items
      .map((item) => {
        const product = byId.get(item.productId)!;
        return {
          ...item,
          product: {
            name: product.name,
            motif: product.motifSubtitle,
            image: product.image,
            price: product.price,
            availableSizes: PRODUCT_SIZES.filter(
              (s) => product.sizeStock[s] > 0,
            ),
          },
          suggestedSizeInStock: size ? product.sizeStock[size.size] > 0 : null,
        };
      })
      // yang ukurannya tersedia ditaruh di atas
      .sort(
        (a, b) =>
          Number(b.suggestedSizeInStock === true) -
          Number(a.suggestedSizeInStock === true),
      );

    return { profile: result.profile, size, items };
  }
}
