import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Socket } from 'socket.io';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

/**
 * Guard throttler WebSocket — rate-limit par tenantId (20 events/min/tenant).
 * Clé : tenantId extrait du JWT (mis en place par WsAuthGuard).
 *
 * ⚠️ OBLIGATOIRE sur toute gateway — toujours après WsAuthGuard :
 * @UseGuards(WsAuthGuard, WsThrottlerGuard)
 */
@Injectable()
export class WsThrottlerGuard extends ThrottlerGuard {
    protected async getTracker(req: Record<string, unknown>): Promise<string> {
        const client = req as unknown as Socket;
        const user = (client as unknown as { data: { user: JwtPayload } }).data?.user;
        return user?.tenantId ?? 'anonymous';
    }

    getRequestResponse(context: ExecutionContext) {
        const client = context.switchToWs().getClient<Socket>();
        return { req: client, res: client };
    }
}
