import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';

/** Konfigurasi bersama untuk main.ts dan test e2e agar perilakunya sama. */
export function configureApp(app: INestApplication) {
  app.enableCors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());
}
