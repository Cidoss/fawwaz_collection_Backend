import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { type Response } from 'express';
import { Prisma } from '../generated/prisma/client.js';

/**
 * Menerjemahkan error Prisma yang lolos dari service menjadi respons HTTP yang jelas,
 * tanpa membocorkan detail database ke client.
 */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    const mapping: Record<
      string,
      { status: number; error: string; message: string }
    > = {
      P2002: {
        status: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'Data yang sama sudah ada.',
      },
      P2025: {
        status: HttpStatus.NOT_FOUND,
        error: 'Not Found',
        message: 'Data tidak ditemukan.',
      },
      P2003: {
        status: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'Data masih dipakai oleh data lain.',
      },
    };
    const known = mapping[error.code];

    if (!known) {
      this.logger.error(`Prisma error ${error.code}: ${error.message}`);
    }
    const status = known?.status ?? HttpStatus.INTERNAL_SERVER_ERROR;
    response.status(status).json({
      message: known?.message ?? 'Terjadi kesalahan pada database.',
      error: known?.error ?? 'Internal Server Error',
      statusCode: status,
    });
  }
}
