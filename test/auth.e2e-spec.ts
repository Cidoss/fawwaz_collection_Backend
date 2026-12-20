import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { type App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import {
  bearer,
  createTestApp,
  loginAs,
  registerCustomer,
  resetDatabase,
} from './helpers.js';

describe('JWT Auth & keamanan dasar (e2e)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('1. Registrasi & login dengan bcrypt', () => {
    it('password disimpan sebagai hash bcrypt, bukan plaintext', async () => {
      await registerCustomer(app, 'siti');
      const user = await app
        .get(PrismaService)
        .user.findUniqueOrThrow({ where: { username: 'siti' } });

      expect(user.passwordHash).not.toBe('rahasia123');
      expect(user.passwordHash).toMatch(/^\$2[aby]\$10\$.{53}$/);
    });

    it('akun owner/admin hasil seed juga ter-hash', async () => {
      const staff = await app
        .get(PrismaService)
        .user.findMany({ where: { role: { not: 'CUSTOMER' } } });
      expect(staff).toHaveLength(2);
      for (const user of staff)
        expect(user.passwordHash).toMatch(/^\$2b\$10\$/);
    });

    it('register mengembalikan token dan user tanpa password/hash', async () => {
      const res = await http
        .post('/auth/register')
        .send({
          name: 'Siti',
          username: 'Siti',
          gmail: 'Siti@Gmail.com',
          password: 'rahasia123',
        })
        .expect(201);

      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        username: 'siti',
        gmail: 'siti@gmail.com',
        role: 'CUSTOMER',
      });
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it('validasi registrasi: username ganda 409, email non-gmail 400, password < 8 400', async () => {
      await registerCustomer(app, 'siti');
      await http
        .post('/auth/register')
        .send({
          name: 'Siti 2',
          username: 'SITI',
          gmail: 'lain@gmail.com',
          password: 'rahasia123',
        })
        .expect(409);
      await http
        .post('/auth/register')
        .send({
          name: 'Budi',
          username: 'budi',
          gmail: 'budi@yahoo.com',
          password: 'rahasia123',
        })
        .expect(400);
      await http
        .post('/auth/register')
        .send({
          name: 'Budi',
          username: 'budi',
          gmail: 'budi@gmail.com',
          password: '123',
        })
        .expect(400);
    });

    it('tidak bisa mendaftar sebagai ADMIN lewat field role (mass assignment ditolak)', async () => {
      await http
        .post('/auth/register')
        .send({
          name: 'Nakal',
          username: 'nakal',
          gmail: 'nakal@gmail.com',
          password: 'rahasia123',
          role: 'OWNER',
        })
        .expect(400);
    });

    it('login: benar → 200 + accessToken, salah → 401 dengan pesan yang sama', async () => {
      const ok = await http
        .post('/auth/login')
        .send({ username: 'OWNER', password: 'owner123' })
        .expect(200);
      expect(ok.body).toMatchObject({
        tokenType: 'Bearer',
        user: { username: 'owner', role: 'OWNER' },
      });
      expect(ok.body.accessToken.split('.')).toHaveLength(3);

      const wrongPassword = await http
        .post('/auth/login')
        .send({ username: 'owner', password: 'salah' })
        .expect(401);
      const unknownUser = await http
        .post('/auth/login')
        .send({ username: 'tidakada', password: 'salah' })
        .expect(401);
      expect(wrongPassword.body.message).toBe(unknownUser.body.message);
    });
  });

  describe('2 & 3. JWT di header Authorization + Guard (401)', () => {
    it('endpoint privat tanpa token → 401', async () => {
      const res = await http.get('/auth/me').expect(401);
      expect(res.body.message).toBe('Silakan login terlebih dahulu.');
      await http.get('/cart').expect(401);
      await http.post('/orders').send({}).expect(401);
    });

    it('token palsu atau rusak → 401', async () => {
      await http
        .get('/auth/me')
        .set('Authorization', 'Bearer token.palsu.sekali')
        .expect(401);
      const token = await loginAs(app, 'owner');
      const tampered =
        token.slice(0, -3) + (token.endsWith('abc') ? 'xyz' : 'abc');
      await http.get('/auth/me').set(bearer(tampered)).expect(401);
    });

    it('format header selain "Bearer <token>" → 401', async () => {
      const token = await loginAs(app, 'owner');
      await http.get('/auth/me').set('Authorization', token).expect(401);
      await http
        .get('/auth/me')
        .set('Authorization', `Basic ${token}`)
        .expect(401);
    });

    it('token valid → 200 dan data user dari database', async () => {
      const token = await loginAs(app, 'admin');
      const me = await http.get('/auth/me').set(bearer(token)).expect(200);
      expect(me.body).toMatchObject({
        username: 'admin',
        role: 'ADMIN',
        name: 'Staf Operasional',
      });
      expect(me.body.passwordHash).toBeUndefined();
    });

    it('role tidak sesuai → 403', async () => {
      const customer = bearer(await registerCustomer(app));
      const admin = bearer(await loginAs(app, 'admin'));
      await http.get('/products/stats').set(customer).expect(403);
      await http.get('/users').set(customer).expect(403);
      await http
        .post('/products')
        .set(customer)
        .send({
          name: 'X Baru: Y',
          group: 'Blus Batik Doby Ritsleting Belakang',
          motifSubtitle: 'Y',
          price: 100000,
          image: '/images/a.webp',
        })
        .expect(403);
      // Hapus produk khusus OWNER
      await http.delete('/products/blus-parang-sogan').set(admin).expect(403);
      // Harga modal khusus OWNER
      await http
        .patch('/products/blus-parang-sogan')
        .set(admin)
        .send({ costPrice: 1000 })
        .expect(403);
    });

    it('katalog publik tetap bisa dibuka tanpa login, tanpa harga modal & produk draf', async () => {
      const owner = bearer(await loginAs(app, 'owner'));
      await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({ status: 'DRAFT', costPrice: 150000 })
        .expect(200);

      const guest = await http.get('/products').expect(200);
      expect(guest.body).toHaveLength(18);
      expect(guest.body[0].costPrice).toBeUndefined();
      await http.get('/products/blus-parang-sogan').expect(404);

      const staff = await http.get('/products').set(owner).expect(200);
      expect(staff.body).toHaveLength(19);
      expect(
        staff.body.find((p: { id: string }) => p.id === 'blus-parang-sogan')
          .costPrice,
      ).toBe(150000);
    });

    it('pelanggan hanya melihat pesanannya sendiri', async () => {
      const admin = bearer(await loginAs(app, 'admin'));
      await http
        .patch('/products/tunik-ceplok-navy/allocate')
        .set(admin)
        .send({ allocations: { L: 5 } })
        .expect(200);
      const siti = bearer(await registerCustomer(app, 'siti'));
      const budi = bearer(await registerCustomer(app, 'budi'));

      const order = await http
        .post('/orders')
        .set(siti)
        .send({
          recipientName: 'Siti Aminah',
          address: 'Jl. Melati No. 5, Jakarta Pusat',
          shippingServiceId: 'jne-reg',
          items: [{ variantId: 'tunik-ceplok-navy', size: 'L', quantity: 1 }],
        })
        .expect(201);

      expect(
        (await http.get('/orders').set(budi).expect(200)).body,
      ).toHaveLength(0);
      await http.get(`/orders/${order.body.id}`).set(budi).expect(404);
      await http
        .patch(`/orders/${order.body.id}/status`)
        .set(budi)
        .send({ status: 'DIBATALKAN' })
        .expect(404);
      // Pelanggan tidak boleh memproses pesanan, hanya membatalkan
      await http
        .patch(`/orders/${order.body.id}/status`)
        .set(siti)
        .send({ status: 'DIPROSES' })
        .expect(403);
      await http
        .patch(`/orders/${order.body.id}/status`)
        .set(siti)
        .send({ status: 'DIBATALKAN' })
        .expect(200);
    });
  });

  describe('4. Keamanan dasar tambahan', () => {
    it('helmet memasang security header dan menghapus X-Powered-By', async () => {
      const res = await http.get('/').expect(200);
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(res.headers['strict-transport-security']).toContain('max-age=');
      expect(res.headers['content-security-policy']).toContain(
        "default-src 'self'",
      );
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('rate limiting login: lebih dari batas per menit → 429', async () => {
      const previous = process.env.LOGIN_RATE_LIMIT;
      process.env.LOGIN_RATE_LIMIT = '3';
      // Aplikasi baru agar hitungan percobaan mulai dari nol
      const fresh = await createTestApp();
      const server = request(fresh.getHttpServer());
      try {
        for (let i = 0; i < 3; i++) {
          await server
            .post('/auth/login')
            .send({ username: 'owner', password: 'salah' })
            .expect(401);
        }
        const blocked = await server
          .post('/auth/login')
          .send({ username: 'owner', password: 'owner123' })
          .expect(429);
        expect(blocked.body.message).toMatch(/Terlalu banyak percobaan/);
        expect(blocked.headers['retry-after']).toBeDefined();
      } finally {
        process.env.LOGIN_RATE_LIMIT = previous;
        await fresh.close();
      }
    });

    it('CORS hanya mengizinkan origin frontend dan header Authorization', async () => {
      const res = await http
        .options('/auth/me')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'authorization');
      expect(res.headers['access-control-allow-origin']).toBe(
        'http://localhost:5173',
      );
      expect(res.headers['access-control-allow-headers']).toContain(
        'Authorization',
      );

      const evil = await http.get('/').set('Origin', 'https://situs-jahat.com');
      expect(evil.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('input berbahaya tidak menyebabkan SQL injection (Prisma memakai parameter)', async () => {
      await http
        .post('/auth/login')
        .send({ username: "owner' OR '1'='1", password: "x' OR '1'='1" })
        .expect(401);
      await http.get("/products/blus-parang-sogan' OR '1'='1").expect(404);
      const count = await app.get(PrismaService).product.count();
      expect(count).toBe(19);
    });
  });
});
