import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { type App } from 'supertest/types.js';
import {
  bearer,
  createTestApp,
  loginAs,
  registerCustomer,
  resetDatabase,
} from './helpers.js';

type Item = { variantId: string; size: string; quantity: number };
const orderBody = (items: Item[], extra: Record<string, unknown> = {}) => ({
  recipientName: 'Siti Aminah',
  address: 'Jl. Melati No. 5, Tanah Abang, Jakarta Pusat 10230',
  shippingServiceId: 'jne-reg',
  items,
  ...extra,
});

describe('Orders & riwayat stok (e2e, PostgreSQL)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  let admin: Record<string, string>;
  let siti: Record<string, string>;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
    admin = bearer(await loginAs(app, 'admin'));
    siti = bearer(await registerCustomer(app, 'siti'));
    // Stok awal belum dialokasikan per ukuran, jadi alokasikan dulu
    await http
      .patch('/products/blus-parang-sogan/allocate')
      .set(admin)
      .set(admin)
      .send({ allocations: { M: 3, L: 2 } })
      .expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  it('membuat pesanan: harga dari server, stok berkurang, riwayat tercatat', async () => {
    const res = await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody(
          [{ variantId: 'blus-parang-sogan', size: 'M', quantity: 2 }],
          { phone: '081234567890' },
        ),
      )
      .expect(201);

    expect(res.body).toMatchObject({
      status: 'BARU',
      phone: '081234567890',
      shippingLabel: 'JNE REG (Reguler)',
      shippingFee: 18000,
      paymentMethod: 'QRIS',
      subtotal: 550000,
      discount: 0,
      grandTotal: 568000,
      items: [
        {
          variantId: 'blus-parang-sogan',
          productName: 'Blus Batik Doby Parang Sogan: Cokelat Klasik',
          size: 'M',
          quantity: 2,
          unitPrice: 275000,
          lineTotal: 550000,
        },
      ],
    });
    expect(res.body.id).toMatch(/^ORD-\d{8}-0001$/);
    expect(res.body.statusHistory).toEqual([
      { status: 'BARU', reason: 'Pesanan dibuat', at: expect.any(String) },
    ]);

    const product = await http
      .get('/products/blus-parang-sogan')
      .set(admin)
      .expect(200);
    expect(product.body).toMatchObject({ stock: 8, skuStock: { M: 1, L: 2 } });

    const moves = await http
      .get('/stock-movements?reason=PENJUALAN')
      .set(admin)
      .expect(200);
    expect(moves.body[0]).toMatchObject({
      variantId: 'blus-parang-sogan',
      size: 'M',
      delta: -2,
      beforeQty: 3,
      afterQty: 1,
      reference: res.body.id,
    });
  });

  it('baris dengan varian + ukuran yang sama digabung', async () => {
    const res = await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([
          { variantId: 'blus-parang-sogan', size: 'M', quantity: 1 },
          { variantId: 'blus-parang-sogan', size: 'M', quantity: 1 },
          { variantId: 'blus-parang-sogan', size: 'L', quantity: 1 },
        ]),
      )
      .expect(201);
    expect(res.body.items.map((i: Item) => `${i.size}:${i.quantity}`)).toEqual([
      'M:2',
      'L:1',
    ]);
  });

  it('stok kurang → 409 dan TIDAK ADA stok yang berubah (transaksi dibatalkan)', async () => {
    const res = await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([
          { variantId: 'blus-parang-sogan', size: 'M', quantity: 1 },
          { variantId: 'blus-parang-sogan', size: 'XL', quantity: 1 },
        ]),
      )
      .expect(409);
    expect(res.body.message).toMatch(/ukuran XL hanya tersisa 0/);

    const product = await http
      .get('/products/blus-parang-sogan')
      .set(admin)
      .expect(200);
    expect(product.body.skuStock.M).toBe(3);
    expect(
      (await http.get('/orders').set(admin).expect(200)).body,
    ).toHaveLength(0);
    expect(
      (
        await http
          .get('/stock-movements?reason=PENJUALAN')
          .set(admin)
          .expect(200)
      ).body,
    ).toHaveLength(0);
  });

  it('nomor pesanan tidak terlewat walau ada pesanan yang gagal', async () => {
    const ok = [{ variantId: 'blus-parang-sogan', size: 'M', quantity: 1 }];
    const fail = [{ variantId: 'blus-parang-sogan', size: 'XXL', quantity: 1 }];
    const first = await http
      .post('/orders')
      .set(siti)
      .send(orderBody(ok))
      .expect(201);
    await http.post('/orders').set(siti).send(orderBody(fail)).expect(409);
    const second = await http
      .post('/orders')
      .set(siti)
      .send(orderBody(ok))
      .expect(201);
    expect(first.body.id.endsWith('-0001')).toBe(true);
    expect(second.body.id.endsWith('-0002')).toBe(true);
  });

  it('pesanan bersamaan tidak membuat stok minus (anti oversell)', async () => {
    // Stok M = 3, ada 6 pembeli yang memesan 1 di waktu yang sama
    const attempts = await Promise.all(
      Array.from({ length: 6 }, () =>
        http
          .post('/orders')
          .set(siti)
          .send(
            orderBody([
              { variantId: 'blus-parang-sogan', size: 'M', quantity: 1 },
            ]),
          ),
      ),
    );
    const statuses = attempts.map((r) => r.status).sort((a, b) => a - b);
    expect(statuses).toEqual([201, 201, 201, 409, 409, 409]);

    const product = await http
      .get('/products/blus-parang-sogan')
      .set(admin)
      .expect(200);
    expect(product.body.skuStock.M).toBe(0);
    expect(product.body.stock).toBe(7);
  });

  it('produk yang tidak dijual atau tidak ada ditolak', async () => {
    await http
      .patch('/products/blus-parang-sogan')
      .set(admin)
      .send({ status: 'HIDDEN' })
      .expect(200);
    await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([{ variantId: 'blus-parang-sogan', size: 'M', quantity: 1 }]),
      )
      .expect(409);
    await http
      .post('/orders')
      .set(siti)
      .send(orderBody([{ variantId: 'tidak-ada', size: 'M', quantity: 1 }]))
      .expect(404);
  });

  it('validasi DTO pesanan', async () => {
    const item = [{ variantId: 'blus-parang-sogan', size: 'M', quantity: 1 }];
    await http.post('/orders').set(siti).send(orderBody([])).expect(400);
    await http
      .post('/orders')
      .set(siti)
      .send(orderBody(item, { shippingServiceId: 'pos' }))
      .expect(400);
    await http
      .post('/orders')
      .set(siti)
      .send(orderBody(item, { phone: '12345' }))
      .expect(400);
    await http
      .post('/orders')
      .set(siti)
      .send(orderBody(item, { address: 'pendek' }))
      .expect(400);
    await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([
          { variantId: 'blus-parang-sogan', size: 'XXXL', quantity: 1 },
        ]),
      )
      .expect(400);
  });

  it('alur status BARU → DIPROSES → DIKIRIM → SELESAI, lompatan ditolak', async () => {
    const order = await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([{ variantId: 'blus-parang-sogan', size: 'M', quantity: 1 }]),
      )
      .expect(201);
    const url = `/orders/${order.body.id}/status`;

    await http.patch(url).set(admin).send({ status: 'SELESAI' }).expect(409);
    await http
      .patch(url)
      .set(admin)
      .send({ status: 'DIPROSES', reason: 'QRIS diterima' })
      .expect(200);
    await http
      .patch(url)
      .set(admin)
      .send({ status: 'DIKIRIM', reason: 'Resi JNE CGK123' })
      .expect(200);
    const done = await http
      .patch(url)
      .set(admin)
      .send({ status: 'SELESAI' })
      .expect(200);

    expect(
      done.body.statusHistory.map((h: { status: string }) => h.status),
    ).toEqual(['BARU', 'DIPROSES', 'DIKIRIM', 'SELESAI']);
    await http.patch(url).set(admin).send({ status: 'DIBATALKAN' }).expect(409);
    await http
      .patch('/orders/ORD-TIDAK-ADA/status')
      .set(admin)
      .send({ status: 'DIPROSES' })
      .expect(404);
  });

  it('pembatalan mengembalikan stok dan tercatat di riwayat', async () => {
    const order = await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([{ variantId: 'blus-parang-sogan', size: 'M', quantity: 3 }]),
      )
      .expect(201);
    await http
      .patch(`/orders/${order.body.id}/status`)
      .set(admin)
      .send({ status: 'DIBATALKAN', reason: 'Pembeli batal' })
      .expect(200);

    const product = await http
      .get('/products/blus-parang-sogan')
      .set(admin)
      .expect(200);
    expect(product.body).toMatchObject({ stock: 10, skuStock: { M: 3 } });

    const moves = await http
      .get('/stock-movements?variantId=blus-parang-sogan')
      .set(admin)
      .expect(200);
    expect(
      moves.body.map((m: { reason: string }) => m.reason).slice(0, 2),
    ).toEqual(['PEMBATALAN', 'PENJUALAN']);
  });

  it('pesanan lama tetap utuh walau produknya dihapus', async () => {
    const order = await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([{ variantId: 'blus-parang-sogan', size: 'M', quantity: 1 }]),
      )
      .expect(201);
    await http
      .delete('/products/blus-parang-sogan')
      .set(bearer(await loginAs(app, 'owner')))
      .expect(200);
    const res = await http
      .get(`/orders/${order.body.id}`)
      .set(admin)
      .expect(200);
    expect(res.body.items[0].productName).toBe(
      'Blus Batik Doby Parang Sogan: Cokelat Klasik',
    );
    // Membatalkan pesanan dari produk yang sudah dihapus tidak error
    await http
      .patch(`/orders/${order.body.id}/status`)
      .set(admin)
      .send({ status: 'DIBATALKAN' })
      .expect(200);
  });

  it('GET /orders?status= dan GET /orders/stats untuk dashboard', async () => {
    const item = [{ variantId: 'blus-parang-sogan', size: 'M', quantity: 1 }];
    const a = await http
      .post('/orders')
      .set(siti)
      .send(orderBody(item))
      .expect(201);
    await http
      .post('/orders')
      .set(siti)
      .send(
        orderBody([{ variantId: 'blus-parang-sogan', size: 'L', quantity: 2 }]),
      )
      .expect(201);

    for (const status of ['DIPROSES', 'DIKIRIM', 'SELESAI']) {
      await http
        .patch(`/orders/${a.body.id}/status`)
        .set(admin)
        .send({ status })
        .expect(200);
    }

    const baru = await http.get('/orders?status=BARU').set(admin).expect(200);
    expect(baru.body).toHaveLength(1);
    await http.get('/orders?status=SALAH').set(admin).expect(400);

    const stats = await http.get('/orders/stats').set(admin).expect(200);
    expect(stats.body).toMatchObject({
      totalOrders: 2,
      newOrders: 1,
      completedOrders: 1,
      productRevenue: 275000,
      grossRevenue: 293000,
      unitsSold: 1,
      byStatus: { BARU: 1, SELESAI: 1, DIPROSES: 0, DIKIRIM: 0, DIBATALKAN: 0 },
    });
  });

  it('GET /stock-movements menolak reason yang tidak valid', async () => {
    await http.get('/stock-movements?reason=SALAH').set(admin).expect(400);
  });
});
