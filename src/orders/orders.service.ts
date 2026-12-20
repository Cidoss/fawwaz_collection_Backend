import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from '../products/products.service.js';
import { type Prisma } from '../generated/prisma/client.js';
import { isStaff, type AuthUser } from '../auth/auth.types.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import {
  ORDER_STATUSES,
  SHIPPING_SERVICES,
  type Order,
  type OrderStatus,
} from './entities/order.entity.js';
import {
  formatOrderId,
  jakartaDayKey,
  transitionError,
} from './order.utils.js';

/** Field yang dikirim ke client (tanpa id internal tabel item/riwayat). */
const orderSelect = {
  id: true,
  customerId: true,
  recipientName: true,
  phone: true,
  address: true,
  shippingServiceId: true,
  shippingLabel: true,
  shippingFee: true,
  paymentMethod: true,
  note: true,
  subtotal: true,
  discount: true,
  grandTotal: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      variantId: true,
      productName: true,
      size: true,
      quantity: true,
      unitPrice: true,
      lineTotal: true,
    },
    orderBy: { id: 'asc' },
  },
  statusHistory: {
    select: { status: true, at: true, reason: true },
    orderBy: { id: 'asc' },
  },
} satisfies Prisma.OrderSelect;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly productsService: ProductsService,
  ) {}

  /**
   * Membuat pesanan dalam SATU transaksi database:
   * ambil nomor pesanan → cek & kurangi stok → simpan pesanan + item + riwayat status.
   * Jika satu langkah gagal (misalnya stok kurang), semuanya dibatalkan.
   */
  async create(dto: CreateOrderDto, customer: AuthUser): Promise<Order> {
    const shipping = SHIPPING_SERVICES.find(
      (s) => s.id === dto.shippingServiceId,
    );
    if (!shipping) {
      throw new BadRequestException('Layanan pengiriman tidak valid.');
    }

    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const dayKey = jakartaDayKey(now);

      // Nomor pesanan: upsert + increment berjalan atomik di PostgreSQL.
      // Jika stok ternyata kurang, transaksi batal dan kenaikan nomor ikut dibatalkan,
      // jadi tidak ada nomor pesanan yang terlewat.
      const counter = await tx.orderCounter.upsert({
        where: { date: dayKey },
        create: { date: dayKey, value: 1 },
        update: { value: { increment: 1 } },
      });
      const orderId = formatOrderId(dayKey, counter.value);

      const reserved = await this.productsService.reserveStock(tx, dto.items, {
        reason: 'PENJUALAN',
        reference: orderId,
        actorName: customer.name,
      });

      // Harga selalu diambil dari database, bukan dari client.
      // Baris dengan varian + ukuran yang sama digabung.
      const lines: Prisma.OrderItemCreateWithoutOrderInput[] = [];
      for (const line of dto.items) {
        const product = reserved.find((p) => p.id === line.variantId);
        if (!product) continue;
        const existing = lines.find(
          (l) => l.variantId === line.variantId && l.size === line.size,
        );
        if (existing) {
          existing.quantity += line.quantity;
          existing.lineTotal = existing.quantity * existing.unitPrice;
        } else {
          lines.push({
            variantId: product.id,
            productName: product.name,
            size: line.size,
            quantity: line.quantity,
            unitPrice: product.price,
            lineTotal: product.price * line.quantity,
          });
        }
      }

      const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
      const discount = 0;

      // Barang yang sudah dipesan dikeluarkan dari keranjang pelanggan
      await tx.cartItem.deleteMany({
        where: {
          userId: customer.sub,
          OR: lines.map((line) => ({
            productId: line.variantId,
            size: line.size,
          })),
        },
      });

      return tx.order.create({
        data: {
          id: orderId,
          customerId: customer.sub,
          recipientName: dto.recipientName,
          phone: dto.phone ?? null,
          address: dto.address,
          shippingServiceId: shipping.id,
          shippingLabel: shipping.label,
          shippingFee: shipping.fee,
          paymentMethod: dto.paymentMethod ?? 'QRIS',
          note: dto.note ?? '',
          subtotal,
          discount,
          grandTotal: subtotal - discount + shipping.fee,
          status: 'BARU',
          items: { create: lines },
          statusHistory: {
            create: { status: 'BARU', reason: 'Pesanan dibuat' },
          },
        },
        select: orderSelect,
      });
    });
  }

  /** Staf melihat semua pesanan; pelanggan hanya pesanannya sendiri. */
  findAllFor(viewer: AuthUser, status?: OrderStatus): Promise<Order[]> {
    return this.findAll(status, isStaff(viewer.role) ? undefined : viewer.sub);
  }

  findAll(status?: OrderStatus, customerId?: string): Promise<Order[]> {
    return this.prisma.order.findMany({
      where: { status, customerId },
      select: orderSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, viewer?: AuthUser): Promise<Order> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      select: orderSelect,
    });
    // Pesanan milik orang lain dianggap tidak ada (tidak membocorkan keberadaannya)
    const forbidden =
      viewer && !isStaff(viewer.role) && order?.customerId !== viewer.sub;
    if (!order || forbidden) {
      throw new NotFoundException(`Pesanan ${id} tidak ditemukan.`);
    }
    return order;
  }

  /**
   * Staf memindahkan status sesuai alur.
   * Pelanggan hanya boleh membatalkan pesanannya sendiri selama masih BARU.
   */
  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    actor: AuthUser,
  ): Promise<Order> {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id },
        select: { status: true, items: true, customerId: true },
      });
      const isOwnOrder = current?.customerId === actor.sub;
      if (!current || (!isStaff(actor.role) && !isOwnOrder)) {
        throw new NotFoundException(`Pesanan ${id} tidak ditemukan.`);
      }
      if (
        !isStaff(actor.role) &&
        (dto.status !== 'DIBATALKAN' || current.status !== 'BARU')
      ) {
        throw new ForbiddenException(
          'Pelanggan hanya dapat membatalkan pesanan yang masih berstatus BARU.',
        );
      }

      const error = transitionError(current.status, dto.status);
      if (error) {
        throw new ConflictException(error);
      }

      // Update bersyarat: gagal bila status sudah diubah orang lain di saat yang sama,
      // sehingga stok tidak dikembalikan dua kali.
      const { count } = await tx.order.updateMany({
        where: { id, status: current.status },
        data: { status: dto.status },
      });
      if (count === 0) {
        throw new ConflictException(
          'Status pesanan baru saja diubah oleh pengguna lain. Muat ulang lalu coba lagi.',
        );
      }

      if (dto.status === 'DIBATALKAN') {
        await this.productsService.releaseStock(tx, current.items, {
          reason: 'PEMBATALAN',
          reference: id,
          actorName: actor.name,
        });
      }

      return tx.order.update({
        where: { id },
        data: {
          statusHistory: {
            create: { status: dto.status, reason: dto.reason ?? '' },
          },
        },
        select: orderSelect,
      });
    });
  }

  /**
   * Statistik untuk kartu dashboard admin (adminDashboardPage.jsx):
   * omzet & unit terjual dari pesanan SELESAI, jumlah pesanan per status.
   */
  async getStats() {
    const [byStatus, completed, unitsSold] = await Promise.all([
      this.prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.order.aggregate({
        where: { status: 'SELESAI' },
        _sum: { subtotal: true, discount: true, grandTotal: true },
        _count: { _all: true },
      }),
      this.prisma.orderItem.aggregate({
        where: { order: { status: 'SELESAI' } },
        _sum: { quantity: true },
      }),
    ]);

    const statusCount = Object.fromEntries(
      ORDER_STATUSES.map((s) => [s, 0]),
    ) as Record<OrderStatus, number>;
    for (const row of byStatus) {
      statusCount[row.status] = row._count._all;
    }

    const subtotal = completed._sum.subtotal ?? 0;
    const discount = completed._sum.discount ?? 0;
    return {
      totalOrders: Object.values(statusCount).reduce((a, b) => a + b, 0),
      byStatus: statusCount,
      newOrders: statusCount.BARU,
      completedOrders: completed._count._all,
      /** Omzet produk = subtotal - diskon (tanpa ongkir), sama dengan rumus di frontend. */
      productRevenue: subtotal - discount,
      grossRevenue: completed._sum.grandTotal ?? 0,
      unitsSold: unitsSold._sum.quantity ?? 0,
    };
  }
}
