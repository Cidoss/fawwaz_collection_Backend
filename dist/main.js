import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
async function bootstrap() {
    if (existsSync('.env')) {
        process.loadEnvFile('.env');
    }
    const app = await NestFactory.create(AppModule);
    configureApp(app);
    await app.listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1');
}
void bootstrap();
//# sourceMappingURL=main.js.map