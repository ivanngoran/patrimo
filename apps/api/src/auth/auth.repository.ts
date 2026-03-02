import { Injectable } from '@nestjs/common';
import { PrismaService } from '@patrimo/db';
import type { Prisma, User } from '@patrimo/db';

/**
 * Seul fichier autorisé à utiliser PrismaService pour l'auth.
 */
@Injectable()
export class AuthRepository {
    constructor(private readonly prisma: PrismaService) { }

    async createTenant(data: Prisma.TenantCreateInput) {
        return this.prisma.tenant.create({ data });
    }

    async createUser(data: Prisma.UserCreateInput): Promise<User> {
        return this.prisma.user.create({ data });
    }

    async findUserByEmail(email: string, tenantId: string): Promise<User | null> {
        return this.prisma.user.findFirst({
            where: { email, tenant_id: tenantId, deleted_at: null },
        });
    }

    async findUserByEmailGlobal(email: string): Promise<User | null> {
        return this.prisma.user.findFirst({
            where: { email, deleted_at: null },
        });
    }

    async findUserById(id: string): Promise<User | null> {
        return this.prisma.user.findFirst({
            where: { id, deleted_at: null },
        });
    }

    async updateRefreshToken(userId: string, refreshTokenHash: string | null): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refresh_token: refreshTokenHash },
        });
    }

    async findTenantBySlug(slug: string) {
        return this.prisma.tenant.findUnique({ where: { slug } });
    }
}
