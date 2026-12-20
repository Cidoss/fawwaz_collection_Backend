import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { type App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedDatabase } from '../src/prisma/seed-database.js';

export async function createTestApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  configureApp(app);
  await app.init();
  return app;
}

/** Mengosongkan semua tabel lalu mengisi ulang 19 produk + akun owner/admin. */
export async function resetDatabase(app: INestApplication) {
  const prisma = app.get(PrismaService);
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE "cart_items", "favorites", "order_status_changes", "order_items", "orders",
      "order_counters", "stock_movements", "product_size_stocks", "products", "users"
    RESTART IDENTITY CASCADE
  `);
  await seedDatabase(prisma);
}

export async function loginAs(
  app: INestApplication<App>,
  username: string,
  password = username === 'owner'
    ? 'owner123'
    : username === 'admin'
      ? 'admin123'
      : 'rahasia123',
): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ username, password })
    .expect(200);
  return res.body.accessToken as string;
}

export async function registerCustomer(
  app: INestApplication<App>,
  username = 'siti',
): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/auth/register')
    .send({
      name: username === 'siti' ? 'Siti Aminah' : `Pelanggan ${username}`,
      username,
      gmail: `${username}@gmail.com`,
      phone: '081234567890',
      password: 'rahasia123',
    })
    .expect(201);
  return res.body.accessToken as string;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
