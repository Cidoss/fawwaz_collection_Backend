import { type PrismaClient } from '../generated/prisma/client.js';
import { PRODUCT_SIZES } from '../products/entities/product.entity.js';
import { INITIAL_PRODUCTS_SEED } from '../products/products.seed.js';

/**
 * Mengisi 19 produk awal. Aman dijalankan berulang kali:
 * produk yang sudah ada TIDAK ditimpa (perubahan dari admin tetap aman).
 */
export async function seedDatabase(prisma: PrismaClient): Promise<number> {
  // createdAt dibuat berurutan agar urutan katalog sama dengan frontend
  const base = new Date('2026-01-01T00:00:00.000Z').getTime();
  let created = 0;

  for (const [index, item] of INITIAL_PRODUCTS_SEED.entries()) {
    const { skuStock, ...fields } = item;
    const existing = await prisma.product.findUnique({
      where: { id: item.id },
      select: { id: true },
    });
    if (existing) continue;

    await prisma.product.create({
      data: {
        ...fields,
        createdAt: new Date(base + index * 1000),
        sizeStocks: {
          create: PRODUCT_SIZES.map((size) => ({
            size,
            quantity: skuStock[size],
          })),
        },
      },
    });
    created += 1;
  }
  return created;
}
