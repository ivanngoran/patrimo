# Story 1.2 : Schéma Prisma & Multi-Tenancy (RLS)

Status: done

## Story

**En tant que** développeur,
**Je veux** définir le schéma Prisma complet avec Row-Level Security PostgreSQL,
**Afin que** chaque tenant soit isolé par défaut et qu'il soit impossible d'accéder aux données d'un autre tenant sans violation de RLS.

---

## Contexte

Cette story est la **deuxième pierre angulaire** de l'Epic 1. Elle pose le schéma de données qui sera utilisé par l'intégralité du produit (web, api, mobile). Toutes les stories suivantes (1.3 et au-delà) en dépendent directement.

Le package `packages/db` existe déjà en stub vide (`src/index.ts` exporte `{}`). Cette story le remplace par une implémentation complète : schéma Prisma, migrations, seeds, `PrismaService` NestJS, middleware soft-delete, et scripts RLS PostgreSQL.

**Dépendance** : Story 1.1 — `done` ✅

---

## Acceptance Criteria

- [x] **CA-1.2.1** : Tables créées via `prisma migrate dev` : `tenants`, `users`, `assets`, `asset_movements`, `assignments`, `departments`, `locations`, `audit_logs`
- [x] **CA-1.2.1b** : Colonne `expo_push_token TEXT NULL` présente sur la table `users` (nullable — absent si l'utilisateur n'a jamais ouvert l'app mobile)
- [x] **CA-1.2.2** : Chaque table métier (`users`, `assets`, `asset_movements`, `assignments`, `departments`, `locations`, `audit_logs`) possède `tenant_id UUID NOT NULL REFERENCES tenants(id)` avec contrainte FK
- [x] **CA-1.2.3** : RLS activé sur toutes les tables métier avec policy `USING (tenant_id = current_setting('app.current_tenant_id')::UUID)` — vérifiable via `\d+ assets` (psql) ou `pg_policies`
- [x] **CA-1.2.4** : Soft-delete : colonne `deleted_at TIMESTAMPTZ NULL` présente sur `assets`, `users`, `assignments`
- [x] **CA-1.2.5** : Prisma middleware global (`$use()`) filtre `deleted_at IS NULL` automatiquement sur toute opération `findMany`, `findFirst`, `findUnique`
- [x] **CA-1.2.6** : Index GIN créé sur `assets.properties` (JSONB) — index B-tree sur `tenant_id` (toutes tables), `assets.status`, `assets.qr_code`
- [x] **CA-1.2.7** : `prisma migrate dev --name init` s'exécute sans erreur ; `pnpm db:seed` crée un tenant de test (`acme`) avec 1 admin + 10 assets de catégories variées
- [x] **CA-1.2.8** : `PrismaService` exporté **uniquement** depuis `packages/db/src/index.ts` — aucun import direct de `@prisma/client` ou de `PrismaClient` hors de ce fichier
- [x] **CA-1.2.9** : Colonne `properties JSONB NOT NULL DEFAULT '{}'` sur `assets` — supporte les attributs flexibles (IT, mobilier, véhicule, consommable, licence) sans migration de schéma
- [x] **CA-1.2.10** : `packages/db/package.json` expose `@prisma/client` en `dependency` et Prisma CLI en `devDependency` ; le `postinstall` génère le client (`prisma generate`)

---

## Tasks / Subtasks

- [ ] **Task 1 — Installer Prisma dans packages/db** (CA: 1.2.10)
  - [ ] Ajouter `@prisma/client` en dependency
  - [ ] Ajouter `prisma` en devDependency
  - [ ] Ajouter script `postinstall: "prisma generate"` dans `package.json`
  - [ ] Créer `packages/db/prisma/schema.prisma` avec `datasource db { provider = "postgresql" }` et `generator client { provider = "prisma-client-js" }`
  - [ ] Vérifier que `DATABASE_URL` est documenté dans `.env.example` : `postgresql://postgres:postgres@localhost:5432/patrimo_dev`

- [ ] **Task 2 — Définir le schéma Prisma complet** (CA: 1.2.1, 1.2.1b, 1.2.2, 1.2.4, 1.2.9)

  Modèles à créer dans `schema.prisma` :

  ```prisma
  // ─── Tenant (racine multi-tenancy) ───────────────────────────────────────────
  model Tenant {
    id         String    @id @default(uuid()) @db.Uuid
    name       String
    slug       String    @unique
    plan       String    @default("free")
    created_at DateTime  @default(now())
    updated_at DateTime  @updatedAt

    users        User[]
    assets       Asset[]
    departments  Department[]
    locations    Location[]
    audit_logs   AuditLog[]

    @@map("tenants")
  }

  // ─── User ─────────────────────────────────────────────────────────────────────
  model User {
    id               String    @id @default(uuid()) @db.Uuid
    tenant_id        String    @db.Uuid
    email            String
    password_hash    String
    first_name       String
    last_name        String
    role             String    @default("viewer")   // admin | manager | viewer
    expo_push_token  String?                         // nullable — absent si pas d'app mobile
    deleted_at       DateTime? @db.Timestamptz
    created_at       DateTime  @default(now())
    updated_at       DateTime  @updatedAt

    tenant       Tenant       @relation(fields: [tenant_id], references: [id])
    assignments  Assignment[]
    audit_logs   AuditLog[]

    @@unique([tenant_id, email])
    @@map("users")
  }

  // ─── Asset ────────────────────────────────────────────────────────────────────
  model Asset {
    id            String    @id @default(uuid()) @db.Uuid
    tenant_id     String    @db.Uuid
    name          String
    category      String    // IT | FURNITURE | VEHICLE | CONSUMABLE | LICENSE | OTHER
    status        String    @default("available") // available | assigned | maintenance | retired
    qr_code       String    @unique
    properties    Json      @default("{}") @db.JsonB  // attributs flexibles JSONB
    purchase_date DateTime? @db.Date
    purchase_price Decimal? @db.Decimal(12, 2)
    department_id  String?  @db.Uuid
    location_id    String?  @db.Uuid
    deleted_at    DateTime? @db.Timestamptz
    created_at    DateTime  @default(now())
    updated_at    DateTime  @updatedAt

    tenant      Tenant        @relation(fields: [tenant_id], references: [id])
    department  Department?   @relation(fields: [department_id], references: [id])
    location    Location?     @relation(fields: [location_id], references: [id])
    movements   AssetMovement[]
    assignments Assignment[]
    audit_logs  AuditLog[]

    @@map("assets")
  }

  // ─── Department ───────────────────────────────────────────────────────────────
  model Department {
    id         String   @id @default(uuid()) @db.Uuid
    tenant_id  String   @db.Uuid
    name       String
    created_at DateTime @default(now())
    updated_at DateTime @updatedAt

    tenant Tenant  @relation(fields: [tenant_id], references: [id])
    assets Asset[]
    users  User[]  // relation optionnelle — un user peut appartenir à un département

    @@unique([tenant_id, name])
    @@map("departments")
  }

  // ─── Location ─────────────────────────────────────────────────────────────────
  model Location {
    id         String   @id @default(uuid()) @db.Uuid
    tenant_id  String   @db.Uuid
    name       String
    address    String?
    created_at DateTime @default(now())
    updated_at DateTime @updatedAt

    tenant Tenant  @relation(fields: [tenant_id], references: [id])
    assets Asset[]

    @@unique([tenant_id, name])
    @@map("locations")
  }

  // ─── Assignment (attribution asset → user) ────────────────────────────────────
  model Assignment {
    id          String    @id @default(uuid()) @db.Uuid
    tenant_id   String    @db.Uuid
    asset_id    String    @db.Uuid
    user_id     String    @db.Uuid
    assigned_at DateTime  @default(now())
    returned_at DateTime? @db.Timestamptz
    notes       String?
    deleted_at  DateTime? @db.Timestamptz
    created_at  DateTime  @default(now())
    updated_at  DateTime  @updatedAt

    asset  Asset  @relation(fields: [asset_id], references: [id])
    user   User   @relation(fields: [user_id], references: [id])

    @@map("assignments")
  }

  // ─── AssetMovement (append-only — historique immuable) ───────────────────────
  model AssetMovement {
    id           String   @id @default(uuid()) @db.Uuid
    tenant_id    String   @db.Uuid
    asset_id     String   @db.Uuid
    from_user_id String?  @db.Uuid
    to_user_id   String?  @db.Uuid
    movement_type String  // ASSIGNED | RETURNED | TRANSFERRED | MAINTENANCE | RETIRED
    notes        String?
    moved_at     DateTime @default(now())

    asset Asset @relation(fields: [asset_id], references: [id])

    @@map("asset_movements")
  }

  // ─── AuditLog (append-only — RGPD, immuable) ──────────────────────────────────
  model AuditLog {
    id          String   @id @default(uuid()) @db.Uuid
    tenant_id   String   @db.Uuid
    user_id     String?  @db.Uuid
    entity_type String   // Asset | Assignment | User | ...
    entity_id   String   @db.Uuid
    action      String   // CREATE | UPDATE | DELETE | ASSIGN | RETURN
    payload     Json     @db.JsonB
    created_at  DateTime @default(now())

    tenant Tenant @relation(fields: [tenant_id], references: [id])
    user   User?  @relation(fields: [user_id], references: [id])

    @@map("audit_logs")
  }
  ```

  > ⚠️ Les modèles `Department` et `User` auront une relation optionnelle via un champ `department_id` sur `User` — à ajouter si nécessaire lors de l'implémentation.

- [ ] **Task 3 — Créer la migration initiale** (CA: 1.2.7)
  - [ ] S'assurer que le container PostgreSQL tourne (`docker compose up -d`)
  - [ ] Exécuter `pnpm --filter @patrimo/db db:migrate` (`prisma migrate dev --name init`)
  - [ ] Vérifier que toutes les tables existent et les FK sont valides

- [ ] **Task 4 — Scripts SQL RLS (post-migration)** (CA: 1.2.3)

  Créer `packages/db/prisma/migrations/rls/enable-rls.sql` :

  ```sql
  -- Activer RLS sur toutes les tables métier
  ALTER TABLE users ENABLE ROW LEVEL SECURITY;
  ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
  ALTER TABLE asset_movements ENABLE ROW LEVEL SECURITY;
  ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
  ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
  ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
  ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

  -- Policies RLS (tenant isolation)
  CREATE POLICY tenant_isolation_users
    ON users USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

  CREATE POLICY tenant_isolation_assets
    ON assets USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

  CREATE POLICY tenant_isolation_asset_movements
    ON asset_movements USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

  CREATE POLICY tenant_isolation_assignments
    ON assignments USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

  CREATE POLICY tenant_isolation_departments
    ON departments USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

  CREATE POLICY tenant_isolation_locations
    ON locations USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

  CREATE POLICY tenant_isolation_audit_logs
    ON audit_logs USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
  ```

  Ajouter un script `db:rls` dans `packages/db/package.json` pour appliquer ce SQL :

  ```json
  "db:rls": "psql $DATABASE_URL -f prisma/migrations/rls/enable-rls.sql"
  ```

  > ⚠️ **Session pooling Azure** : le `SET app.current_tenant_id` est une session variable. Avec PgBouncer en **transaction pooling**, ce SET est perdu entre transactions. Utiliser `SET LOCAL` dans une transaction, ou passer en **session pooling**. Documenter ce choix dans un commentaire dans `schema.prisma`.

- [ ] **Task 5 — Index de performance** (CA: 1.2.6)

  Ajouter dans `schema.prisma` via `@@index` ou migration SQL custom :

  ```sql
  -- Index B-tree tenant isolation (toutes tables)
  CREATE INDEX idx_users_tenant_id ON users(tenant_id);
  CREATE INDEX idx_assets_tenant_id ON assets(tenant_id);
  CREATE INDEX idx_asset_movements_tenant_id ON asset_movements(tenant_id);
  CREATE INDEX idx_assignments_tenant_id ON assignments(tenant_id);

  -- Index B-tree performances métier
  CREATE INDEX idx_assets_status ON assets(status);
  CREATE INDEX idx_assets_qr_code ON assets(qr_code);
  CREATE INDEX idx_assignments_asset_id ON assignments(asset_id);
  CREATE INDEX idx_assignments_user_id ON assignments(user_id);

  -- Index GIN JSONB (recherche full-text dans properties)
  CREATE INDEX idx_assets_properties_gin ON assets USING GIN (properties);
  ```

- [ ] **Task 6 — PrismaService NestJS** (CA: 1.2.8)

  Créer `packages/db/src/prisma.service.ts` :

  ```typescript
  import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
  import { PrismaClient } from '@prisma/client';

  @Injectable()
  export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PrismaService.name);

    constructor() {
      super({
        log: [
          { emit: 'event', level: 'query' },
          { emit: 'stdout', level: 'error' },
          { emit: 'stdout', level: 'warn' },
        ],
      });
    }

    async onModuleInit(): Promise<void> {
      await this.$connect();
      this.logger.log('Prisma connected');
      this._applySoftDeleteMiddleware();
    }

    async onModuleDestroy(): Promise<void> {
      await this.$disconnect();
    }

    /**
     * Middleware global : filtre deleted_at IS NULL pour toutes les lectures.
     * S'applique sur : findMany, findFirst, findUnique, findUniqueOrThrow, findFirstOrThrow.
     */
    private _applySoftDeleteMiddleware(): void {
      this.$use(async (params, next) => {
        const softDeleteModels = ['Asset', 'User', 'Assignment'];
        const readActions = [
          'findMany',
          'findFirst',
          'findUnique',
          'findUniqueOrThrow',
          'findFirstOrThrow',
        ];

        if (softDeleteModels.includes(params.model ?? '') && readActions.includes(params.action)) {
          params.args = params.args ?? {};
          params.args.where = {
            ...params.args.where,
            deleted_at: null,
          };
        }
        return next(params);
      });
    }
  }
  ```

  Mettre à jour `packages/db/src/index.ts` :

  ```typescript
  export { PrismaService } from './prisma.service';
  export { Prisma, PrismaClient } from '@prisma/client';
  // Réexporter les types générés pour usage dans les repositories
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
  ```

  Créer `packages/db/src/db.module.ts` :

  ```typescript
  import { Global, Module } from '@nestjs/common';
  import { PrismaService } from './prisma.service';

  @Global()
  @Module({
    providers: [PrismaService],
    exports: [PrismaService],
  })
  export class DbModule {}
  ```

  > ⚠️ `PrismaService` doit être importé **uniquement** depuis `@patrimo/db` — jamais via un import relatif ou direct de `@prisma/client`. Le test CI (story 1.4) vérifiera ce point.

- [ ] **Task 7 — Script de seed** (CA: 1.2.7)

  Créer `packages/db/prisma/seed.ts` :
  - Créer tenant `acme` (slug: `acme`, plan: `free`)
  - Créer utilisateur admin (`admin@acme.com`, role: `admin`, password hashé avec `bcryptjs` cost 12)
  - Créer 3 départements : `Informatique`, `Logistique`, `Direction`
  - Créer 2 locations : `Siège Paris`, `Entrepôt Lyon`
  - Créer 10 assets de catégories variées :
    - 4× IT (laptops, avec `properties: { brand, model, serial_number, ram_gb }`)
    - 2× FURNITURE (bureaux)
    - 2× VEHICLE (voitures de service)
    - 1× LICENSE (logiciel SaaS)
    - 1× CONSUMABLE (cartouches imprimante)
  - Chaque asset a un `qr_code` unique (format : `PAT-{nanoid(8)}`)

  Ajouter dans `packages/db/package.json` :

  ```json
  "prisma": {
    "seed": "ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/seed.ts"
  }
  ```

  Scripts npm :

  ```json
  "db:migrate": "prisma migrate dev",
  "db:migrate:deploy": "prisma migrate deploy",
  "db:seed": "prisma db seed",
  "db:reset": "prisma migrate reset --force",
  "db:studio": "prisma studio",
  "db:generate": "prisma generate",
  "db:rls": "psql $DATABASE_URL -f prisma/migrations/rls/enable-rls.sql"
  ```

- [ ] **Task 8 — Ajouter @patrimo/db comme dépendance de apps/api** (CA: 1.2.8)
  - [ ] Dans `apps/api/package.json` : ajouter `"@patrimo/db": "workspace:*"`
  - [ ] Vérifier que `apps/api` peut importer `PrismaService` depuis `@patrimo/db`
  - [ ] Importer `DbModule` dans `AppModule` de `apps/api`

- [ ] **Task 9 — Tests de validation** (CA: 1.2.3, 1.2.5, 1.2.7)
  - [ ] Créer `packages/db/__tests__/prisma-middleware.spec.ts` : vérifie que le middleware soft-delete injecte `deleted_at: null` dans les requêtes `findMany` et `findFirst`
  - [ ] Créer `packages/db/__tests__/rls.spec.ts` : teste en intégration qu'une requête sans `SET app.current_tenant_id` est rejetée (ou retourne 0 lignes selon la config RLS)
  - [ ] Exécuter `pnpm --filter @patrimo/db test` — tous les tests passent

---

## Dev Notes

### ⚠️ Règles Architecturales Critiques

| Règle                   | Détail                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Repository Pattern**  | `PrismaService` importé **UNIQUEMENT** dans `*.repository.ts` — jamais dans `*.service.ts` ou `*.controller.ts` (CI bloquant story 1.4)     |
| **Soft Delete**         | Jamais de DELETE physique. Utiliser `update({ data: { deleted_at: new Date() } })`                                                          |
| **RLS Session Pooling** | Avec Azure PgBouncer en transaction pooling, utiliser `SET LOCAL` dans une transaction explicite, ou configurer le pool en **session mode** |
| **Import shared**       | Types Prisma réexportés depuis `@patrimo/db` — jamais `import from '@prisma/client'` dans les apps                                          |

### Structure de fichiers attendus après cette story

```
packages/db/
├── package.json                        # scripts db:*, postinstall: prisma generate
├── tsconfig.json
├── prisma/
│   ├── schema.prisma                   # schéma complet (8 modèles)
│   ├── seed.ts                         # seed tenant acme + 10 assets
│   └── migrations/
│       ├── 20260228000000_init/
│       │   └── migration.sql           # générée par prisma migrate dev
│       └── rls/
│           └── enable-rls.sql          # script RLS manuel
└── src/
    ├── index.ts                        # exports publics (PrismaService, types)
    ├── prisma.service.ts               # PrismaService NestJS (soft-delete middleware)
    ├── db.module.ts                    # DbModule @Global()
    └── __tests__/
        ├── prisma-middleware.spec.ts
        └── rls.spec.ts
```

### Variables d'environnement requises

| Variable              | Valeur dev locale                                           | Description                       |
| --------------------- | ----------------------------------------------------------- | --------------------------------- |
| `DATABASE_URL`        | `postgresql://postgres:postgres@localhost:5432/patrimo_dev` | Connexion Prisma                  |
| `DIRECT_DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/patrimo_dev` | Migrations directes (sans pooler) |

> ℹ️ `DIRECT_DATABASE_URL` est requis par Prisma quand un pooler type PgBouncer est configuré — pour les migrations, Prisma doit se connecter directement.

### Commandes de démarrage

```bash
# 1. Démarrer PostgreSQL
docker compose up -d postgres

# 2. Générer le client Prisma
pnpm --filter @patrimo/db db:generate

# 3. Appliquer les migrations
pnpm --filter @patrimo/db db:migrate

# 4. Appliquer les politiques RLS
pnpm --filter @patrimo/db db:rls

# 5. Seeder la base
pnpm --filter @patrimo/db db:seed
```

### Conventions de nommage BDD

| Élément          | Convention             | Exemple                               |
| ---------------- | ---------------------- | ------------------------------------- |
| Tables           | `snake_case` pluriel   | `assets`, `asset_movements`           |
| Colonnes         | `snake_case`           | `tenant_id`, `deleted_at`, `qr_code`  |
| Relations Prisma | `camelCase`            | `assetMovements`, `currentAssignment` |
| Index            | `idx_{table}_{column}` | `idx_assets_tenant_id`                |

### Choix architectural : JSONB pour `assets.properties`

Le champ `properties JSONB` permet de stocker les attributs spécifiques à chaque catégorie d'asset sans migration de schéma :

```json
// Laptop IT
{ "brand": "Dell", "model": "XPS 15", "serial_number": "SN-ABC123", "ram_gb": 16, "os": "Windows 11" }

// Véhicule
{ "make": "Renault", "model": "Kangoo", "plate": "AA-123-BB", "year": 2022, "fuel": "electric" }

// Licence logicielle
{ "vendor": "Microsoft", "product": "Office 365", "seats": 50, "expiry_date": "2027-01-01" }
```

L'index GIN sur `properties` permet des requêtes rapides du type :

```sql
SELECT * FROM assets WHERE properties @> '{"brand": "Dell"}';
```

---

## Dépendances

| Type             | Détail                                                                   |
| ---------------- | ------------------------------------------------------------------------ |
| **Bloqué par**   | Story 1.1 — Initialisation Monorepo (`done`)                             |
| **Débloque**     | Story 1.3 — NestJS Auth JWT + Tenant Middleware                          |
| **Débloque**     | Story 1.4 — Tests Architecture CI/CD (test du repository pattern)        |
| **Packages npm** | `@prisma/client`, `prisma` (dev), `bcryptjs`, `nanoid`, `ts-node` (seed) |

---

## Changements de fichiers attendus

| Fichier                                               | Action   | Description                                |
| ----------------------------------------------------- | -------- | ------------------------------------------ |
| `packages/db/package.json`                            | Modifier | Ajouter scripts `db:*`, dépendances Prisma |
| `packages/db/prisma/schema.prisma`                    | Créer    | Schéma Prisma complet (8 modèles)          |
| `packages/db/prisma/seed.ts`                          | Créer    | Seed tenant acme + admin + 10 assets       |
| `packages/db/prisma/migrations/rls/enable-rls.sql`    | Créer    | Scripts RLS PostgreSQL                     |
| `packages/db/src/index.ts`                            | Modifier | Exports PrismaService + types Prisma       |
| `packages/db/src/prisma.service.ts`                   | Créer    | PrismaService avec soft-delete middleware  |
| `packages/db/src/db.module.ts`                        | Créer    | DbModule NestJS @Global()                  |
| `packages/db/src/__tests__/prisma-middleware.spec.ts` | Créer    | Tests middleware soft-delete               |
| `packages/db/src/__tests__/rls.spec.ts`               | Créer    | Tests intégration RLS                      |
| `apps/api/package.json`                               | Modifier | Ajouter `@patrimo/db: workspace:*`         |
| `apps/api/src/app.module.ts`                          | Modifier | Importer DbModule                          |
| `.env.example`                                        | Modifier | Ajouter `DIRECT_DATABASE_URL`              |
