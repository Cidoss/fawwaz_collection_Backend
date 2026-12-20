import { Module } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { ProductsController } from './products.controller.js';
import { StockMovementsModule } from '../stock-movements/stock-movements.module.js';

@Module({
  // PrismaService tersedia global lewat PrismaModule
  imports: [StockMovementsModule],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
