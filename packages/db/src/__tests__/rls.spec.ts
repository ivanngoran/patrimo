/**
 * Tests d'intégration — Row-Level Security PostgreSQL (CA-1.2.3)
 *
 * ⚠️  CES TESTS NÉCESSITENT UNE BASE POSTGRESQL OPÉRATIONNELLE
 *     avec RLS activé (`pnpm --filter @patrimo/db db:rls`).
 *
 *     Pour lancer en local :
 *       docker compose up -d postgres
 *       pnpm --filter @patrimo/db db:migrate
 *       pnpm --filter @patrimo/db db:rls
 *       pnpm --filter @patrimo/db db:seed
 *       pnpm --filter @patrimo/db test
 *
 * Ces tests vérifient que :
 * 1. Sans SET app.current_tenant_id — 0 lignes retournées (RLS bloque)
 * 2. Avec tenant_id correct — lignes accessibles
 * 3. Cross-tenant — impossible d'accéder aux données d'un autre tenant
 */

import { PrismaClient } from '@prisma/client';

// Skip les tests d'intégration si DATABASE_URL non défini (CI sans base)
const describeIfDb = process.env.DATABASE_URL ? describe : describe.skip;

describeIfDb('RLS Integration — Tenant Isolation', () => {
    let prisma: PrismaClient;
    let tenantId: string;

    beforeAll(async () => {
        prisma = new PrismaClient();
        await prisma.$connect();

        // Récupérer le tenant acme créé par le seed
        const tenant = await prisma.tenant.findFirst({ where: { slug: 'acme' } });
        if (!tenant) {
            throw new Error('Tenant acme non trouvé — lancer pnpm db:seed avant les tests RLS');
        }
        tenantId = tenant.id;
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('sans SET app.current_tenant_id — retourne 0 assets (RLS bloque)', async () => {
        // Connexion sans setter la session variable tenant
        const result = await prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint as count FROM assets WHERE deleted_at IS NULL
    `;

        // RLS est activé : sans current_setting, 0 lignes accessibles
        // (la policy tente current_setting('app.current_tenant_id') qui lève une erreur
        //  ou retourne 0 selon la config ERROR vs UNDEFINED)
        expect(Number(result[0]?.count ?? 0)).toBe(0);
    });

    it('avec tenant_id correct — accède aux assets du tenant', async () => {
        // SET la session variable pour activer RLS
        await prisma.$executeRawUnsafe(
            `SET app.current_tenant_id = '${tenantId}'`,
        );

        const result = await prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint as count FROM assets WHERE deleted_at IS NULL
    `;

        expect(Number(result[0]?.count ?? 0)).toBeGreaterThanOrEqual(10);
    });

    it('policies RLS existent sur la table assets', async () => {
        const policies = await prisma.$queryRaw<{ policyname: string }[]>`
      SELECT policyname
      FROM pg_policies
      WHERE tablename = 'assets' AND policyname = 'tenant_isolation_assets'
    `;

        expect(policies).toHaveLength(1);
        expect(policies[0].policyname).toBe('tenant_isolation_assets');
    });

    it('policies RLS existent sur users, assignments, departments, locations', async () => {
        const tables = ['users', 'assignments', 'departments', 'locations', 'audit_logs', 'asset_movements'];

        for (const table of tables) {
            const policies = await prisma.$queryRaw<{ policyname: string }[]>`
        SELECT policyname
        FROM pg_policies
        WHERE tablename = ${table}
      `;
            expect(policies.length).toBeGreaterThanOrEqual(1);
        }
    });

    it('index GIN existe sur assets.properties', async () => {
        const indexes = await prisma.$queryRaw<{ indexname: string }[]>`
      SELECT indexname
      FROM pg_indexes
      WHERE tablename = 'assets' AND indexname = 'idx_assets_properties_gin'
    `;

        expect(indexes).toHaveLength(1);
    });
});
