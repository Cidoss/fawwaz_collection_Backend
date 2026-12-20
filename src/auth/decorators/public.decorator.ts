import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Menandai rute yang boleh diakses tanpa login.
 * Jika token tetap dikirim, user tetap dikenali (misalnya staf melihat produk DRAFT).
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
