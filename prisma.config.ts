import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma 7 tidak memuat .env otomatis
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Tidak memakai env() agar `prisma generate` (saat npm install) tetap jalan
    // walau .env belum dibuat. Perintah migrate tetap butuh DATABASE_URL.
    url: process.env.DATABASE_URL,
  },
});
