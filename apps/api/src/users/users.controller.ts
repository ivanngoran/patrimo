import { Body, Controller, HttpCode, HttpStatus, Patch, UsePipes } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { UsersService } from './users.service';
import { PushTokenDto } from '../auth/dto/push-token.dto';

@Controller('api/v1/users')
@UsePipes(ZodValidationPipe)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    /**
     * CA-1.3.9c — Enregistre ou met à jour expo_push_token de l'utilisateur connecté.
     * Requiert un JWT valide (pas de @Public()).
     */
    @Patch('me/push-token')
    @HttpCode(HttpStatus.OK)
    updatePushToken(
        @CurrentUser() user: JwtPayload,
        @Body() dto: PushTokenDto,
    ) {
        return this.usersService.updatePushToken(user.sub, dto.token);
    }
}
