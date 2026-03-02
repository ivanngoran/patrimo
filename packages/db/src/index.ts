/**
 * @patrimo/db — Package de base de données Prisma
 *
 * ⚠️  RÈGLE ARCHITECTURALE : Toujours importer depuis `@patrimo/db`.
 *    JAMAIS : import { PrismaClient } from '@prisma/client'
 *    TOUJOURS : import { PrismaService } from '@patrimo/db'
 *
 * ⚠️  PrismaService ne doit être utilisé QUE dans `*.repository.ts`
 */

// Services & Modules NestJS
export { PrismaService } from './prisma.service';
export { DbModule } from './db.module';

// Client Prisma (pour usage avancé dans les repositories)
export { Prisma, PrismaClient } from '@prisma/client';

// Types entités Prisma (réexportés pour éviter import direct de @prisma/client)
export type {
    Tenant,
    User,
    Asset,
    AssetMovement,
    Assignment,
    Department,
    Location,
    AuditLog,
} from '@prisma/client';
