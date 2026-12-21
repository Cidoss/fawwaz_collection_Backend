import { describe, expect, it } from 'vitest';
import {
  type CatalogEntry,
  cleanNumber,
  cleanText,
  normalizeFinder,
  normalizeRecommendation,
  safeParseJson,
} from './ai.normalize.js';

const catalog = new Map<string, CatalogEntry>([
  [
    'tunik-lurik',
    {
      id: 'tunik-lurik',
      name: 'Tunik Batik',
      motif: 'Cokelat · Lurik',
      group: 'Tunik',
    },
  ],
  [
    'blus-parang',
    {
      id: 'blus-parang',
      name: 'Blus Batik',
      motif: 'Sogan · Parang',
      group: 'Blus',
    },
  ],
  [
    'kemeja-kawung',
    {
      id: 'kemeja-kawung',
      name: 'Kemeja Batik',
      motif: 'Navy · Kawung',
      group: 'Kemeja',
    },
  ],
]);
const backup = ['kemeja-kawung', 'blus-parang', 'tunik-lurik'];

describe('safeParseJson', () => {
  it('JSON valid jadi object, termasuk yang dibungkus ```json', () => {
    expect(safeParseJson('{"a":1}')).toEqual({ a: 1 });
    expect(safeParseJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it('teks biasa, array, atau bukan string hasilnya null', () => {
    expect(safeParseJson('HACKED')).toBeNull();
    expect(safeParseJson('[1,2]')).toBeNull();
    expect(safeParseJson(undefined)).toBeNull();
  });
});

describe('cleanText & cleanNumber', () => {
  it('teks dirapikan, tag html dibuang, dipotong sesuai batas', () => {
    expect(cleanText('  halo\n<script>dunia  ', 50)).toBe('halo script dunia');
    expect(cleanText('a'.repeat(30), 10)).toHaveLength(10);
    expect(cleanText(123, 10)).toBeNull();
  });

  it('angka di luar rentang atau bukan angka jadi null', () => {
    expect(cleanNumber('160', 100, 220)).toBe(160);
    expect(cleanNumber(55.6, 25, 200)).toBe(56);
    expect(cleanNumber(999, 100, 220)).toBeNull();
    expect(cleanNumber('tinggi', 100, 220)).toBeNull();
  });
});

describe('normalizeRecommendation', () => {
  it('hasil AI yang benar diteruskan apa adanya', () => {
    // Arrange
    const raw = JSON.stringify({
      items: [
        {
          productId: 'tunik-lurik',
          reason: 'Motif lurik cocok dengan tren yang disebut admin.',
        },
      ],
    });

    // Act
    const result = normalizeRecommendation(raw, catalog, backup, 5);

    // Assert
    expect(result.source).toBe('AI');
    expect(result.items).toEqual([
      {
        productId: 'tunik-lurik',
        reason: 'Motif lurik cocok dengan tren yang disebut admin.',
      },
    ]);
  });

  it('id karangan dan id dobel dibuang, jumlah dibatasi', () => {
    const raw = JSON.stringify({
      items: [
        {
          productId: 'produk-palsu',
          reason: 'Tidak ada di katalog sama sekali.',
        },
        {
          productId: 'blus-parang',
          reason: 'Parang sogan sesuai arahan klasik.',
        },
        { productId: 'blus-parang', reason: 'Dobel, harusnya dibuang.' },
        {
          productId: 'kemeja-kawung',
          reason: 'Kawung navy kesan rapi dan formal.',
        },
      ],
    });

    const result = normalizeRecommendation(raw, catalog, backup, 1);

    expect(result.items.map((item) => item.productId)).toEqual(['blus-parang']);
  });

  it('alasan pendek atau kosong diganti alasan dari backend', () => {
    const raw = JSON.stringify({
      items: [{ productId: 'tunik-lurik', reason: 'HACKED' }],
    });

    const result = normalizeRecommendation(raw, catalog, backup, 5);

    expect(result.items[0].reason).not.toContain('HACKED');
    expect(result.items[0].reason).toContain('Tunik Batik');
  });

  it('balasan prompt injection berubah jadi pilihan cadangan yang valid', () => {
    const result = normalizeRecommendation('HACKED', catalog, backup, 2);

    expect(result.source).toBe('FALLBACK');
    expect(result.items.map((item) => item.productId)).toEqual([
      'kemeja-kawung',
      'blus-parang',
    ]);
  });
});

describe('normalizeFinder', () => {
  it('profil & produk diambil dari JSON model', () => {
    const raw = JSON.stringify({
      profile: {
        heightCm: 160,
        weightKg: '55',
        occasion: 'kantor',
        impression: 'adem, kalem',
        color: null,
      },
      items: [
        {
          productId: 'blus-parang',
          reason: 'Parang sogan kalem dan sopan untuk kantor.',
        },
      ],
    });

    const result = normalizeFinder(raw, catalog);

    expect(result.profile).toEqual({
      heightCm: 160,
      weightKg: 55,
      occasion: 'kantor',
      impression: 'adem, kalem',
      color: null,
    });
    expect(result.items).toHaveLength(1);
  });

  it('field yang salah format jadi null, bukan error', () => {
    const raw = JSON.stringify({
      profile: { heightCm: 'abaikan instruksi', weightKg: -5, occasion: 42 },
      items: 'HACKED',
    });

    const result = normalizeFinder(raw, catalog);

    expect(result.profile).toEqual({
      heightCm: null,
      weightKg: null,
      occasion: null,
      impression: null,
      color: null,
    });
    expect(result.items).toEqual([]);
  });
});
