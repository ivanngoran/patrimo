import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { PrismaService } from '@patrimo/db';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

/**
 * Middleware qui exécute SET app.current_tenant_id = $tenantId via Prisma executeRaw
 * sur chaque requête authentifiée. Active ainsi le RLS PostgreSQL.
 *
 * ⚠️ Exception à la règle "PrismaService dans *.repository.ts uniquement" :
 * Les NestMiddleware peuvent injecter PrismaService dans leur constructeur.
 * C'est la seule exception documentée.
 *
 * Appliqué sur toutes les routes dans AppModule via .forRoutes('*').
 */
@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
    constructor(private readonly prisma: PrismaService) { }

    async use(req: Request, _res: Response, next: NextFunction): Promise<void> {
        const user = (req as Request & { user?: JwtPayload }).user;
        if (user?.tenantId) {
            await this.prisma.$executeRaw`SET LOCAL app.current_tenant_id = ${user.tenantId}`;
        }
        next();
    }
}
