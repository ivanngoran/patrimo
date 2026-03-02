import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService — NestJS injectable wrapper autour de PrismaClient.
 *
 * Responsabilités :
 * - Cycle de vie NestJS (connect / disconnect)
 * - Middleware global soft-delete (CA-1.2.5)
 *   Filtre automatiquement `deleted_at IS NULL` sur Asset, User, Assignment
 *   pour toute opération de lecture (findMany, findFirst, findUnique, …).
 *
 * ⚠️  RÈGLE ARCHITECTURALE (BLOQUANT CI) :
 *   Ce service ne doit être importé QUE dans des `*.repository.ts`.
 *   Jamais dans `*.service.ts`, `*.controller.ts`, `*.gateway.ts`.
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
        this._applySoftDeleteMiddleware();
    }

    async onModuleDestroy(): Promise<void> {
        await this.$disconnect();
    }

    /**
     * Middleware global : filtre deleted_at IS NULL pour toutes les lectures.
     * S'applique sur : findMany, findFirst, findUnique, findUniqueOrThrow, findFirstOrThrow.
     *
     * Pour un soft-delete physique, utiliser :
     *   prisma.asset.update({ where: { id }, data: { deleted_at: new Date() } })
     * JAMAIS : prisma.asset.delete(...)
     */
    private _applySoftDeleteMiddleware(): void {
        this.$use(async (params, next) => {
            const softDeleteModels = ['Asset', 'User', 'Assignment'];
            const readActions = [
                'findMany',
                'findFirst',
                'findUnique',
                'findUniqueOrThrow',
                'findFirstOrThrow',
            ];

            if (
                softDeleteModels.includes(params.model ?? '') &&
                readActions.includes(params.action)
            ) {
                params.args = params.args ?? {};
                params.args.where = {
                    ...params.args.where,
                    deleted_at: null,
                };
            }

            return next(params);
        });
    }
}
