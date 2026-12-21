import {
  PRODUCT_SIZES,
  type ProductSize,
} from '../products/entities/product.entity.js';

export interface SizeRange {
  size: ProductSize;
  heightCm: [number, number];
  weightKg: [number, number];
}

// tabel ukuran umum batik wanita (perkiraan), dipakai juga di halaman frontend
export const SIZE_CHART: SizeRange[] = [
  { size: 'S', heightCm: [145, 155], weightKg: [38, 48] },
  { size: 'M', heightCm: [150, 160], weightKg: [45, 55] },
  { size: 'L', heightCm: [155, 165], weightKg: [53, 63] },
  { size: 'XL', heightCm: [158, 170], weightKg: [60, 72] },
  { size: 'XXL', heightCm: [160, 175], weightKg: [70, 85] },
];

export interface SizeSuggestion {
  size: ProductSize;
  note: string;
}

const sizeUp = (size: ProductSize): ProductSize =>
  PRODUCT_SIZES[
    Math.min(PRODUCT_SIZES.indexOf(size) + 1, PRODUCT_SIZES.length - 1)
  ];

/**
 * ukuran dihitung pasti dari tabel, bukan ditebak AI.
 * berat jadi patokan utama, tinggi cuma bisa naikin satu ukuran
 */
export function suggestSize(
  heightCm: number | null,
  weightKg: number | null,
): SizeSuggestion | null {
  if (weightKg !== null) {
    const byWeight = SIZE_CHART.find((row) => weightKg <= row.weightKg[1]);
    if (!byWeight) {
      return {
        size: 'XXL',
        note: `Berat ${weightKg} kg di atas tabel ukuran kami, sebaiknya konsultasi dulu via WhatsApp.`,
      };
    }

    let size = byWeight.size;
    const row = SIZE_CHART.find((item) => item.size === size)!;
    if (heightCm !== null && heightCm > row.heightCm[1]) size = sizeUp(size);

    const heightText = heightCm !== null ? `tinggi ${heightCm} cm dan ` : '';
    return {
      size,
      note: `Perkiraan dari ${heightText}berat ${weightKg} kg menurut tabel ukuran toko.`,
    };
  }

  if (heightCm !== null) {
    const byHeight =
      SIZE_CHART.find((row) => heightCm <= row.heightCm[1]) ??
      SIZE_CHART.at(-1)!;
    return {
      size: byHeight.size,
      note: `Perkiraan dari tinggi ${heightCm} cm saja. Tambahkan berat badan biar lebih tepat.`,
    };
  }

  return null;
}
