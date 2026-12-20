import {
  formatOrderId,
  jakartaDayKey,
  transitionError,
} from './order.utils.js';

describe('order.utils', () => {
  describe('jakartaDayKey', () => {
    it('memakai tanggal WIB, bukan UTC', () => {
      // 20 Des 2026 18:30 UTC = 21 Des 2026 01:30 WIB
      expect(jakartaDayKey(new Date('2026-12-20T18:30:00Z'))).toBe('20261221');
    });

    it('format YYYYMMDD', () => {
      expect(jakartaDayKey(new Date('2026-03-05T05:00:00Z'))).toBe('20260305');
    });
  });

  describe('formatOrderId', () => {
    it('menambahkan nol di depan hingga 4 digit', () => {
      expect(formatOrderId('20261220', 7)).toBe('ORD-20261220-0007');
    });

    it('tetap benar untuk nomor di atas 9999', () => {
      expect(formatOrderId('20261220', 12345)).toBe('ORD-20261220-12345');
    });
  });

  describe('transitionError', () => {
    it('mengizinkan alur normal', () => {
      expect(transitionError('BARU', 'DIPROSES')).toBeNull();
      expect(transitionError('DIPROSES', 'DIKIRIM')).toBeNull();
      expect(transitionError('DIKIRIM', 'SELESAI')).toBeNull();
      expect(transitionError('BARU', 'DIBATALKAN')).toBeNull();
    });

    it('menolak lompatan status', () => {
      expect(transitionError('BARU', 'SELESAI')).toBe(
        'Status BARU hanya dapat diubah menjadi: DIPROSES, DIBATALKAN.',
      );
    });

    it('menolak perubahan dari status akhir', () => {
      expect(transitionError('SELESAI', 'DIBATALKAN')).toMatch(
        /tidak dapat diubah lagi/,
      );
      expect(transitionError('DIBATALKAN', 'BARU')).toMatch(
        /tidak dapat diubah lagi/,
      );
    });

    it('pesanan yang sudah dikirim tidak bisa dibatalkan', () => {
      expect(transitionError('DIKIRIM', 'DIBATALKAN')).not.toBeNull();
    });
  });
});
