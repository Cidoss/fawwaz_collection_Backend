import {
  ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
} from './entities/order.entity.js';

const jakartaDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta',
});

/** Tanggal WIB dalam format YYYYMMDD, dipakai sebagai kunci penomoran harian. */
export function jakartaDayKey(date: Date): string {
  return jakartaDate.format(date).replaceAll('-', '');
}

/** Contoh: formatOrderId('20261220', 7) → "ORD-20261220-0007". */
export function formatOrderId(dayKey: string, sequence: number): string {
  return `ORD-${dayKey}-${String(sequence).padStart(4, '0')}`;
}

/** Pesan error bila perpindahan status tidak diizinkan, atau null bila boleh. */
export function transitionError(
  from: OrderStatus,
  to: OrderStatus,
): string | null {
  const allowed = ORDER_STATUS_TRANSITIONS[from];
  if (allowed.includes(to)) return null;
  return allowed.length === 0
    ? `Pesanan berstatus ${from} tidak dapat diubah lagi.`
    : `Status ${from} hanya dapat diubah menjadi: ${allowed.join(', ')}.`;
}
