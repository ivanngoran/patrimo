import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { User } from '@patrimo/db';
import { AuthRepository } from './auth.repository';
import type { RegisterDto } from './dto/register.dto';
import type { LoginDto } from './dto/login.dto';
import type { JwtPayload } from './interfaces/jwt-payload.interface';

const BCRYPT_ROUNDS = 12;

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
    user: Omit<User, 'password_hash' | 'refresh_token'>;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly authRepository: AuthRepository,
        private readonly jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto): Promise<AuthResponse> {
        const existingTenant = await this.authRepository.findTenantBySlug(dto.tenantSlug);
        if (existingTenant) {
            throw new ConflictException('Ce slug de tenant est déjà utilisé');
        }

        const tenant = await this.authRepository.createTenant({
            name: dto.tenantName,
            slug: dto.tenantSlug,
        });

        const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

        const user = await this.authRepository.createUser({
            email: dto.email,
            password_hash: passwordHash,
            first_name: dto.firstName,
            last_name: dto.lastName,
            role: 'admin',
            tenant: { connect: { id: tenant.id } },
        });

        const tokens = await this.generateAndStoreTokens(user.id, tenant.id, user.role);

        return {
            ...tokens,
            user: this.sanitizeUser(user),
        };
    }

    async login(dto: LoginDto): Promise<AuthResponse> {
        const user = await this.authRepository.findUserByEmailGlobal(dto.email);
        if (!user) {
            throw new UnauthorizedException('Email ou mot de passe incorrect');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Email ou mot de passe incorrect');
        }

        const tokens = await this.generateAndStoreTokens(user.id, user.tenant_id, user.role);

        return {
            ...tokens,
            user: this.sanitizeUser(user),
        };
    }

    async refresh(refreshToken: string): Promise<{ accessToken: string }> {
        let payload: JwtPayload;
        try {
            payload = this.jwtService.verify<JwtPayload>(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh',
            });
        } catch {
            throw new UnauthorizedException('Refresh token invalide ou expiré');
        }

        const user = await this.authRepository.findUserById(payload.sub);
        if (!user?.refresh_token) {
            throw new UnauthorizedException('Session expirée — veuillez vous reconnecter');
        }

        const isTokenValid = await bcrypt.compare(refreshToken, user.refresh_token);
        if (!isTokenValid) {
            throw new UnauthorizedException('Refresh token invalide');
        }

        const accessToken = this.generateAccessToken(user.id, user.tenant_id, user.role);
        return { accessToken };
    }

    async logout(userId: string): Promise<void> {
        await this.authRepository.updateRefreshToken(userId, null);
    }

    // ─── Helpers privés ──────────────────────────────────────────────────────────

    private async generateAndStoreTokens(
        userId: string,
        tenantId: string,
        role: string,
    ): Promise<AuthTokens> {
        const accessToken = this.generateAccessToken(userId, tenantId, role);
        const refreshToken = this.generateRefreshToken(userId, tenantId, role);

        const refreshTokenHash = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);
        await this.authRepository.updateRefreshToken(userId, refreshTokenHash);

        return { accessToken, refreshToken };
    }

    private generateAccessToken(userId: string, tenantId: string, role: string): string {
        const payload: Omit<JwtPayload, 'iat' | 'exp'> = { sub: userId, tenantId, role };
        // Cast nécessaire : ms@3 utilise StringValue (branded), mais JWT accepte string à runtime.
        return this.jwtService.sign(payload, {
            secret: process.env.JWT_SECRET ?? 'change-me-in-production',
            expiresIn: (process.env.JWT_EXPIRES_IN ?? '15m') as unknown as number,
        });
    }

    private generateRefreshToken(userId: string, tenantId: string, role: string): string {
        const payload: Omit<JwtPayload, 'iat' | 'exp'> = { sub: userId, tenantId, role };
        // Cast nécessaire : ms@3 utilise StringValue (branded), mais JWT accepte string à runtime.
        return this.jwtService.sign(payload, {
            secret: process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh',
            expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as unknown as number,
        });
    }

    private sanitizeUser(user: User): Omit<User, 'password_hash' | 'refresh_token'> {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password_hash, refresh_token, ...safeUser } = user;
        return safeUser;
    }
}
