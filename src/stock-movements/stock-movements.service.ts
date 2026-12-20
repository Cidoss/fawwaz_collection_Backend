import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  type Prisma,
  type ProductSize,
  type StockMovementReason,
} from '../generated/prisma/client.js';

export interface MovementInput {
  variantId: string;
  size: ProductSize;
  beforeQty: number;
  afterQty: number;
  reason: StockMovementReason;
  reference?: string | null;
  actorName?: string;
}

/** Riwayat perubahan stok per ukuran (bentuk sama dengan stockMovements di frontend). */
@Injectable()
export class StockMovementsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Dipanggil di dalam transaksi yang sama dengan perubahan stok,
   * sehingga riwayat dan stok selalu konsisten (keduanya tersimpan atau keduanya batal).
   */
  record(tx: Prisma.TransactionClient, input: MovementInput) {
    return tx.stockMovement.create({
      data: {
        variantId: input.variantId,
        size: input.size,
        delta: input.afterQty - input.beforeQty,
        beforeQty: input.beforeQty,
        afterQty: input.afterQty,
        reason: input.reason,
        reference: input.reference ?? null,
        actorName: input.actorName ?? 'Sistem',
      },
    });
  }

  /** Terbaru di atas. */
  findAll(filter: { variantId?: string; reason?: StockMovementReason } = {}) {
    return this.prisma.stockMovement.findMany({
      where: { variantId: filter.variantId, reason: filter.reason },
      orderBy: [{ timestamp: 'desc' }, { id: 'desc' }],
      take: 500,
    });
  }
}
