import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

/**
 * Test e2e memakai database TERPISAH agar data asli tidak terhapus.
 * Default: nama database dari DATABASE_URL + "_test",
 * atau isi DATABASE_URL_TEST di .env untuk menentukan sendiri.
 */
function testDatabaseUrl(): string {
  if (process.env.DATABASE_URL_TEST) return process.env.DATABASE_URL_TEST;
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum di-set di .env');
  }
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = `${url.pathname.replace(/^\//, '')}_test`;
  return url.toString();
}

const databaseUrl = testDatabaseUrl();
// Dipasang juga di proses utama agar global-setup memakai database test
process.env.DATABASE_URL = databaseUrl;

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    env: {
      DATABASE_URL: databaseUrl,
      JWT_SECRET: 'rahasia-khusus-test-e2e',
      // Batas tinggi agar test lain tidak terkena 429; test rate limit menurunkannya sendiri
      LOGIN_RATE_LIMIT: '1000',
      REGISTER_RATE_LIMIT: '1000',
    },
    // Semua file memakai database yang sama, jadi dijalankan bergantian
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
