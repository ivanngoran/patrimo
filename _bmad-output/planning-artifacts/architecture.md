---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: 'complete'
completedAt: '2026-02-22'
inputDocuments:
  - "_bmad-output/planning-artifacts/prd-patrimo-2026-02-18.md"
  - "_bmad-output/planning-artifacts/product-brief-patrimo-2026-01-18.md"
  - "_bmad-output/planning-artifacts/ux-design-specification.md"
  - "_bmad-output/planning-artifacts/research/domain-asset-management-saas-research-2026-01-18.md"
workflowType: 'architecture'
project_name: 'Patrimo'
user_name: 'Ivan'
date: '2026-02-22'
---

# Architecture Decision Document — Patrimo

_Ce document se construit collaborativement étape par étape. Les sections sont ajoutées au fil des décisions architecturales prises ensemble._

---

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

Le PRD couvre **5 domaines fonctionnels majeurs** :

1. **Gestion des Assets (FS-001)** — CRUD complet, JSONB flexible pour tout type d'asset (IT, mobilier, véhicule, consommable, licence), soft-delete avec récupérabilité 30j, audit trail immuable
2. **Attribution & Mouvements (FS-002)** — Attribution single/multi utilisateurs, historique mouvements, transferts, retours, validation workflow
3. **BI & Dashboards (FS-003)** — Dashboards temps réel, materialized views, widgets personnalisables, rapports PDF/Excel, métriques critiques (valeur parc, taux utilisation, assets en retard)
4. **Module Mobile Offline-First (FS-004)** — App React Native (Expo), scan QR natif via caméra, synchronisation intelligente, fonctionnement 100% offline
5. **Administration & Multi-Tenancy (FS-005)** — Gestion utilisateurs/rôles, configuration tenant, onboarding guidé <30min, subscription management

