import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from './interfaces/jwt-payload.interface';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

@Controller('api/v1/auth')
@UsePipes(ZodValidationPipe)
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    /**
     * CA-1.3.1 — Crée un tenant + admin user, retourne { accessToken, refreshToken, user }
     */
    @Post('register')
    @Public()
    @HttpCode(HttpStatus.CREATED)
    register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    /**
     * CA-1.3.2 — Authentifie par email + password, retourne { accessToken, refreshToken, user }
     * Pas de wrapper { data: ... } — objet direct.
     */
    @Post('login')
    @Public()
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    /**
     * CA-1.3.3 — Vérifie le refreshToken et retourne un nouveau { accessToken }
     */
    @Post('refresh')
    @Public()
    @HttpCode(HttpStatus.OK)
    refresh(@Body() dto: RefreshDto) {
        return this.authService.refresh(dto.refreshToken);
    }

    /**
     * CA-1.3.4 — Invalide le refresh token en base — HTTP 204, corps vide
     */
    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    logout(@CurrentUser() user: JwtPayload) {
        return this.authService.logout(user.sub);
    }
}
