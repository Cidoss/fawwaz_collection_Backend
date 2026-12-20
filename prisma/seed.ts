// Dijalankan oleh `npx prisma db seed` (lihat prisma.config.ts)
import { existsSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { seedDatabase } from '../src/prisma/seed-database.js';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

try {
  const created = await seedDatabase(prisma);
  const total = await prisma.product.count();
  console.log(
    `Seed selesai: ${created} produk baru ditambahkan, total ${total} produk.`,
  );
} finally {
  await prisma.$disconnect();
}
