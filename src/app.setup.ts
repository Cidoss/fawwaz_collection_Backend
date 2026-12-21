import { type INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';

export function configureApp(app: INestApplication) {
  // tambah security header (CSP, X-Frame-Options, dll)
  app.use(helmet());

  // cuma frontend toko yang boleh akses API
  app.enableCors({
    origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // field yang gak ada di DTO ditolak, misal kirim role: OWNER waktu daftar
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());
}
