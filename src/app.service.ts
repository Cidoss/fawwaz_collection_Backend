import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';

export interface ApiStatus {
  service: string;
  status: 'ok';
  database: 'connected' | 'disconnected';
  timestamp: string;
}

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  /** Cek cepat bahwa server dan database berjalan. */
  async getStatus(): Promise<ApiStatus> {
    let database: ApiStatus['database'] = 'connected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'disconnected';
    }
    return {
      service: 'Fawwaz Collection API',
      status: 'ok',
      database,
      timestamp: new Date().toISOString(),
    };
  }
}
