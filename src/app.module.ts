import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ProductsModule } from './products/products.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { StockMovementsModule } from './stock-movements/stock-movements.module.js';
import { CartModule } from './cart/cart.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';

@Module({
  imports: [
    // Rate limiting umum: 120 request per menit per IP.
    // Endpoint login/registrasi punya batas lebih ketat (lihat AuthController).
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
      errorMessage:
        'Terlalu banyak percobaan. Silakan tunggu 1 menit lalu coba lagi.',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    StockMovementsModule,
    CartModule,
    FavoritesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Urutan penting: rate limit dicek dulu, baru token JWT
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
