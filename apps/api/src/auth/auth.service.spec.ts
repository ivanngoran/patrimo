import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import type { User, Tenant } from '@patrimo/db';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockTenant: Tenant = {
    id: 'tenant-uuid-1',
    name: 'ACME Corp',
    slug: 'acme-corp',
    plan: 'free',
    created_at: new Date(),
    updated_at: new Date(),
};

const mockUser: User = {
    id: 'user-uuid-1',
    tenant_id: 'tenant-uuid-1',
    email: 'admin@acme-corp.com',
    password_hash: '$2b$12$hashedpassword',
    first_name: 'John',
    last_name: 'Doe',
    role: 'admin',
    expo_push_token: null,
    refresh_token: null,
    department_id: null,
    deleted_at: null,
    created_at: new Date(),
    updated_at: new Date(),
};

const mockAuthRepo = {
    findTenantBySlug: jest.fn(),
    createTenant: jest.fn(),
    createUser: jest.fn(),
    findUserByEmailGlobal: jest.fn(),
    findUserByEmail: jest.fn(),
    findUserById: jest.fn(),
    updateRefreshToken: jest.fn(),
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('AuthService', () => {
    let service: AuthService;
    let jwtService: JwtService;

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: AuthRepository, useValue: mockAuthRepo },
                {
                    provide: JwtService,
                    useValue: {
                        sign: jest.fn().mockReturnValue('mocked.jwt.token'),
                        verify: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        jwtService = module.get<JwtService>(JwtService);
    });

    // ─── register ────────────────────────────────────────────────────────────

    describe('register', () => {
        const registerDto = {
            tenantName: 'ACME Corp',
            tenantSlug: 'acme-corp',
            email: 'admin@acme-corp.com',
            password: 'StrongPass123!',
            firstName: 'John',
            lastName: 'Doe',
        };

        it('crée un tenant + user admin + retourne les tokens', async () => {
            mockAuthRepo.findTenantBySlug.mockResolvedValue(null);
            mockAuthRepo.createTenant.mockResolvedValue(mockTenant);
            mockAuthRepo.createUser.mockResolvedValue({
                ...mockUser,
                password_hash: await bcrypt.hash(registerDto.password, 1),
            });
            mockAuthRepo.updateRefreshToken.mockResolvedValue(undefined);

            const result = await service.register(registerDto);

            expect(result).toHaveProperty('accessToken');
            expect(result).toHaveProperty('refreshToken');
            expect(result).toHaveProperty('user');
            expect(result.user).not.toHaveProperty('password_hash');
            expect(result.user).not.toHaveProperty('refresh_token');
            expect(mockAuthRepo.createTenant).toHaveBeenCalledWith({
                name: registerDto.tenantName,
                slug: registerDto.tenantSlug,
            });
        });

        it('lève ConflictException si le slug est déjà pris', async () => {
            mockAuthRepo.findTenantBySlug.mockResolvedValue(mockTenant);

            await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
        });
    });

    // ─── login ───────────────────────────────────────────────────────────────

    describe('login', () => {
        const loginDto = { email: 'admin@acme-corp.com', password: 'StrongPass123!' };

        it('retourne les tokens si email + password corrects', async () => {
            const hashedPassword = await bcrypt.hash(loginDto.password, 1);
            mockAuthRepo.findUserByEmailGlobal.mockResolvedValue({
                ...mockUser,
                password_hash: hashedPassword,
            });
            mockAuthRepo.updateRefreshToken.mockResolvedValue(undefined);

            const result = await service.login(loginDto);

            expect(result).toHaveProperty('accessToken');
            expect(result).toHaveProperty('refreshToken');
            expect(result.user.email).toBe(loginDto.email);
        });

        it('lève UnauthorizedException si email inexistant', async () => {
            mockAuthRepo.findUserByEmailGlobal.mockResolvedValue(null);

            await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
        });

        it('lève UnauthorizedException si mot de passe incorrect', async () => {
            mockAuthRepo.findUserByEmailGlobal.mockResolvedValue({
                ...mockUser,
                password_hash: await bcrypt.hash('autrepassword', 1),
            });

            await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
        });
    });

    // ─── refresh ─────────────────────────────────────────────────────────────

    describe('refresh', () => {
        it('retourne un nouveau accessToken si refresh token valide', async () => {
            const refreshToken = 'valid.refresh.token';
            const hashedToken = await bcrypt.hash(refreshToken, 1);

            (jwtService.verify as jest.Mock).mockReturnValue({
                sub: mockUser.id,
                tenantId: mockUser.tenant_id,
                role: mockUser.role,
            });
            mockAuthRepo.findUserById.mockResolvedValue({
                ...mockUser,
                refresh_token: hashedToken,
            });
            mockAuthRepo.updateRefreshToken.mockResolvedValue(undefined);

            const result = await service.refresh(refreshToken);

            expect(result).toHaveProperty('accessToken');
        });

        it('lève UnauthorizedException si JWT refresh invalide', async () => {
            (jwtService.verify as jest.Mock).mockImplementation(() => {
                throw new Error('jwt malformed');
            });

            await expect(service.refresh('bad.token')).rejects.toThrow(UnauthorizedException);
        });

        it('lève UnauthorizedException si refresh_token null en base (déjà déconnecté)', async () => {
            (jwtService.verify as jest.Mock).mockReturnValue({
                sub: mockUser.id,
                tenantId: mockUser.tenant_id,
                role: mockUser.role,
            });
            mockAuthRepo.findUserById.mockResolvedValue({
                ...mockUser,
                refresh_token: null,
            });

            await expect(service.refresh('some.token')).rejects.toThrow(UnauthorizedException);
        });

        it('lève UnauthorizedException si le hash ne correspond pas', async () => {
            (jwtService.verify as jest.Mock).mockReturnValue({
                sub: mockUser.id,
                tenantId: mockUser.tenant_id,
                role: mockUser.role,
            });
            mockAuthRepo.findUserById.mockResolvedValue({
                ...mockUser,
                refresh_token: await bcrypt.hash('different.token', 1),
            });

            await expect(service.refresh('original.token')).rejects.toThrow(UnauthorizedException);
        });
    });

    // ─── logout ──────────────────────────────────────────────────────────────

    describe('logout', () => {
        it('met refresh_token à NULL en base', async () => {
            mockAuthRepo.updateRefreshToken.mockResolvedValue(undefined);

            await service.logout(mockUser.id);

            expect(mockAuthRepo.updateRefreshToken).toHaveBeenCalledWith(mockUser.id, null);
        });
    });
});
