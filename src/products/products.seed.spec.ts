import { INITIAL_PRODUCTS_SEED } from './products.seed.js';
import { PRODUCT_GROUPS } from './entities/product.entity.js';

// Menjaga kontrak data seed agar tetap sama dengan INITIAL_CATALOG di frontend
describe('INITIAL_PRODUCTS_SEED (kontrak dengan frontend)', () => {
  it('berisi 19 varian dengan id unik', () => {
    const ids = INITIAL_PRODUCTS_SEED.map((p) => p.id);
    expect(ids).toHaveLength(19);
    expect(new Set(ids).size).toBe(19);
  });

  it('nama memakai pemisah ":" seperti frontend, bukan "—"', () => {
    for (const product of INITIAL_PRODUCTS_SEED) {
      expect(product.name).not.toContain('—');
      expect(product.name).toContain(': ');
    }
  });

  it('path gambar Sidoasih memakai huruf besar sesuai nama file asli', () => {
    const sidoasih = INITIAL_PRODUCTS_SEED.find(
      (p) => p.id === 'kemeja-sidoasih-taupe',
    );
    expect(sidoasih?.image).toBe(
      '/images/kombinasi/kemeja-sidoasih-Taupe.webp',
    );
    expect(sidoasih?.modelImage).toBe(
      '/images/kombinasi/kemeja-sidoasih-Taupe-model.webp',
    );
  });

  it('setiap varian punya field admin lengkap', () => {
    for (const product of INITIAL_PRODUCTS_SEED) {
      expect(PRODUCT_GROUPS).toContain(product.group);
      expect(product.stock).toBe(10);
      expect(product.costPrice).toBeNull();
      expect(product.unallocated).toBe(10);
      expect(product.skuStock).toEqual({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
    }
  });

  it('tepat 5 produk rekomendasi (batas maksimal etalase)', () => {
    expect(INITIAL_PRODUCTS_SEED.filter((p) => p.isRecommended)).toHaveLength(
      5,
    );
  });
});
