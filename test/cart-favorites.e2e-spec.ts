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

describe('Keranjang & favorit per akun (e2e)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  let siti: Record<string, string>;
  let admin: Record<string, string>;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
    siti = bearer(await registerCustomer(app, 'siti'));
    admin = bearer(await loginAs(app, 'admin'));
    await http
      .patch('/products/blus-truntum-hitam/allocate')
      .set(admin)
      .send({ allocations: { M: 3, L: 2 } })
      .expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  it('menambah, menggabungkan, mengubah, dan menghapus baris keranjang', async () => {
    await http
      .post('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'M', quantity: 1 })
      .expect(201);
    const merged = await http
      .post('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'M', quantity: 1 })
      .expect(201);
    expect(merged.body.items).toHaveLength(1);
    expect(merged.body.items[0]).toMatchObject({
      quantity: 2,
      unitPrice: 295000,
      lineTotal: 590000,
      isAvailable: true,
    });

    const zero = await http
      .patch('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'M', quantity: 0 })
      .expect(200);
    expect(zero.body).toEqual({ items: [], totalQuantity: 0, subtotal: 0 });
  });

  it('menolak jumlah melebihi stok ukuran (409)', async () => {
    await http
      .post('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'M', quantity: 4 })
      .expect(409);
  });

  it('keranjang tersimpan per akun dan tetap ada setelah login ulang', async () => {
    await http
      .post('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'L', quantity: 1 })
      .expect(201);
    const budi = bearer(await registerCustomer(app, 'budi'));
    expect(
      (await http.get('/cart').set(budi).expect(200)).body.items,
    ).toHaveLength(0);

    const sitiAgain = bearer(await loginAs(app, 'siti'));
    expect(
      (await http.get('/cart').set(sitiAgain).expect(200)).body.items,
    ).toHaveLength(1);
  });

  it('barang yang sudah dipesan otomatis keluar dari keranjang', async () => {
    await http
      .post('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'M', quantity: 2 })
      .expect(201);
    await http
      .post('/cart/items')
      .set(siti)
      .send({ variantId: 'blus-truntum-hitam', size: 'L', quantity: 1 })
      .expect(201);
    await http
      .post('/orders')
      .set(siti)
      .send({
        recipientName: 'Siti Aminah',
        address: 'Jl. Melati No. 5, Jakarta Pusat',
        shippingServiceId: 'jne-reg',
        items: [{ variantId: 'blus-truntum-hitam', size: 'M', quantity: 2 }],
      })
      .expect(201);
    const cart = await http.get('/cart').set(siti).expect(200);
    expect(cart.body.items.map((i: { size: string }) => i.size)).toEqual(['L']);
  });

  it('favorit idempoten, tersimpan per akun, dan menolak produk yang tidak dijual', async () => {
    await http.put('/favorites/blus-truntum-hitam').set(siti).expect(200);
    const twice = await http
      .put('/favorites/blus-truntum-hitam')
      .set(siti)
      .expect(200);
    expect(twice.body.favoriteIds).toEqual(['blus-truntum-hitam']);

    const sitiAgain = bearer(await loginAs(app, 'siti'));
    expect(
      (await http.get('/favorites').set(sitiAgain).expect(200)).body
        .favoriteIds,
    ).toEqual(['blus-truntum-hitam']);

    await http.put('/favorites/tidak-ada').set(siti).expect(404);
    const removed = await http
      .delete('/favorites/blus-truntum-hitam')
      .set(siti)
      .expect(200);
    expect(removed.body.favoriteIds).toEqual([]);
  });
});
