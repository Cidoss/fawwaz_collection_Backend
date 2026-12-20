import bcrypt from 'bcrypt';

/**
 * Jumlah putaran (cost factor) bcrypt. 10 = sekitar 50–100 ms per hash:
 * cukup lambat untuk mempersulit tebak password massal, tapi tetap nyaman untuk login.
 */
const SALT_ROUNDS = 10;

/** Menghasilkan hash bcrypt, contoh "$2b$10$...". Salt acak sudah termasuk di dalam hash. */
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
