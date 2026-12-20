import { Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module.js';
import { StoreModule } from './store/store.module.js';

@Module({
  imports: [ProductsModule, StoreModule],
})
export class AppModule {}