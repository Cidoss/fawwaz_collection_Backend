import { type INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';

/** Konfigurasi bersama untuk main.ts dan test e2e agar perilakunya sama. */
export function configureApp(app: INestApplication) {
  // Security header: X-Content-Type-Options, X-Frame-Options, Strict-Transport-Security,
  // Content-Security-Policy, dll. Juga menghapus header X-Powered-By.
  app.use(helmet());

  // Hanya frontend toko yang boleh memanggil API dari browser
  app.enableCors({
    origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Validasi semua body: field yang tidak dikenal ditolak (mencegah mass assignment,
  // misalnya mengirim "role": "OWNER" saat registrasi)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());
}
