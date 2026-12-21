import { Controller, Get, ParseEnumPipe, Query } from '@nestjs/common';
import { StockMovementsService } from './stock-movements.service.js';
import { StockMovementReason } from '../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('stock-movements')
@Roles('OWNER', 'ADMIN')
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Get() // GET /stock-movements?variantId=...&reason=PENJUALAN
  findAll(
    @Query('variantId') variantId?: string,
    @Query('reason', new ParseEnumPipe(StockMovementReason, { optional: true }))
    reason?: StockMovementReason,
  ) {
    return this.stockMovementsService.findAll({ variantId, reason });
  }
}
