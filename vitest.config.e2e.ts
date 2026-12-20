import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

// test e2e pakai database terpisah (nama database + _test)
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
      // limit dinaikin biar test lain gak kena 429
      LOGIN_RATE_LIMIT: '1000',
      REGISTER_RATE_LIMIT: '1000',
    },
    // satu database dipakai bareng, jadi jalan bergantian
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
