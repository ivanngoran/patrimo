import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { DbModule } from '@patrimo/db';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { TenantContextMiddleware } from './common/middleware/tenant-context.middleware';

@Module({
    imports: [
        // DbModule est @Global() — PrismaService disponible dans toute l'app
        // Usage : injecter PrismaService uniquement dans *.repository.ts
        DbModule,

        // CA-1.3.8 — Rate limiting HTTP : 100 req/min/IP via Redis
        ThrottlerModule.forRootAsync({
            useFactory: () => ({
                throttlers: [{ ttl: 60_000, limit: 100 }],
                storage: new ThrottlerStorageRedisService(
                    process.env.REDIS_URL ?? 'redis://localhost:6379',
                ),
            }),
        }),

        AuthModule,
        UsersModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        // CA-1.3.6 — JwtAuthGuard global (opt-out via @Public())
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
    ],
})
export class AppModule implements NestModule {
    // CA-1.3.5 — TenantContextMiddleware sur toutes les routes authentifiées
    configure(consumer: MiddlewareConsumer): void {
        consumer.apply(TenantContextMiddleware).forRoutes('*');
    }
}

