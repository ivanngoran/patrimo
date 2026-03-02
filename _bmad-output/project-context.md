---
project_name: 'Patrimo'
user_name: 'Ivan'
date: '2026-02-23'
sections_completed: ['technology_stack', 'critical_rules', 'framework_rules', 'testing_rules', 'anti_patterns']
architecture_doc: '_bmad-output/planning-artifacts/architecture.md'
---

# Project Context for AI Agents — Patrimo

_Règles critiques que tous les agents IA DOIVENT suivre. Focalisé sur les détails non-évidents. Lire en premier avant toute implémentation._

---

## Technology Stack & Versions

| Couche | Technologie | Version |
|--------|------------|---------|
| Monorepo | Turborepo + pnpm workspaces | latest |
| Web | Next.js App Router | 15.x |
| Mobile | Expo (React Native) | SDK 52+ |
| API | NestJS | 10.x |
| ORM | Prisma | 6.x |
| BDD | PostgreSQL (JSONB) | 16.x |
| Cache | Redis (Azure Cache) | 7.x |
| Offline mobile | WatermelonDB | 0.27+ |
| State (web) | TanStack Query v5 + Zustand | latest |
| UI | shadcn/ui + Tailwind CSS | v4 |
| Charts | Tremor (built on Recharts) | latest |
| Cloud | Azure (Container Apps, Blob, CDN, Key Vault) | — |
| Monitoring | Azure Application Insights + Sentry | — |
| Language | TypeScript strict (toutes les apps) | 5.x |
| Email | Resend (`resend` + `@nestjs/mailer`) | latest |
| QR code (API) | `qrcode` npm (PNG/SVG) + `@react-pdf/renderer` (PDF) | latest |
| QR code (mobile) | `react-native-qrcode-svg` | latest |

---

## Règles Critiques d'Implémentation

### 1. Repository Pattern — OBLIGATOIRE
`PrismaService` ne doit **jamais** être injecté dans un `*.controller.ts` ou `*.service.ts`.  
**Seul** `*.repository.ts` peut importer et utiliser `PrismaService`.

```typescript
// ✅ CORRECT
@Injectable()
export class AssetsRepository {
  constructor(private prisma: PrismaService) {}
}

// ❌ INTERDIT
@Injectable()
export class AssetsService {
  constructor(private prisma: PrismaService) {} // Non !
}
```

### 2. Multi-Tenancy — Double couche obligatoire
Toujours appliquer le `tenantId` à **deux niveaux** :
1. `SET app.current_tenant_id = $tenantId` via `prisma.$executeRaw` (RLS PostgreSQL)
2. Filtre Prisma `where: { tenantId }` au niveau applicatif

> ⚠️ Azure PostgreSQL utilise **session pooling** (pas transaction pooling) pour que le `SET` persiste.

Récupérer le tenant via le décorateur uniquement :
```typescript
// ✅ CORRECT
async findAll(@CurrentTenant() tenantId: string) {}

// ❌ INTERDIT
async findAll(@Body('tenantId') tenantId: string) {} // Jamais !
```

### 3. Format Réponse API — Différencié par méthode HTTP
```typescript
// GET collection → wrapper
{ data: [...], meta: { total, page, pageSize } }

// GET single → wrapper simple
{ data: { ...asset } }

// POST / PATCH → objet direct, pas de wrapper
{ ...createdAsset }  // HTTP 201 / 200

// DELETE → vide
// HTTP 204 No Content
```

### 4. Imports `@patrimo/shared` — Sous-chemins UNIQUEMENT
```typescript
// ✅ CORRECT
import { AssetSchema } from '@patrimo/shared/assets'
import { SyncPushSchema } from '@patrimo/shared/sync'
import { AuditLogEntry } from '@patrimo/shared/audit'

// ❌ INTERDIT
import { ... } from '@patrimo/shared' // Barrel index général interdit
```

### 5. Audit Trail — Interface canonique uniquement
Utiliser le middleware Prisma centralisé dans `packages/db/index.ts`.  
**Ne jamais** créer de table ou mécanisme d'audit custom dans un module.  
L'interface `AuditLogEntry` (dans `@patrimo/shared/audit`) est la seule source de vérité.

### 6. WebSocket Gateways — Double guard obligatoire
```typescript
// ✅ TOUJOURS les deux guards sur toute gateway
@WebSocketGateway()
@UseGuards(WsAuthGuard, WsThrottlerGuard)  // ← Deux guards, NestJS ne les applique pas auto
export class DashboardsGateway {}

// WsThrottlerGuard : apps/api/src/common/guards/ws-throttler.guard.ts
// Override getTracker() → clé tenantId (pas IP) → 20 events/min/tenant
// Stockage : ThrottlerStorageRedisService (Redis déjà présent)
```

