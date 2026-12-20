import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

/**
 * Provider Prisma Client. Di-inject ke service lain lewat Dependency Injection,
 * menggantikan array di memori yang dipakai sejak Pekan 9.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        'DATABASE_URL belum di-set. Salin .env.example menjadi .env lalu isi koneksi PostgreSQL.',
      );
    }
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Terhubung ke PostgreSQL.');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
