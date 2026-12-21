import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { type App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedDatabase } from '../src/prisma/seed-database.js';

/** overrides dipakai buat ganti provider, misalnya GroqClient tiruan */
export async function createTestApp(
  overrides: { provide: unknown; useValue: unknown }[] = [],
): Promise<INestApplication<App>> {
  let builder = Test.createTestingModule({ imports: [AppModule] });
  for (const item of overrides) {
    builder = builder.overrideProvider(item.provide).useValue(item.useValue);
  }
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  configureApp(app);
  await app.init();
  return app;
}

/** kosongin tabel lalu seed ulang */
export async function resetDatabase(app: INestApplication) {
  const prisma = app.get(PrismaService);
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE "cart_items", "favorites", "order_status_changes", "order_items", "orders",
      "order_counters", "stock_movements", "product_size_stocks", "products", "users",
      "ai_recommendations"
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
