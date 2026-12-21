import { describe, expect, it } from 'vitest';
import { suggestSize } from './size-chart.js';

describe('suggestSize', () => {
  it('berat jadi patokan utama', () => {
    // Arrange & Act
    const result = suggestSize(158, 52);

    // Assert
    expect(result?.size).toBe('M');
  });

  it('tinggi di atas rentang ukuran itu naik satu ukuran', () => {
    expect(suggestSize(168, 52)?.size).toBe('L');
  });

  it('cuma tinggi tetap dapat perkiraan, dengan catatan', () => {
    const result = suggestSize(152, null);

    expect(result?.size).toBe('S');
    expect(result?.note).toContain('Tambahkan berat');
  });

  it('di luar tabel dapat XXL dengan saran konsultasi', () => {
    const result = suggestSize(170, 95);

    expect(result?.size).toBe('XXL');
    expect(result?.note).toContain('konsultasi');
  });

  it('tanpa tinggi & berat gak ada saran ukuran', () => {
    expect(suggestSize(null, null)).toBeNull();
  });
});
