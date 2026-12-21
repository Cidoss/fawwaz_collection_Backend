import { type ProductSize } from '../../products/entities/product.entity.js';

// alur: BARU > DIPROSES > DIKIRIM > SELESAI, BARU/DIPROSES bisa DIBATALKAN (stok balik)
export const ORDER_STATUSES = [
  'BARU',
  'DIPROSES',
  'DIKIRIM',
  'SELESAI',
  'DIBATALKAN',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  BARU: ['DIPROSES', 'DIBATALKAN'],
  DIPROSES: ['DIKIRIM', 'DIBATALKAN'],
  DIKIRIM: ['SELESAI'],
  SELESAI: [],
  DIBATALKAN: [],
};

export const SHIPPING_SERVICES = [
  { id: 'jne-reg', label: 'JNE REG (Reguler)', fee: 18000 },
  { id: 'jne-yes', label: 'JNE YES (Yakin Esok Sampai)', fee: 32000 },
] as const;
export type ShippingServiceId = (typeof SHIPPING_SERVICES)[number]['id'];
export const SHIPPING_SERVICE_IDS = SHIPPING_SERVICES.map((s) => s.id);

export const PAYMENT_METHODS = ['QRIS'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export class OrderItem {
  variantId: string;
  /** nama & harga disalin biar riwayat gak berubah kalau produk diedit */
  productName: string;
  size: ProductSize;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export class OrderStatusChange {
  status: OrderStatus;
  at: Date;
  reason: string;
}

export class Order {
  id: string;
  customerId: string | null;
  recipientName: string;
  phone: string | null;
  address: string;
  shippingServiceId: string;
  shippingLabel: string;
  shippingFee: number;
  paymentMethod: string;
  note: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  grandTotal: number;
  status: OrderStatus;
  statusHistory: OrderStatusChange[];
  createdAt: Date;
  updatedAt: Date;
}
