# Patrimo — Instructions pour Agents IA

> Ce fichier est la **source de vérité** pour tout agent IA intervenant sur ce projet.
> Il est référencé par `.cursorrules` et `.github/copilot-instructions.md`.

## Contexte Projet

Patrimo est une plateforme SaaS multi-tenant de gestion de patrimoine immobilier.

**Stack :** Next.js 15 (App Router) · NestJS 10 · Expo SDK 52 · PostgreSQL · Prisma · Turborepo · pnpm

**Structure monorepo :**
```
apps/web/     — Next.js App Router (dashboard admin web)
apps/api/     — NestJS (API REST + WebSockets)
apps/mobile/  — Expo React Native (app terrain offline-first)
packages/db/      — Prisma schema + migrations PostgreSQL
packages/shared/  — Types TS, Zod schemas, constantes
packages/config/  — ESLint, TypeScript, Tailwind configs partagées
```

---

## Règles Architecturales Inviolables

### 1. Repository Pattern (BLOQUANT CI)

- `PrismaService` **UNIQUEMENT** dans `*.repository.ts`
- **JAMAIS** dans `*.service.ts`, `*.controller.ts`, `*.gateway.ts`
- Les services appellent **uniquement** les repositories

```typescript
// ✅ CORRECT
@Injectable()
export class AssetRepository {
  constructor(private readonly prisma: PrismaService) {}
  async findById(id: string, tenantId: string) { ... }
}

// ❌ INTERDIT — CI bloquant
@Injectable()
export class AssetService {
  constructor(private readonly prisma: PrismaService) {} // VIOLATION
}
```

### 2. Tenant Context (BLOQUANT CI)

- `tenant_id` via `@CurrentTenant()` decorator **UNIQUEMENT**
- **JAMAIS** via `req.body.tenantId` ou `req.query.tenantId`

```typescript
// ✅ CORRECT
async getAssets(@CurrentTenant() tenantId: string) { ... }

// ❌ INTERDIT
async getAssets(@Body() body: { tenantId: string }) { ... }
```

### 3. WebSocket Guards (BLOQUANT CI)

- `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur **TOUTE** gateway WS
- Les **DEUX** guards, aucune exception

```typescript
// ✅ CORRECT
@UseGuards(WsAuthGuard, WsThrottlerGuard)
@WebSocketGateway()
export class EventsGateway { ... }
```

### 4. Format Réponse API

| Cas | Format |
|-----|--------|
| GET collection | `{ data: [...], meta: { total, page, pageSize } }` |
| GET single | `{ data: {...} }` |
| POST / PATCH | Objet direct (pas de wrapper) |
| DELETE | HTTP 204, corps vide |

### 5. Imports @patrimo/shared

- **TOUJOURS** via sous-chemins : `@patrimo/shared/types`, `@patrimo/shared/assets`, etc.
- **JAMAIS** : `import ... from '@patrimo/shared'` (index général interdit, erreur TypeScript)

```typescript
// ✅ CORRECT
import { Asset } from '@patrimo/shared/types';
import { QR_CODE_VERSION } from '@patrimo/shared/qr';

// ❌ INTERDIT — erreur TypeScript intentionnelle
import { Asset } from '@patrimo/shared';
```

### 6. Soft Delete (OBLIGATOIRE)

- **Jamais** de DELETE physique (sauf job GDPR planifié)
- Colonne `deleted_at TIMESTAMPTZ NULL` sur **toutes les tables métier**
- Prisma middleware global pour filtrer `deleted_at IS NULL` par défaut

---

## Conventions de Code

### Nommage

| Élément | Convention | Exemple |
|---------|-----------|---------|
| Fichiers NestJS | kebab-case | `asset.repository.ts` |
| Classes | PascalCase | `AssetRepository` |
| Interfaces | PascalCase (sans `I`) | `Asset`, `CreateAssetDto` |
| Variables/fonctions | camelCase | `findByTenantId` |
| Constantes | SCREAMING_SNAKE | `MAX_FILE_SIZE` |
| CSS/Tailwind | Tailwind v4 | |

### TypeScript

- `"strict": true` **obligatoire** dans tous les `tsconfig.json`
- Pas de `any` — utiliser `unknown` + guards si nécessaire
- Zod pour validation entrées (DTO NestJS → `ZodValidationPipe`)

---

## Séquence des Stories (Epic 1)

```
1.1 → 1.2 → 1.3 → 1.4 → 1.5 → 1.6 → 1.7
```

Aucune story ne commence sans que la précédente soit `done`.
