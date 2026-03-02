import { Injectable } from '@nestjs/common';
import type { User } from '@patrimo/db';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) { }

    async updatePushToken(userId: string, token: string): Promise<Omit<User, 'password_hash' | 'refresh_token'>> {
        const user = await this.usersRepository.updatePushToken(userId, token);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password_hash, refresh_token, ...safeUser } = user;
        return safeUser;
    }
}
