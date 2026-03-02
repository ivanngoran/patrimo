import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Socket } from 'socket.io';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

/**
 * Guard WebSocket — vérifie le JWT transmis dans le handshake.
 * Token attendu dans : socket.handshake.auth.token  OU  Authorization header.
 *
 * ⚠️ OBLIGATOIRE sur toute gateway — toujours associé avec WsThrottlerGuard :
 * @UseGuards(WsAuthGuard, WsThrottlerGuard)
 */
@Injectable()
export class WsAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) { }

    canActivate(context: ExecutionContext): boolean {
        const client = context.switchToWs().getClient<Socket>();
        const token =
            client.handshake?.auth?.token ??
            client.handshake?.headers?.authorization?.split(' ')[1];

        if (!token) return false;

        try {
            const payload = this.jwtService.verify<JwtPayload>(token);
            (client as unknown as { data: { user: JwtPayload } }).data.user = payload;
            return true;
        } catch {
            return false;
        }
    }
}
