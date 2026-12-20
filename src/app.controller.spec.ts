import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

describe('AppController', () => {
  let appController: AppController;
  const prismaMock = { $queryRaw: vi.fn() };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('GET / melaporkan database terhubung', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([{ '?column?': 1 }]);
    await expect(appController.getStatus()).resolves.toMatchObject({
      service: 'Fawwaz Collection API',
      status: 'ok',
      database: 'connected',
    });
  });

  it('GET / tetap menjawab saat database mati', async () => {
    prismaMock.$queryRaw.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    await expect(appController.getStatus()).resolves.toMatchObject({
      database: 'disconnected',
    });
  });
});
