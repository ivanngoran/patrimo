import { Injectable } from '@nestjs/common';
import { PrismaService } from '@patrimo/db';
import type { User } from '@patrimo/db';

/**
 * Seul fichier autorisé à utiliser PrismaService pour le module users.
 */
@Injectable()
export class UsersRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findById(id: string): Promise<User | null> {
        return this.prisma.user.findFirst({
            where: { id, deleted_at: null },
        });
    }

    async updatePushToken(userId: string, token: string): Promise<User> {
        return this.prisma.user.update({
            where: { id: userId },
            data: { expo_push_token: token },
        });
    }
}
