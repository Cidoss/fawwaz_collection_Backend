import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { StockMovementsModule } from './stock-movements/stock-movements.module.js';

@Module({
  imports: [PrismaModule, ProductsModule, OrdersModule, StockMovementsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
