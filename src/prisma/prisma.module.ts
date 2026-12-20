import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** @Global agar PrismaService bisa di-inject di semua module tanpa import ulang. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
