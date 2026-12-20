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
  const staff = await prisma.user.count({
    where: { role: { in: ['OWNER', 'ADMIN'] } },
  });
  console.log(
    `Seed selesai: ${created} produk baru ditambahkan, total ${total} produk.`,
  );
  console.log(
    `Akun pengelola tersedia: ${staff} (owner & admin, password ter-hash bcrypt).`,
  );
} finally {
  await prisma.$disconnect();
}
