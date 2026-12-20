import { PrismaService } from './prisma/prisma.service.js';
export interface ApiStatus {
    service: string;
    status: 'ok';
    database: 'connected' | 'disconnected';
    timestamp: string;
}
export declare class AppService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getStatus(): Promise<ApiStatus>;
}