### 7. Soft Delete — Jamais de suppression physique
Toutes les tables ont `deleted_at TIMESTAMP NULL`.  
Le middleware Prisma filtre automatiquement `WHERE deleted_at IS NULL`.  
La purge GDPR se fait **uniquement** via le job dédié, jamais inline.

### 8. Zustand — UI State uniquement
```typescript
// ✅ Zustand = état UI local
const useUIStore = create(() => ({ isModalOpen: false }))

// ❌ Zustand ne stocke PAS de données serveur
// Utiliser TanStack Query pour tout ce qui vient de l'API
```

### 9. Notifications Push — Email = toujours, Push = conditionnel
`expo_push_token TEXT NULL` sur la table `users`. Absent si l'utilisateur n'a jamais ouvert l'app mobile ou a refusé la permission.

```typescript
// ✅ CORRECT — email fallback systématique
await emailService.send(...)                   // toujours
if (user.expoPushToken) {
  await expoPush.send(user.expoPushToken, ...) // uniquement si token présent
}

// ❌ INTERDIT — push sans vérifier le token
await expoPush.send(user.expoPushToken, ...)   // crash si null
```

Enregistrement token : `PATCH /api/v1/users/me/push-token` appelé au 1er lancement après login dans `apps/mobile`.

---

## Règles Framework

### NestJS
- Toujours créer `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.repository.ts` par module
- `HttpExceptionFilter` global gère le format d'erreur — ne pas créer de format custom
- Variables d'environnement via `ConfigService` uniquement, jamais `process.env` directement

### Next.js (App Router)
- Routes protégées dans le groupe `(dashboard)/` — Protected via middleware
- `lib/api-client.ts` est le seul point d'entrée vers l'API — jamais de `fetch` direct dans les composants
- `use client` uniquement quand interactivité requise — préférer Server Components

### Expo / React Native
- `apps/mobile/src/database/schema.ts` **importe** depuis `@patrimo/shared/sync` — ne pas redéfinir le schéma localement
- Stratégies de conflit sync dans `@patrimo/shared/sync/conflict-strategies.ts` — ne pas inventer de stratégie locale

### Prisma
- Migrations via `prisma migrate dev` uniquement — jamais modifier `schema.prisma` sans générer une migration
- Types JSONB `attributes` des assets : schéma par catégorie dans `packages/db/prisma/` (à définir en story 1)
- `REFRESH MATERIALIZED VIEW CONCURRENTLY` nécessite un `UNIQUE INDEX` sur chaque MV — créer l'index dans la migration Prisma
- Anti-overlap MV refresh : utiliser `pg_try_advisory_xact_lock` via `prisma.$queryRaw` avant chaque refresh. Si `false` → skip + warn. Clés dans `MV_LOCK_KEYS` (`@patrimo/shared/types`)

---

## Règles de Test

- Tests NestJS : `*.spec.ts` co-localisés dans `__tests__/` au sein du module
- Tests React/Expo : `*.test.tsx` co-localisés dans `__tests__/`
- Test d'architecture obligatoire : `packages/db/__tests__/architecture.test.ts` vérifie que `PrismaService` n'est pas importé hors des `.repository.ts`
- Mocks Prisma via `jest-mock-extended` — ne pas créer de mocks manuels

---

## Conventions de Nommage

| Élément | Convention | Exemple |
|---------|-----------|---------|
| Tables BDD | `snake_case` pluriel | `asset_movements` |
| Colonnes BDD | `snake_case` | `tenant_id`, `deleted_at` |
| JSON API fields | `camelCase` (auto NestJS) | `tenantId`, `createdAt` |
| Fichiers TS | `kebab-case` | `create-asset.dto.ts` |
| Classes | `PascalCase` | `AssetsRepository` |
| Endpoints REST | `kebab-case` pluriel | `/api/v1/asset-movements` |
| Events WebSocket | `resource.action` | `asset.created`, `bi.refreshed` |
| Constantes | `SCREAMING_SNAKE_CASE` | `MAX_FILE_SIZE_MB` |

---

## Anti-Patterns Interdits

```
❌ PrismaService dans *.service.ts ou *.controller.ts
❌ import from '@patrimo/shared' (index général)
❌ req.body.tenantId pour récupérer le tenant
❌ Schéma WatermelonDB défini dans apps/mobile uniquement
❌ Table d'audit custom par module
❌ WebSocket gateway sans @UseGuards(WsAuthGuard, WsThrottlerGuard)
❌ process.env.X directement (utiliser ConfigService)
❌ fetch() directement dans les composants React (utiliser api-client.ts)
❌ Zustand pour stocker des données API
❌ Suppression physique en base (utiliser soft-delete)
❌ { data: createdAsset } en réponse POST (pas de wrapper)
❌ Rendu image QR code dans packages/shared (uniquement le code string)
❌ expoPush.send() sans vérifier user.expoPushToken (null si jamais ouvert l'app)
```

---

_Référence complète : `_bmad-output/planning-artifacts/architecture.md`_
