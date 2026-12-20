import { execSync } from 'node:child_process';
import pg from 'pg';

/**
 * Dijalankan sekali sebelum semua test e2e:
 * 1. membuat database test bila belum ada,
 * 2. menerapkan migrasi Prisma ke database test.
 */
export default async function setup() {
  const testUrl = new URL(process.env.DATABASE_URL!);
  const dbName = testUrl.pathname.replace(/^\//, '');
  if (!dbName.endsWith('_test') && !process.env.DATABASE_URL_TEST) {
    throw new Error(
      `Menolak menjalankan test di database "${dbName}" (harus berakhiran _test).`,
    );
  }

  const adminUrl = new URL(testUrl);
  adminUrl.pathname = '/postgres';
  adminUrl.search = '';
  const client = new pg.Client({ connectionString: adminUrl.toString() });
  await client.connect();
  const exists = await client.query(
    'SELECT 1 FROM pg_database WHERE datname = $1',
    [dbName],
  );
  if (exists.rowCount === 0) {
    // Nama database tidak bisa dikirim sebagai parameter, jadi di-quote manual
    await client.query(`CREATE DATABASE "${dbName.replaceAll('"', '""')}"`);
  }
  await client.end();

  if (!process.env.SKIP_DB_MIGRATE) {
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: testUrl.toString() },
    });
  }
}
