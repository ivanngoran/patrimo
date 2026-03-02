import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * DbModule — Module NestJS global pour l'accès à la base de données.
 *
 * @Global() — PrismaService disponible dans toute l'application
 * sans avoir besoin de réimporter DbModule dans chaque module.
 *
 * Usage dans AppModule :
 *   @Module({ imports: [DbModule, ...] })
 *   export class AppModule {}
 */
@Global()
@Module({
    providers: [PrismaService],
    exports: [PrismaService],
})
export class DbModule { }
