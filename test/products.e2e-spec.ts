import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { type App } from 'supertest/types.js';
import { bearer, createTestApp, loginAs, resetDatabase } from './helpers.js';

const newProduct = {
  name: 'Blus Batik Doby Baru: Sogan',
  group: 'Blus Batik Doby Ritsleting Belakang',
  motifSubtitle: 'Sogan · Parang',
  price: 250000,
  image: '/images/blus/blus-parang-sogan.webp',
};

describe('Products (e2e, PostgreSQL)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  let owner: Record<string, string>;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
    owner = bearer(await loginAs(app, 'owner'));
  });

  afterAll(async () => {
    await app.close();
  });

  describe('read', () => {
    it('GET /products → 19 produk awal dengan urutan katalog frontend', async () => {
      const res = await http.get('/products').expect(200);
      expect(res.body).toHaveLength(19);
      expect(res.body[0]).toMatchObject({
        id: 'blus-parang-sogan',
        name: 'Blus Batik Doby Parang Sogan: Cokelat Klasik',
        price: 275000,
        stock: 10,
        unallocated: 10,
        skuStock: { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
      });
      // Harga modal tidak terlihat oleh tamu
      expect(res.body[0].costPrice).toBeUndefined();
      expect(res.body[18].id).toBe('kemeja-semen-rama');
      // Kolom internal database tidak bocor ke client
      expect(res.body[0].sizeStocks).toBeUndefined();
    });

    it('filter status dan validasi status', async () => {
      await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({ status: 'DRAFT' })
        .expect(200);
      const drafts = await http
        .get('/products?status=DRAFT')
        .set(owner)
        .expect(200);
      expect(drafts.body.map((p: { id: string }) => p.id)).toEqual([
        'blus-parang-sogan',
      ]);
      await http.get('/products?status=abc').expect(400);
    });

    it('GET /products/:id → 404 bila tidak ada', async () => {
      await http.get('/products/tidak-ada').expect(404);
    });
  });

  describe('create', () => {
    it('stok default 10, stok per ukuran dibuat otomatis', async () => {
      const res = await http
        .post('/products')
        .set(owner)
        .send(newProduct)
        .expect(201);
      expect(res.body).toMatchObject({
        stock: 10,
        unallocated: 10,
        status: 'PUBLISHED',
        modelImage: newProduct.image,
        skuStock: { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
      });
      expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/);
    });

    it('menolak nama ganda dalam grup yang sama tanpa membedakan huruf besar (409)', async () => {
      await http.post('/products').set(owner).send(newProduct).expect(201);
      await http
        .post('/products')
        .set(owner)
        .send({ ...newProduct, name: 'BLUS BATIK DOBY BARU: SOGAN' })
        .expect(409);
    });

    it('validasi DTO: harga minimal, grup, path gambar, field asing', async () => {
      const bad = [
        { ...newProduct, price: 10000 },
        { ...newProduct, group: 'Kaos' },
        { ...newProduct, image: 'https://contoh.com/a.jpg' },
        { ...newProduct, id: 'custom-1' },
      ];
      for (const body of bad) {
        await http.post('/products').set(owner).send(body).expect(400);
      }
    });

    it('rekomendasi ke-6 ditolak (409)', async () => {
      await http
        .post('/products')
        .set(owner)
        .send({ ...newProduct, isRecommended: true })
        .expect(409);
    });
  });

  describe('update', () => {
    it('mengubah field yang dikirim saja', async () => {
      const res = await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({ price: 280000, costPrice: 150000 })
        .expect(200);
      expect(res.body).toMatchObject({
        price: 280000,
        costPrice: 150000,
        stock: 10,
      });
      expect(res.body.name).toBe(
        'Blus Batik Doby Parang Sogan: Cokelat Klasik',
      );
    });

    it('stok total tidak boleh di bawah stok yang sudah dialokasikan', async () => {
      await http
        .patch('/products/blus-parang-sogan/allocate')
        .set(owner)
        .send({ allocations: { M: 6 } })
        .expect(200);
      await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({ stock: 5 })
        .expect(409);
      const ok = await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({ stock: 8 })
        .expect(200);
      expect(ok.body.unallocated).toBe(2);
    });

    it('body kosong → 400, produk tidak ada → 404', async () => {
      await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({})
        .expect(400);
      await http
        .patch('/products/tidak-ada')
        .set(owner)
        .send({ price: 300000 })
        .expect(404);
    });
  });

  describe('alokasi stok', () => {
    it('memindahkan stok ke ukuran dan mencatat riwayat', async () => {
      const res = await http
        .patch('/products/blus-parang-sogan/allocate')
        .set(owner)
        .send({ allocations: { S: 1, M: 4 } })
        .expect(200);
      expect(res.body).toMatchObject({
        unallocated: 5,
        skuStock: { S: 1, M: 4, L: 0 },
      });

      const moves = await http
        .get('/stock-movements?variantId=blus-parang-sogan')
        .set(owner)
        .expect(200);
      expect(moves.body).toHaveLength(2);
      expect(
        moves.body.every(
          (m: { reason: string }) => m.reason === 'ALOKASI_AWAL',
        ),
      ).toBe(true);
    });

    it('menolak alokasi melebihi sisa (409) dan alokasi nol (400)', async () => {
      await http
        .patch('/products/blus-parang-sogan/allocate')
        .set(owner)
        .send({ allocations: { S: 6, M: 5 } })
        .expect(409);
      await http
        .patch('/products/blus-parang-sogan/allocate')
        .set(owner)
        .send({ allocations: {} })
        .expect(400);
    });
  });

  describe('delete', () => {
    it('menghapus produk beserta stok per ukurannya', async () => {
      await http
        .delete('/products/blus-parang-sogan')
        .set(owner)
        .expect(200, { id: 'blus-parang-sogan' });
      await http.get('/products/blus-parang-sogan').expect(404);
      await http.delete('/products/blus-parang-sogan').set(owner).expect(404);
    });
  });

  describe('query lanjutan', () => {
    it('GET /products/:id/related → grup yang sama didahulukan', async () => {
      const res = await http
        .get('/products/tunik-parang-rusak/related?limit=8')
        .expect(200);
      expect(res.body).toHaveLength(8);
      expect(
        res.body
          .slice(0, 5)
          .every((p: { group: string }) => p.group.startsWith('Tunik')),
      ).toBe(true);
      expect(res.body[5].group).not.toMatch(/^Tunik/);
      await http
        .get('/products/tunik-parang-rusak/related?limit=abc')
        .expect(400);
      await http
        .get('/products/tunik-parang-rusak/related?limit=0')
        .expect(400);
    });

    it('GET /products/stats → hitungan per status, total stok, stok menipis', async () => {
      await http
        .patch('/products/blus-parang-sogan')
        .set(owner)
        .send({ status: 'HIDDEN' })
        .expect(200);
      await http
        .patch('/products/tunik-ceplok-navy/allocate')
        .set(owner)
        .send({ allocations: { L: 2, XL: 5 } })
        .expect(200);

      const res = await http.get('/products/stats').set(owner).expect(200);
      expect(res.body).toMatchObject({
        totalProducts: 19,
        byStatus: { PUBLISHED: 18, HIDDEN: 1, DRAFT: 0, ARCHIVED: 0 },
        totalStock: 190,
        totalUnallocated: 183,
        recommendedPublished: 5,
        maxRecommended: 5,
      });
      // L (2) ≤ batas 3 → menipis; XL (5) tidak
      expect(res.body.lowStock).toEqual([
        {
          variantId: 'tunik-ceplok-navy',
          name: 'Tunik Kombinasi Doby & Toyobo Ceplok: Navy',
          size: 'L',
          quantity: 2,
          threshold: 3,
        },
      ]);
    });
  });

  it('data tetap ada setelah aplikasi dimatikan dan dinyalakan lagi', async () => {
    const created = await http
      .post('/products')
      .set(owner)
      .send(newProduct)
      .expect(201);
    await app.close();

    app = await createTestApp();
    http = request(app.getHttpServer());
    const res = await http.get(`/products/${created.body.id}`).expect(200);
    owner = bearer(await loginAs(app, 'owner'));
    expect(res.body.name).toBe(newProduct.name);
  });
});
