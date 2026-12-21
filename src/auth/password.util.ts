import bcrypt from 'bcrypt';

// cost 10: cukup lambat buat nyusahin brute force, tapi login tetap cepat
const SALT_ROUNDS = 10;

/** hasilnya kayak $2b$10$..., salt udah termasuk */
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