**Non-Functional Requirements (critiques pour l'architecture) :**

| NFR | Exigence-clé | Impact architectural |
|-----|-------------|---------------------|
| **Performance** | API P95 <200ms, BI <2s, Mobile cold start <3s | Redis cache, Materialized views, WatermelonDB local |
| **Scalabilité** | 50 → 5000 tenants, 10k → 1M assets | RLS PostgreSQL, stateless backend, auto-scaling Azure |
| **Sécurité** | RLS multi-tenant, GDPR, OWASP Top 10, TLS 1.3 | Row-Level Security, Azure Key Vault, bcrypt 12 |
| **Disponibilité** | SLA 99.5% MVP → 99.9% prod, RTO <4h, RPO <1h | HA PostgreSQL, multi-zone, PITR 7j |
| **Offline** | 100% fonctionnel sans connexion (mobile), sync <5s | WatermelonDB, conflict resolution strategy |

**Scale & Complexity:**

- **Domaine primaire** : Full-stack SaaS (Web + Mobile + Backend API + BDD)
- **Niveau de complexité** : **Élevé** (multi-tenancy, offline-first, BI temps réel, IA, dual plateforme)
- **Composants architecturaux estimés** : 8-10 (Web App, Mobile App, API Backend, BDD PostgreSQL, Redis, Azure Blob Storage, CDN, AI/ML Service, Monitoring, Auth Service)

### Technical Constraints & Dependencies

- **Cloud Provider imposé** : Azure (mentionné explicitement dans le PRD)
- **Base de données** : PostgreSQL avec JSONB (décision produit ferme — flexibilité schéma)
- **Multi-tenancy** : Isolation via RLS PostgreSQL (Row-Level Security) + `tenant_id` sur toutes tables
- **Mobile** : React Native (Expo) — mentionné dans les specs techniques PRD
- **Offline** : WatermelonDB pour persistence locale mobile — contrainte performance forte
- **Auth** : JWT (access + refresh tokens), bcrypt 12, MFA optionnel
- **Marché** : Connectivité intermittente Afrique — offline non optionnel, sync résistante aux pannes réseau

### Cross-Cutting Concerns Identified

1. **Multi-Tenancy & Isolation de données** — RLS à appliquer sur 100% des tables, tenant_id dans JWT claims, validation systématique → concerne toutes les couches
2. **Offline Sync & Conflict Resolution** — Stratégie synchronisation mobile (WatermelonDB ↔ API) avec gestion conflits → impact API design, schéma BDD, état mobile
3. **BI Performance** — Materialized views PostgreSQL + Redis cache → architecture de rafraîchissement (quand ? fréquence ?) à définir
4. **Audit Trail Immuable** — Toutes actions critiques loguées (assets, attributions, mouvements) → pattern event sourcing partiel ou append-only audit table
5. **GDPR & Data Residency** — Export données, right to deletion, retention 7 ans logs → impact storage, soft-delete, purge policies
6. **QR Code Dual-Experience** — Web (lecteur USB) vs Mobile (caméra native) → patterns UX distincts mais même backend asset lookup
---

## Starter Template Evaluation

### Primary Technology Domain

Full-stack SaaS multi-plateforme : Web (admin) + Mobile (terrain) + API backend

### Approche retenue : Monorepo Turborepo

**Rationale :** Patrimo est constitué de 3 applications partageant du code métier (types TypeScript, validation Zod, utilitaires, client API). Un monorepo évite la duplication, garantit la cohérence des types entre Web, Mobile et API, et simplifie les releases coordonnées.

**Initialization Command:**

```bash
npx create-turbo@latest patrimo --package-manager pnpm
```

### Structure du monorepo

```
patrimo/
├── apps/
│   ├── web/          # Next.js (App Router) — dashboard admin
│   ├── mobile/       # Expo (React Native) — app terrain
│   └── api/          # NestJS — API REST + WebSockets
├── packages/
│   ├── db/           # Prisma schema + migrations PostgreSQL
│   ├── shared/       # Types TS partagés, Zod schemas, constants
│   └── config/       # ESLint, TypeScript, Tailwind configs partagés
└── turbo.json
```

### Décisions architecturales établies par ce starter

| Aspect | Décision | Justification |
|--------|----------|---------------|
| **Language** | TypeScript strict (toutes apps) | Cohérence types end-to-end |
| **Package Manager** | pnpm workspaces | Performance, disk efficiency |
| **Build Tooling** | Turbo pipeline | Cache build, parallel tasks |
| **Linting/Formatting** | ESLint + Prettier (packages/config partagé) | Cohérence cross-apps |
| **Testing** | Vitest (web/api) + Jest (mobile Expo) | Standard ecosystème |
| **API Layer** | REST conventionnel (NestJS) | Compatible offline mobile, clients hétérogènes |

**Note :** L'initialisation du monorepo via cette commande sera la première story d'implémentation.

---

## Core Architectural Decisions

### Analyse de priorité des décisions

**Décisions critiques (bloquantes pour l'implémentation) :**
- ORM + accès BDD
- Stratégie Auth
- Format réponses API
- Stratégie offline sync mobile

**Décisions importantes (structurent l'architecture) :**
- Documentation API
- Real-time (WebSockets)
- State management Web
- Design System / UI
- Charts BI
- CI/CD + Containerisation

**Décisions déférées (post-MVP) :**
- Partitioning BDD par tenant_id (>10k tenants)
- Redis Cluster sharding
- Multi-région Azure
- Internationalisation (i18n)

---

### Data Architecture

| Décision | Choix | Justification |
|----------|-------|---------------|
| **ORM** | **Prisma 6.x** | TypeScript-first, migrations auto, JSONB supporté, intégration monorepo `packages/db/` |
| **Validation** | **Zod** (packages/shared) | Validation + inférence types, réutilisable frontend/backend/mobile |
| **Migrations** | **Prisma Migrate** | Intégrée à Prisma, versionnée en code |
| **Caching** | **Redis** (Azure Cache for Redis) | Sessions, BI materialized views, rate limiting |
| **Local offline** | **WatermelonDB** | Queries locales rapides, sync diff-based, React Native compatible |

**Stratégie multi-tenancy :**
- `tenant_id UUID` sur toutes les tables (contrainte NOT NULL)
- Row-Level Security PostgreSQL activée sur toutes les tables
- `tenant_id` inclus dans les JWT claims
- Middleware NestJS injecte le contexte tenant automatiquement

---

### Authentication & Security

| Décision | Choix | Justification |
|----------|-------|---------------|
| **Auth** | **Auth maison NestJS** (Passport.js + JWT) | Contrôle total JWT, refresh tokens, spécifié PRD NFR-003 |
| **Password hashing** | **bcrypt** (cost factor 12) | Standard sécurité, spécifié PRD |
| **Tokens** | Access (15min) + Refresh (7 jours) | Équilibre sécurité/UX |
| **MFA** | TOTP optionnel (phase 2) | Déféré post-MVP |
| **Secrets** | **Azure Key Vault** | Spécifié NFR-003, gestion centralisée |
| **Rate limiting HTTP** | **@nestjs/throttler** | 100 req/min/IP, spécifié PRD |
| **Rate limiting WebSocket** | **`WsThrottlerGuard`** (custom, étend `ThrottlerGuard`) + **`ThrottlerStorageRedisService`** | 20 events entrants/min/tenant. Combiné avec `WsAuthGuard` via `@UseGuards(WsAuthGuard, WsThrottlerGuard)`. Stockage Redis (déjà présent). Les events sortants (broadcast server→client) ne sont pas throttlés. |
| **File uploads** | Whitelist JPEG/PNG/PDF, 5MB max | Spécifié NFR-003 |

---

### API & Communication Patterns

| Décision | Choix | Justification |
|----------|-------|---------------|
| **Style API** | **REST** (NestJS controllers) | Compatible clients hétérogènes (Web, Mobile) |
| **Versioning** | `/api/v1/` préfixe | Spécifié PRD NFR-003 |
| **Documentation** | **@nestjs/swagger** (OpenAPI auto) | Zéro effort, généré des décorateurs |
| **Real-time** | **WebSockets NestJS Gateway** | Notifications BI live, alertes intelligentes |
| **Validation** | **class-validator + class-transformer** | Standard NestJS, Zod pour schemas partagés |
| **Error handling** | **NestJS Exception Filters** + codes métier custom | Centralisation, format uniforme |

---

### Frontend Architecture (Web)

| Décision | Choix | Justification |
|----------|-------|---------------|
| **Server state** | **TanStack Query v5** | Cache API, pagination, mutations, invalidation |
| **Client state** | **Zustand** | UI state léger (modals, filtres, préférences) |
| **Design System** | **shadcn/ui + Tailwind CSS v4** | Headless, customisable, standard Next.js 2025/2026 |
| **Charts / BI** | **Tremor** (built on Recharts) | Composants BI prêts, React native, thémable |
| **Forms** | **React Hook Form + Zod** | Performance, validation déclarative |
| **Icons** | **Lucide React** | Inclus shadcn/ui |

---

### Infrastructure & Déploiement

| Décision | Choix | Justification |
|----------|-------|---------------|
| **CI/CD** | **GitHub Actions** | Standard, gratuit, intégration Azure native |
| **Containerisation** | **Docker** (dev + prod) | Dev/prod parity, Azure Container Apps |
| **Monitoring APM** | **Azure Application Insights** | Spécifié NFR-004 |
| **Error tracking** | **Sentry** (web + mobile) | Frontend/mobile error tracking |
| **Logs** | **Azure Log Analytics** | Centralisé, spécifié NFR-004 |
| **Static assets** | **Azure CDN** | Distribution globale, latence réduite Afrique |
| **Email transactionnel** | **Resend** (`resend` npm + `@nestjs/mailer`) | SDK TypeScript natif, API REST simple, templates React Email, free tier 3000 emails/mois — invitations, rappels attributions, alertes, récapitulatifs |
| **QR code (API — image)** | **`qrcode` npm** (PNG/SVG) + **`@react-pdf/renderer`** (PDF) | `qrcode` : pure JS, zéro dépendance native, Buffer PNG et string SVG en <200ms. PDF : cohérent avec module reports (story 4.4). Mobile display : `react-native-qrcode-svg` |
| **QR code (mobile — affichage)** | **`react-native-qrcode-svg`** | Composant SVG natif React Native, pas de dépendance caméra, rendu instantané depuis le code string |

---

### Analyse d'impact des décisions

**Séquence d'implémentation suggérée :**
1. Init monorepo Turborepo + packages/config
2. `packages/db` — Prisma schema + migrations (RLS, tenants)
3. `apps/api` — NestJS + Auth + Tenant middleware
4. `apps/web` — Next.js + shadcn/ui + TanStack Query
5. `apps/mobile` — Expo + WatermelonDB + sync strategy

**Dépendances inter-composants :**
- Le `packages/db` (Prisma) est la source de vérité des types — web, api et mobile en dépendent
- Les Zod schemas dans `packages/shared` sont générés/alignés avec les types Prisma
- Le Zod schemas dans `packages/shared` sont générés/alignés avec les types Prisma
- WatermelonDB (mobile) doit refléter un sous-ensemble du schéma PostgreSQL avec stratégie de sync définie

---

## Implementation Patterns & Consistency Rules

### Points de conflit identifiés : 8 zones critiques

---

### Naming Patterns

**BDD (Prisma/PostgreSQL) :**

| Élément | Convention | Exemple |
|---------|-----------|---------|
| Tables | `snake_case` pluriel | `assets`, `asset_movements`, `tenants` |
| Colonnes | `snake_case` | `tenant_id`, `created_at`, `deleted_at` |
| Relations Prisma | `camelCase` | `assetMovements`, `currentAssignment` |
| Index | `idx_{table}_{column}` | `idx_assets_tenant_id` |
| Clés étrangères | `{table_singulier}_id` | `tenant_id`, `user_id`, `asset_id` |

**API REST :**

| Élément | Convention | Exemple |
|---------|-----------|---------|
| Endpoints | `kebab-case` pluriel | `/api/v1/assets`, `/api/v1/asset-movements` |
| Paramètres URL | `:id` (UUID) | `/api/v1/assets/:id` |
| Query params | `camelCase` | `?tenantId=`, `?pageSize=20` |
| Headers custom | `X-Prefixed` | `X-Tenant-Id` |
| Versioning | Préfixe `/api/v1/` | Obligatoire sur toutes les routes |

**Code TypeScript :**

| Élément | Convention | Exemple |
|---------|-----------|---------|
| Fichiers | `kebab-case` | `asset.service.ts`, `create-asset.dto.ts` |
| Classes/Interfaces | `PascalCase` | `AssetService`, `CreateAssetDto` |
| Variables/fonctions | `camelCase` | `getTenantAssets()`, `currentUser` |
| Constantes | `SCREAMING_SNAKE_CASE` | `MAX_FILE_SIZE_MB`, `DEFAULT_PAGE_SIZE` |

---

### Structure Patterns

**Organisation NestJS (`apps/api/src/`) :**

```
src/
  modules/
    assets/
      assets.controller.ts      # Routes HTTP uniquement
      assets.service.ts         # Logique métier
      assets.repository.ts      # ⚠️ SEUL point d'accès Prisma — OBLIGATOIRE
      dto/
        create-asset.dto.ts
        update-asset.dto.ts
      entities/
        asset.entity.ts
      __tests__/
        assets.service.spec.ts
  common/
    filters/        # Exception filters (format erreur uniforme)
    guards/         # AuthGuard, TenantGuard
    interceptors/   # Logging, response transform
    decorators/     # @CurrentTenant(), @CurrentUser()
    middleware/     # TenantContextMiddleware
```

> ⚠️ **Règle absolue** : Prisma (`PrismaService`) ne doit **jamais** être injecté hors d'un `*.repository.ts`. Les services appellent les repositories, jamais Prisma directement.

**Organisation Next.js (`apps/web/src/`) :**

```
src/
  app/              # App Router routes
  components/
    ui/             # shadcn/ui primitives (ne pas modifier)
    features/       # Composants spécifiques aux features
  hooks/            # Custom React hooks (useAssets, useTenant...)
  lib/              # API client, utils, helpers
  stores/           # Zustand stores (UI state uniquement)
```

**Tests :** co-localisés dans `__tests__/` au sein du module — `*.spec.ts` (NestJS) / `*.test.tsx` (React/Expo)

---

### Format Patterns

**Format réponse API — différencié par méthode HTTP :**

```typescript
// GET collection → wrapper avec meta
{ "data": [...], "meta": { "total": 100, "page": 1, "pageSize": 20 } }

// GET single → wrapper data simple
{ "data": { ...asset } }

// POST / PATCH → objet créé/modifié directement (pas de wrapper)
{ ...createdAsset }  // HTTP 201 / 200

// DELETE → corps vide
// HTTP 204 No Content
```

**Format erreur API (uniforme, toutes routes) :**

```typescript
{
  "error": {
    "code": "ASSET_NOT_FOUND",      // Code métier SCREAMING_SNAKE_CASE
    "message": "Asset introuvable", // Message humain (langue config)
    "statusCode": 404
  }
}
```

**Formats de données :**

| Élément | Format | Exemple |
|---------|--------|---------|
| Dates JSON | ISO 8601 UTC | `"2026-02-22T14:30:00Z"` |
| JSON fields | `camelCase` (NestJS transform auto) | `tenantId`, `createdAt` |
| Pagination | `page` (1-based) + `pageSize` (défaut 20, max 100) | `?page=1&pageSize=20` |
| UUIDs | lowercase sans accolades | `"a1b2c3d4-..."` |
| Booleans | `true`/`false` (jamais 0/1) | `"isActive": true` |

---

### Communication Patterns

**Events WebSocket :** format `resource.action`

| Event | Description |
|-------|-------------|
| `asset.created` | Nouvel asset enregistré |
| `asset.updated` | Asset modifié |
| `bi.refreshed` | Dashboard BI mis à jour |
| `alert.triggered` | Alerte IA déclenchée |
| `sync.completed` | Synchronisation mobile terminée |

**State Management Web :**
- **TanStack Query** → tout le server state (fetch, cache, mutations API)
- **Zustand** → uniquement UI state local (modals ouvertes, filtres actifs, préférences affichage)
- Règle : jamais stocker de données API dans Zustand

---

### Process Patterns

**Auth & Tenant Context :**
- Toujours via `@AuthGuard()` NestJS — jamais de bypass inline
- Tenant context via `@CurrentTenant()` decorator — **jamais** via `req.body.tenantId` ou `req.query.tenantId`
- Chaque requête Prisma hérite automatiquement du `tenantId` via le `TenantContextMiddleware`

**Multi-Tenancy RLS (critique) :**
- Le middleware doit exécuter `SET app.current_tenant_id = $tenantId` via `prisma.$executeRaw` sur chaque connexion
- ⚠️ **Note PgBouncer** : en mode *transaction pooling*, ce `SET` est perdu entre transactions. Utiliser **session pooling** sur Azure Database for PostgreSQL, OU appliquer le filtre `tenantId` au niveau applicatif EN COMPLÉMENT du RLS (les deux couches, pas l'une ou l'autre)

**Soft Delete :**
- `deleted_at TIMESTAMP NULL` sur toutes les tables concernées
- Jamais de suppression physique (sauf purge GDPR explicite via job dédié)
- Prisma middleware global filtre automatiquement `deleted_at IS NULL`

**Audit Trail :**
- Via Prisma `$use()` middleware centralisé dans `packages/db/`
- Interface canonique obligatoire dans `packages/shared/src/audit.ts` :

```typescript
interface AuditLogEntry {
  id: string;           // UUID auto
  tenantId: string;     // UUID
  userId: string;       // UUID
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'ASSIGN' | 'UNASSIGN';
  resourceType: string; // 'asset' | 'user' | 'movement' | 'assignment'
  resourceId: string;   // UUID
  previousState: object | null;
  newState: object | null;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;      // Immutable — jamais modifiable
}
```

> ⚠️ Aucun agent ne doit implémenter son propre mécanisme d'audit. Toujours utiliser le middleware centralisé.

**Offline Sync Strategy (Mobile) :**
- Schéma WatermelonDB versionné dans `packages/shared/` — jamais défini localement dans `apps/mobile/`
- Stratégie de résolution de conflits définie **par type d'entité** :

| Entité | Stratégie | Raison |
|--------|----------|--------|
| `assets` | `SERVER_WINS` | Source de vérité = serveur |
| `users` | `SERVER_WINS` | Permissions gérées serveur |
| `asset_movements` | `APPEND_ONLY` | Ne jamais modifier un mouvement existant, créer un nouveau |
| `assignments` | `SERVER_WINS` | Conflits attribution = serveur arbitre |

---

### Règles d'application obligatoires

**Tous les agents DOIVENT :**

1. Appeler Prisma **uniquement** via `*.repository.ts` — jamais dans `*.service.ts` directement
2. Utiliser l'interface `AuditLogEntry` de `packages/shared/` pour tout log d'audit
3. Appliquer le filtre `tenantId` **ET** le RLS PostgreSQL (double couche)
4. Différencier le format de réponse API selon la méthode HTTP (GET/POST/DELETE)
5. Versionner le schéma WatermelonDB dans `packages/shared/`
6. Définir la stratégie de conflit offline par entité, jamais globalement
7. Soft-delete systématique — prohibition de suppression physique hors job GDPR

**Anti-patterns à proscrire :**

- ❌ `prisma.asset.findMany()` dans un `*.service.ts`
- ❌ `req.body.tenantId` pour récupérer le tenant
- ❌ Schéma WatermelonDB défini dans `apps/mobile/` uniquement
- ❌ `last-write-wins` global pour la sync offline
- ❌ Table d'audit custom par module (doublon incohérent)
- ❌ Réponse `{ data: createdAsset }` sur un POST (wrapper superflu)

---

## Project Structure & Boundaries

### Mapping Domaines PRD → Composants

| Domaine PRD | Composant | Emplacement |
|-------------|-----------|-------------|
| FS-001 Assets | Module `assets` | `apps/api/src/modules/assets/` + `apps/web/src/app/(dashboard)/assets/` |
| FS-002 Mouvements/Attributions | Modules `assignments`, `movements` | `apps/api/src/modules/assignments/` + `movements/` |
| FS-003 BI & Dashboards | Modules `analytics/dashboards`, `reports` | `apps/api/src/modules/analytics/dashboards/` |
| FS-004 Mobile Offline | App mobile + sync partagée | `apps/mobile/` + `packages/shared/src/sync/` |
| FS-005 Admin & Multi-Tenancy | Modules `tenants`, `users`, `auth` | `apps/api/src/modules/auth/`, `tenants/`, `users/` |
| IA / Alertes | Module `alerts` | `apps/api/src/modules/alerts/` |
| QR Codes | Feature transversale | `packages/shared/src/qr/` + composants web + mobile |

---

### Structure Complète du Monorepo

```
patrimo/                                    # Monorepo Turborepo
├── turbo.json                              # Pipeline build/dev/test (dépendances explicites)
├── package.json                            # Root workspace (pnpm)
├── pnpm-workspace.yaml
├── .env.example
├── .gitignore
├── README.md
├── AGENTS.md                               # ⚠️ Règles obligatoires tous agents IA
├── project-context.md                      # Condensé ≤2000 tokens pour contexte agent rapide
├── .cursorrules                            # Référence AGENTS.md pour Cursor/Copilot
├── .github/
│   ├── copilot-instructions.md             # Référence AGENTS.md pour GitHub Copilot
│   └── workflows/
│       ├── ci.yml                          # Tests + lint + tests architecture
│       ├── deploy-api.yml
│       ├── deploy-web.yml
│       └── deploy-mobile.yml
├── docker-compose.yml                      # Dev local (PostgreSQL, Redis)
├── docker-compose.prod.yml
│
├── apps/
│   ├── api/                                # NestJS — API REST + WebSockets
│   │   ├── package.json
│   │   ├── nest-cli.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── .env.example
│   │   └── src/
│   │       ├── main.ts
│   │       ├── app.module.ts
│   │       ├── config/
│   │       │   ├── app.config.ts
│   │       │   ├── database.config.ts
│   │       │   ├── redis.config.ts
│   │       │   └── azure.config.ts
│   │       ├── common/
│   │       │   ├── decorators/
│   │       │   │   ├── current-tenant.decorator.ts
│   │       │   │   └── current-user.decorator.ts
│   │       │   ├── filters/
│   │       │   │   └── http-exception.filter.ts
│   │       │   ├── guards/
│   │       │   │   ├── auth.guard.ts
│   │       │   │   ├── roles.guard.ts
│   │       │   │   ├── ws-auth.guard.ts        # ⚠️ Obligatoire sur toute gateway WebSocket
│   │       │   │   └── ws-throttler.guard.ts   # ⚠️ Obligatoire sur toute gateway WebSocket (20 events/min/tenant)
│   │       │   ├── interceptors/
│   │       │   │   ├── logging.interceptor.ts
│   │       │   │   └── response-transform.interceptor.ts
│   │       │   └── middleware/
│   │       │       └── tenant-context.middleware.ts
│   │       └── modules/
│   │           ├── auth/
│   │           │   ├── auth.module.ts
│   │           │   ├── auth.controller.ts
│   │           │   ├── auth.service.ts
│   │           │   ├── auth.repository.ts  # Seul accès Prisma
│   │           │   ├── strategies/
│   │           │   │   ├── jwt.strategy.ts
│   │           │   │   └── refresh-token.strategy.ts
│   │           │   ├── dto/
│   │           │   └── __tests__/
│   │           ├── tenants/
│   │           │   ├── tenants.module.ts
│   │           │   ├── tenants.controller.ts
│   │           │   ├── tenants.service.ts
│   │           │   ├── tenants.repository.ts
│   │           │   ├── dto/
│   │           │   └── __tests__/
│   │           ├── users/
│   │           │   ├── users.module.ts
│   │           │   ├── users.controller.ts
│   │           │   ├── users.service.ts
│   │           │   ├── users.repository.ts
│   │           │   ├── dto/
│   │           │   └── __tests__/
│   │           ├── assets/                          # FS-001
│   │           │   ├── assets.module.ts
│   │           │   ├── assets.controller.ts
│   │           │   ├── assets.service.ts
│   │           │   ├── assets.repository.ts
│   │           │   ├── dto/
│   │           │   │   ├── create-asset.dto.ts
│   │           │   │   ├── update-asset.dto.ts
│   │           │   │   └── filter-assets.dto.ts
│   │           │   └── __tests__/
│   │           ├── assignments/                     # FS-002 Attribution
│   │           │   ├── assignments.module.ts
│   │           │   ├── assignments.controller.ts
│   │           │   ├── assignments.service.ts
│   │           │   ├── assignments.repository.ts
│   │           │   ├── dto/
│   │           │   └── __tests__/
│   │           ├── movements/                       # FS-002 Mouvements (APPEND_ONLY)
│   │           │   ├── movements.module.ts
│   │           │   ├── movements.controller.ts
│   │           │   ├── movements.service.ts
│   │           │   ├── movements.repository.ts
│   │           │   ├── dto/
│   │           │   └── __tests__/
│   │           ├── analytics/                       # FS-003 BI — sous-domaines séparés
│   │           │   ├── analytics.module.ts
│   │           │   ├── dashboards/                  # Widgets BI temps réel
│   │           │   │   ├── dashboards.controller.ts
│   │           │   │   ├── dashboards.service.ts
│   │           │   │   ├── dashboards.repository.ts # Materialized views queries
│   │           │   │   ├── dashboards.gateway.ts    # WebSocket + @UseGuards(WsAuthGuard, WsThrottlerGuard)
│   │           │   │   └── __tests__/
│   │           │   └── materialized-views/          # Gestion refresh vues PostgreSQL
│   │           │       ├── mv-refresh.service.ts        # pg_try_advisory_xact_lock avant chaque REFRESH CONCURRENTLY
│   │           │       └── mv-refresh.scheduler.ts      # @Cron('0 */5 * * * *') — skip si lock non acquis
│   │           ├── reports/                         # FS-003 PDF/Excel
│   │           │   ├── reports.module.ts
│   │           │   ├── reports.controller.ts
│   │           │   ├── reports.service.ts
│   │           │   ├── reports.repository.ts
│   │           │   ├── templates/
│   │           │   └── __tests__/
│   │           ├── alerts/                          # IA Alertes intelligentes
│   │           │   ├── alerts.module.ts
│   │           │   ├── alerts.controller.ts
│   │           │   ├── alerts.service.ts
│   │           │   ├── alerts.repository.ts
│   │           │   ├── processors/
│   │           │   │   ├── redundant-purchase.processor.ts
│   │           │   │   ├── low-stock.processor.ts
│   │           │   │   └── theft-detection.processor.ts
│   │           │   └── __tests__/
│   │           └── sync/                            # FS-004 Sync Mobile
│   │               ├── sync.module.ts
│   │               ├── sync.controller.ts           # Utilise SyncPushSchema de @patrimo/shared/sync
│   │               ├── sync.service.ts
│   │               └── __tests__/
│   │
│   ├── web/                                         # Next.js App Router
│   │   ├── package.json
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   ├── .env.local
│   │   ├── .env.example
│   │   └── src/
│   │       ├── app/
│   │       │   ├── layout.tsx
│   │       │   ├── globals.css
│   │       │   ├── (auth)/
│   │       │   │   ├── login/page.tsx
│   │       │   │   └── register/page.tsx
│   │       │   └── (dashboard)/
│   │       │       ├── layout.tsx
│   │       │       ├── page.tsx                    # Dashboard BI (homepage)
│   │       │       ├── assets/
│   │       │       │   ├── page.tsx
│   │       │       │   ├── [id]/page.tsx
│   │       │       │   └── new/page.tsx
│   │       │       ├── assignments/
│   │       │       ├── movements/
│   │       │       ├── reports/
│   │       │       ├── alerts/
│   │       │       └── settings/
│   │       ├── components/
│   │       │   ├── ui/                             # shadcn/ui (ne pas modifier)
│   │       │   └── features/
│   │       │       ├── assets/
│   │       │       ├── assignments/
│   │       │       ├── analytics/
│   │       │       │   ├── bi-dashboard.tsx
│   │       │       │   ├── kpi-card.tsx
│   │       │       │   └── asset-chart.tsx         # Tremor charts
│   │       │       └── qr/
│   │       │           └── qr-scanner-web.tsx      # Lecteur USB focus auto
│   │       ├── hooks/
│   │       │   ├── use-assets.ts
│   │       │   ├── use-analytics.ts
│   │       │   └── use-tenant.ts
│   │       ├── lib/
│   │       │   ├── api-client.ts
│   │       │   └── utils.ts
│   │       └── stores/
│   │           ├── ui.store.ts                     # Zustand — UI state UNIQUEMENT
│   │           └── filters.store.ts                # Zustand — filtres actifs
│   │
│   └── mobile/                                     # Expo React Native
│       ├── package.json
│       ├── app.config.ts
│       ├── babel.config.js
│       ├── tsconfig.json
│       ├── .env
│       └── src/
│           ├── app/
│           │   ├── _layout.tsx
│           │   ├── (auth)/
│           │   │   └── login.tsx
│           │   └── (tabs)/
│           │       ├── _layout.tsx
│           │       ├── index.tsx
│           │       ├── assets.tsx
│           │       ├── scan.tsx
│           │       └── my-equipment.tsx
│           ├── components/
│           │   ├── qr/
│           │   │   └── qr-scanner-mobile.tsx
│           │   └── features/
│           ├── database/
│           │   ├── schema.ts                       # Import depuis @patrimo/shared/sync — ne pas définir ici
│           │   ├── models/
│           │   └── sync.ts                         # Utilise CONFLICT_STRATEGIES de @patrimo/shared/sync
│           ├── hooks/
│           └── stores/
│
└── packages/
    ├── db/                                         # Prisma — source de vérité BDD
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── index.ts                               # PrismaClient + middleware audit centralisé
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   └── migrations/
    │   ├── seed/
    │   │   └── seed.ts
    │   └── __tests__/
    │       └── architecture.test.ts               # Vérifie que PrismaService n'est pas importé hors *.repository.ts
    │
    ├── shared/                                    # Types partagés — accès via sous-chemins UNIQUEMENT
    │   ├── package.json                           # exports map: "./assets", "./sync", "./types", "./qr"
    │   ├── tsconfig.json
    │   └── src/
    │       ├── assets/
    │       │   └── asset.schema.ts                # @patrimo/shared/assets
    │       ├── sync/
    │       │   ├── sync.schema.ts                 # @patrimo/shared/sync — SyncPushSchema Zod
    │       │   ├── watermelon.schema.ts           # Schéma WatermelonDB centralisé
    │       │   └── conflict-strategies.ts         # CONFLICT_STRATEGY par entité
    │       ├── types/
    │       │   ├── api-response.types.ts          # @patrimo/shared/types
    │       │   └── composed.types.ts              # Types composites cross-modules
    │       ├── audit/
    │       │   └── audit.types.ts                 # @patrimo/shared/audit — AuditLogEntry
    │       └── qr/
    │           └── qr-code.utils.ts               # @patrimo/shared/qr
    │
    └── config/
        ├── package.json
        ├── eslint-base.js
        ├── eslint-next.js
        ├── eslint-react-native.js
        ├── tsconfig-base.json
        ├── tsconfig-next.json
        └── tailwind-base.ts
```

---

### Limites Architecturales

| Frontière | Règle |
|-----------|-------|
| **API ↔ Web** | TanStack Query via `lib/api-client.ts` — jamais de fetch direct dans les composants |
| **API ↔ Mobile** | REST via sync service — WatermelonDB local pour toutes les lectures offline |
| **API ↔ BDD** | Uniquement via `*.repository.ts` + `packages/db/PrismaService` |
| **Web ↔ Mobile** | Partagent `packages/shared` via sous-chemins — jamais d'import croisé entre apps |
| **Audit** | Via middleware `packages/db/index.ts` — aucun module n'écrit ses propres logs audit |
| **QR Logic** | `qr-scanner-web.tsx` (USB focus) et `qr-scanner-mobile.tsx` (caméra) → même endpoint `/api/v1/assets/:qrCode` |
| **WebSocket** | `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur toute gateway — jamais de gateway sans les deux guards |
| **WS Throttling** | `WsThrottlerGuard` dans `apps/api/src/common/guards/ws-throttler.guard.ts` — 20 events entrants/min/tenant — stockage Redis via `ThrottlerStorageRedisService` |
| **Shared imports** | `import from '@patrimo/shared'` interdit — utiliser les sous-chemins `@patrimo/shared/[domain]` |

---

### Points d'intégration

**Communication interne :**
- Web → API : REST via `api-client.ts` + WebSocket pour BI live
- Mobile → API : REST sync batch (`/api/v1/sync/push` + `/api/v1/sync/pull`)
- API → Redis : Cache BI, sessions, rate limiting
- API → PostgreSQL : Via Prisma + RLS automatique par tenant
- API → Azure Blob : Upload photos assets
- API → Azure CDN : Distribution assets statiques

**Intégrations externes :**
- Azure Application Insights : APM (via SDK dans `apps/api` + `apps/web`)
- Sentry : Error tracking (via SDK dans `apps/web` + `apps/mobile`)
- Azure Key Vault : Secrets (via `config/azure.config.ts`)
- Expo EAS : Build + distribution mobile

---

### Flux de données clé

```
[Mobile Offline] → WatermelonDB local
       ↓ (connexion rétablie)
[Sync Service] → POST /api/v1/sync/push (SyncPushSchema)
       ↓
[API NestJS] → TenantContextMiddleware → Repository → PostgreSQL (RLS)
       ↓
[Audit Middleware] → audit_logs table (AuditLogEntry)
       ↓
[Materialized Views] → Redis cache → WebSocket Gateway → Dashboard Web temps réel
```

---

## Architecture Validation Results

### Validation de Cohérence ✅

**Compatibilité des décisions :**
Tous les choix technologiques sont mutuellement compatibles : Next.js App Router + TanStack Query v5 + shadcn/ui, NestJS + Prisma 6.x + PostgreSQL JSONB, Expo + WatermelonDB, Turborepo + pnpm. Aucun conflit de version détecté.

**Cohérence des patterns :**
Le repository pattern NestJS est aligné avec la structure `*.repository.ts`. Les stratégies de conflit offline (`SERVER_WINS` / `APPEND_ONLY`) sont cohérentes avec la logique métier. Le RLS double couche (PostgreSQL + applicatif) est documenté avec la note critique PgBouncer.

**Alignement structure :**
Le monorepo Turborepo (3 apps + 3 packages) supporte intégralement toutes les décisions architecturales. Les sous-chemins `@patrimo/shared/[domain]` évitent le fourre-tout. Le triple enforcement (AGENTS.md + .cursorrules + tests architecture) est en place.

---

### Couverture des Exigences ✅

**Domaines fonctionnels :**

| FS | Module | Statut |
|----|--------|--------|
| FS-001 Assets (CRUD, JSONB) | `modules/assets` + Prisma JSONB | ✅ |
| FS-002 Attribution/Mouvements | `modules/assignments` + `movements` (APPEND_ONLY) | ✅ |
| FS-003 BI Temps Réel | `analytics/dashboards` + Materialized Views + WebSocket + Tremor | ✅ |
| FS-003 Rapports | `modules/reports` + templates PDF/Excel | ✅ |
| FS-004 Mobile Offline | Expo + WatermelonDB + `packages/shared/sync/` | ✅ |
| FS-005 Multi-Tenancy | RLS + TenantContextMiddleware + JWT claims | ✅ |
| IA Alertes | `modules/alerts` + 3 processors | ✅ |
| QR Code dual | `qr-scanner-web.tsx` (USB) + `qr-scanner-mobile.tsx` (caméra) | ✅ |

**NFR critiques :**

| NFR | Couverture | Statut |
|-----|-----------|--------|
| API P95 <200ms | Redis cache + GIN indexes + PgBouncer | ✅ |
| BI <2s | Materialized views + Redis + CDN Azure | ✅ |
| Mobile cold start <3s | WatermelonDB local | ✅ |
| Scalabilité 50→5000 tenants | RLS + stateless + auto-scaling Azure | ✅ |
| Sécurité OWASP | NestJS guards + RLS double couche + bcrypt 12 + Key Vault | ✅ |
| GDPR | Soft-delete + AuditLogEntry immuable + job purge | ✅ |
| SLA 99.5% | HA PostgreSQL + multi-zone Azure + PITR 7j | ✅ |

---

### Gaps Identifiés

**Gaps importants (phase 1 d'implémentation) :**

| Gap | Recommandation |
|-----|---------------|
| Schéma Prisma détaillé | Documenter les champs JSONB `attributes` par catégorie d'asset en story 1 |
| Cadence refresh Materialized Views | ✅ **Résolu** : toutes les 5 min via `@Cron`. Protection anti-overlap : `pg_try_advisory_xact_lock` dans `mv-refresh.service.ts` — skip + warn si lock non acquis. Clés `MV_LOCK_KEYS` dans `@patrimo/shared/types`. |
| Rate limiting WebSocket | ✅ **Résolu** : `WsThrottlerGuard` custom (20 events/min/tenant, Redis). `@UseGuards(WsAuthGuard, WsThrottlerGuard)` sur toute gateway. |
| Push notifications sans token | ✅ **Documenté** : `expo_push_token TEXT NULL` sur `users`. Enregistré au 1er lancement via `PATCH /api/v1/users/me/push-token`. Email = toujours envoyé (fallback). Push = conditionnel `if (user.expoPushToken)` — silently skip si absent. |

**Gaps mineurs (post-MVP) :** i18n, partitioning PostgreSQL par `tenant_id` (>10k tenants), Redis Cluster sharding

---

### Checklist de Complétude Architecturale

**✅ Analyse du Contexte**
- [x] Contexte projet analysé exhaustivement
- [x] Complexité évaluée (niveau Élevé — full-stack multi-plateforme)
- [x] Contraintes techniques identifiées (Azure, PostgreSQL JSONB, offline)
- [x] Préoccupations transversales mappées (8 zones)

**✅ Décisions Architecturales**
- [x] Décisions critiques documentées avec justifications
- [x] Stack technologique complet spécifié
- [x] Patterns d'intégration définis
- [x] Exigences de performance adressées

**✅ Patterns d'Implémentation**
- [x] Conventions de nommage établies (BDD, API, code)
- [x] Patterns de structure définis
- [x] Patterns de communication spécifiés
- [x] Patterns de processus documentés (erreurs, audit, soft-delete)
- [x] Enrichissements ADR intégrés (4 points critiques)
- [x] Anti-patterns listés explicitement

**✅ Structure Projet**
- [x] Arbre de répertoires complet (jusqu'aux fichiers individuels)
- [x] Limites composants établies
- [x] Points d'intégration mappés
- [x] Flux de données clés documentés
- [x] Mitigations Red Team appliquées (6 failles fermées)
- [x] Mitigations Pre-mortem appliquées (3 risques couverts)

---

### Évaluation de Préparation

**Statut global : PRÊT POUR L'IMPLÉMENTATION ✅**

**Points forts :**
- Décisions collégiales avec rationale explicite — chaque choix est justifié
- Triple enforcement des règles (AGENTS.md + .cursorrules + tests architecture)
- Stratégies de conflit offline définies par entité — élimine une source majeure de bugs
- Structure anti-monolithe (analytics/dashboards séparé des reports et alerts)
- Interface `AuditLogEntry` canonique — audit cohérent sur toute la plateforme

**Améliorations futures :**
- Schéma Prisma détaillé par catégorie d'asset (phase 1)
- Stratégie i18n — Afrique francophone multi-pays (phase 2)
- Architecture évènementielle complète si croissance >5000 tenants

---

## Architecture Completion Summary

**Workflow Architecture Decision : COMPLÉTÉ ✅**
**Étapes complétées :** 8/8
**Date :** 22 février 2026
**Document :** `_bmad-output/planning-artifacts/architecture.md`

### Livrables Finaux

**20+ décisions architecturales** : ORM, Auth, API REST, Real-time, State management, Design System, Charts, CI/CD, Containers, Monitoring, Offline sync strategy, RLS double couche, Audit trail, Soft-delete, Format réponses API différencié par méthode HTTP, Repository pattern strict, WatermelonDB centralisé, sous-chemins shared, WsAuthGuard, AGENTS.md enforcement

**Patterns d'implémentation :** 8 zones de conflit couvertes avec exemples TypeScript

**Structure projet :** Arbre complet monorepo (3 apps + 3 packages, ~80 fichiers/dossiers définis)

**Sécurité architecturale :** 6 failles Red Team fermées + 3 risques Pre-mortem mitigationés

### Guide Implémentation pour Agents IA

Ce document est LA référence pour implémenter Patrimo. Tous les agents DOIVENT :
1. Lire `AGENTS.md` en premier
2. Suivre le repository pattern (`*.repository.ts` uniquement pour Prisma)
3. Utiliser `@patrimo/shared/[domain]` — jamais l'index général
4. Appliquer le format réponse API différencié par méthode HTTP
5. Respecter les stratégies de conflit offline par entité

**Première story d'implémentation :**
```bash
npx create-turbo@latest patrimo --package-manager pnpm
```

**Configuration email (Resend) :**
```typescript
// apps/api/src/config/email.config.ts
// RESEND_API_KEY → Azure Key Vault
// From: noreply@patrimo.app (domaine vérifié Resend)
// Templates : packages/shared/src/email/ (React Email)
```

**Génération QR codes :**
```typescript
// @patrimo/shared/qr → génère le code string (UUID)
export function generateQrCode(assetId: string): string  // UUID sans tirets

// apps/api : rendu image (qrcode npm)
import QRCode from 'qrcode'
await QRCode.toBuffer(code, { type: 'png', width: 512 })  // PNG
await QRCode.toString(code, { type: 'svg' })               // SVG
// PDF : embed PNG buffer dans @react-pdf/renderer (même lib que reports)

// apps/mobile : affichage
import QRCode from 'react-native-qrcode-svg'
<QRCode value={asset.qrCode} size={200} />
```

**Séquence de développement recommandée :**
1. Init monorepo Turborepo + packages/config
2. `packages/db` — Prisma schema + RLS + migrations
3. `apps/api` — NestJS + Auth + TenantContextMiddleware
4. `apps/web` — Next.js + shadcn/ui + TanStack Query
5. `apps/mobile` — Expo + WatermelonDB + sync strategy

---

**Statut Architecture : PRÊT POUR L'IMPLÉMENTATION ✅**

_Document à mettre à jour lors de décisions techniques majeures pendant l'implémentation._