import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

async function bootstrap() {
  // Muat file .env (fitur bawaan Node.js, tanpa library tambahan).
  // Nilai yang kosong di .env otomatis memakai default.
  if (existsSync('.env')) {
    process.loadEnvFile('.env');
  }

  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(
    Number(process.env.PORT || 3001),
    process.env.HOST || '127.0.0.1',
  );
}
void bootstrap();
