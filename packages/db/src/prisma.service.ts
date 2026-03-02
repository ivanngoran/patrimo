import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService - NestJS injectable wrapper autour de PrismaClient.
 * Soft-delete: filtrage deleted_at IS NULL gere directement dans chaque repository.
 * REGLE: Ce service ne doit etre importe QUE dans des *.repository.ts.
 * Exception: TenantContextMiddleware (NestMiddleware).
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PrismaService.name);

    constructor() {
        super({
            log: [
                { emit: 'event', level: 'query' },
                { emit: 'stdout', level: 'error' },
                { emit: 'stdout', level: 'warn' },
            ],
        });
    }

    async onModuleInit(): Promise<void> {
        await this.$connect();
        this.logger.log('Prisma connected');
    }

    async onModuleDestroy(): Promise<void> {
        await this.$disconnect();
    }
}
