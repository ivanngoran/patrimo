import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

/**
 * Extrait le tenantId du JWT depuis req.user.tenantId.
 * ⚠️ TOUJOURS utiliser ce decorator — JAMAIS req.body.tenantId ou req.query.tenantId.
 * Exemple : @CurrentTenant() tenantId: string
 */
export const CurrentTenant = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): string => {
        const request = ctx.switchToHttp().getRequest<Request & { user: JwtPayload }>();
        return request.user.tenantId;
    },
);
