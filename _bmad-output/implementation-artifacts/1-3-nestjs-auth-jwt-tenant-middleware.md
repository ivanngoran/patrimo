# Story 1.3 : NestJS — Auth JWT + Tenant Middleware

Status: in-progress

## Story

**En tant que** développeur,
**Je veux** implémenter l'authentification JWT et le middleware de contexte tenant dans NestJS,
**Afin que** toutes les requêtes API soient authentifiées, liées à un tenant, avec contexte automatiquement injecté.

---

## Contexte

Cette story est la **troisième pierre** de l'Epic 1. Elle construit sur les fondations de 1.1 (monorepo) et 1.2 (schéma Prisma + RLS) pour exposer une API sécurisée. Toutes les stories applicatives (1.5, 1.6, Epic 2…) en dépendent — rien ne peut démarrer en parallèle sauf la Story 1.7.

**Dépendances** : Story 1.1 — `done` ✅ / Story 1.2 — `done` ✅

### Points d'attention critiques (CI bloquant)

- `@UseGuards(WsAuthGuard, WsThrottlerGuard)` **obligatoire** sur **toute** gateway WebSocket — les **deux** guards, aucune exception
- `tenant_id` **toujours** via `@CurrentTenant()` decorator — **jamais** via `req.body.tenantId` ou `req.query.tenantId`
- `PrismaService` **uniquement** dans `*.repository.ts` — jamais dans `*.service.ts`

### Environnement

- `JWT_SECRET` et `JWT_REFRESH_SECRET` dans `.env` (documenter dans `.env.example`)
- Redis déjà provisionné par docker-compose (Story 1.1) : `redis://localhost:6379`
- `expo_push_token` déjà présent dans le schéma `users` (Story 1.2 — CA-1.2.1b)

---

## Acceptance Criteria

- [ ] **CA-1.3.1** : `POST /api/v1/auth/register` crée un tenant + admin user (bcrypt cost 12), retourne `{ accessToken, refreshToken, user }` — HTTP 201
- [ ] **CA-1.3.2** : `POST /api/v1/auth/login` authentifie par email + password, retourne `{ accessToken, refreshToken, user }` directement (HTTP 200, **pas** de wrapper `{ data: ... }`)
- [ ] **CA-1.3.3** : `POST /api/v1/auth/refresh` vérifie le `refreshToken` et retourne un nouveau `{ accessToken }` — HTTP 200
- [ ] **CA-1.3.4** : `POST /api/v1/auth/logout` invalide le refresh token en base — HTTP 204, corps vide
- [ ] **CA-1.3.5** : `TenantContextMiddleware` exécute `SET app.current_tenant_id = $tenantId` via `prisma.$executeRaw` sur chaque requête authentifiée, activant ainsi le RLS PostgreSQL
- [ ] **CA-1.3.6** : `JwtAuthGuard` appliqué **globalement** via `APP_GUARD` (opt-out explicite avec decorator `@Public()` pour routes publiques : register, login, refresh)
- [ ] **CA-1.3.7** : Decorators `@CurrentUser()` et `@CurrentTenant()` disponibles et fonctionnels dans tous les controllers — extraient les claims du JWT (`sub`, `tenantId`, `role`)
- [ ] **CA-1.3.8** : `@nestjs/throttler` configuré avec `ThrottlerModule.forRootAsync` + `ThrottlerStorageRedisService` — 100 req/min/IP sur toutes les routes HTTP
- [ ] **CA-1.3.9** : `WsAuthGuard` créé dans `apps/api/src/common/guards/ws-auth.guard.ts` — vérifie le JWT transmis dans le handshake WS (`socket.handshake.auth.token` ou `Authorization` header)
- [ ] **CA-1.3.9b** : `WsThrottlerGuard` créé dans `apps/api/src/common/guards/ws-throttler.guard.ts` — étend `ThrottlerGuard`, override `getTracker()` pour utiliser `tenantId` comme clé (20 events/min/tenant)
- [ ] **CA-1.3.9c** : `PATCH /api/v1/users/me/push-token` — enregistre ou met à jour `expo_push_token` de l'utilisateur connecté (body : `{ token: string }`, HTTP 200, retourne l'objet user mis à jour)
- [ ] **CA-1.3.10** : Tests unitaires `auth.service.spec.ts` avec >80% de coverage sur `auth.service.ts` (mock repository, tester register, login, refresh, logout)

---

## Tasks / Subtasks

- [ ] **Task 1 — Installer les dépendances NestJS Auth** (CA: 1.3.1–1.3.4, 1.3.8)
  - [ ] Ajouter dans `apps/api/package.json` :
    - `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `@types/passport-jwt`
    - `bcrypt`, `@types/bcrypt`
    - `@nestjs/throttler`, `@nestjs-throttler-storage-redis` (ou équivalent Redis)
    - `ioredis` (si pas déjà présent)
  - [ ] Documenter les nouvelles variables dans `.env.example` :
    ```
    JWT_SECRET=your_jwt_secret_here
    JWT_REFRESH_SECRET=your_jwt_refresh_secret_here
    JWT_EXPIRES_IN=15m
    JWT_REFRESH_EXPIRES_IN=7d
    ```

- [ ] **Task 2 — Module Auth (register / login / refresh / logout)** (CA: 1.3.1–1.3.4)
  - [ ] Créer `apps/api/src/auth/auth.module.ts`
  - [ ] Créer `apps/api/src/auth/auth.controller.ts` avec les 4 routes (`/register`, `/login`, `/refresh`, `/logout`)
  - [ ] Créer `apps/api/src/auth/auth.service.ts` (appelle `auth.repository.ts` uniquement)
  - [ ] Créer `apps/api/src/auth/auth.repository.ts` (seul fichier autorisant `PrismaService`)
  - [ ] Créer `apps/api/src/auth/dto/register.dto.ts` (Zod + `ZodValidationPipe`) : `{ tenantName, tenantSlug, email, password, firstName, lastName }`
  - [ ] Créer `apps/api/src/auth/dto/login.dto.ts` : `{ email, password }`
  - [ ] Créer `apps/api/src/auth/dto/refresh.dto.ts` : `{ refreshToken: string }`
  - [ ] Créer `apps/api/src/auth/dto/push-token.dto.ts` : `{ token: string }`
  - [ ] Implémenter `register` : créer tenant → créer user admin (bcrypt cost 12) → générer JWT pair → retourner `{ accessToken, refreshToken, user }`
  - [ ] Implémenter `login` : vérifier email + bcrypt.compare → générer JWT pair (accès 15m, refresh 7d)
  - [ ] Implémenter `refresh` : vérifier refreshToken en base → émettre nouveau accessToken
  - [ ] Implémenter `logout` : `SET refresh_token = NULL` en base pour l'utilisateur
  - [ ] Stocker `refresh_token_hash` (pas le token en clair) dans `users.refresh_token` — ajouter la colonne en migration si absente

- [ ] **Task 3 — JWT Strategy & Guards globaux** (CA: 1.3.5–1.3.7)
  - [ ] Créer `apps/api/src/auth/strategies/jwt.strategy.ts` (extrait `sub`, `tenantId`, `role` du JWT)
  - [ ] Créer `apps/api/src/common/guards/jwt-auth.guard.ts` (étend `AuthGuard('jwt')`)
  - [ ] Créer `apps/api/src/common/decorators/public.decorator.ts` (`@Public()` — `SetMetadata('isPublic', true)`)
  - [ ] Créer `apps/api/src/common/decorators/current-user.decorator.ts` (extrait `req.user`)
  - [ ] Créer `apps/api/src/common/decorators/current-tenant.decorator.ts` (extrait `req.user.tenantId`)
  - [ ] Configurer `APP_GUARD` dans `app.module.ts` pour `JwtAuthGuard` (global, skip si `@Public()`)
  - [ ] Créer `apps/api/src/common/middleware/tenant-context.middleware.ts` :
    ```typescript
    // ⚠️ Uniquement dans un *.middleware.ts (pas *.service.ts)
    // Injecte PrismaService via constructor (acceptable dans middleware)
    await this.prisma.$executeRaw`SET app.current_tenant_id = ${tenantId}`;
    ```
  - [ ] Appliquer `TenantContextMiddleware` sur toutes les routes dans `app.module.ts` (`.forRoutes('*')`)

- [ ] **Task 4 — Throttling HTTP + Guards WebSocket** (CA: 1.3.8, 1.3.9, 1.3.9b)
  - [ ] Configurer `ThrottlerModule.forRootAsync` dans `app.module.ts` :
    - `ttl: 60`, `limit: 100`, storage: `ThrottlerStorageRedisService` pointant sur Redis local
  - [ ] Créer `apps/api/src/common/guards/ws-auth.guard.ts` :
    ```typescript
    @Injectable()
    export class WsAuthGuard implements CanActivate {
      constructor(private readonly jwtService: JwtService) {}
      canActivate(context: ExecutionContext): boolean {
        const client = context.switchToWs().getClient();
        const token =
          client.handshake?.auth?.token ?? client.handshake?.headers?.authorization?.split(' ')[1];
        if (!token) return false;
        try {
          const payload = this.jwtService.verify(token);
          client.data.user = payload;
          return true;
        } catch {
          return false;
        }
      }
    }
    ```
  - [ ] Créer `apps/api/src/common/guards/ws-throttler.guard.ts` :
    ```typescript
    @Injectable()
    export class WsThrottlerGuard extends ThrottlerGuard {
      async getTracker(req: Record<string, unknown>): Promise<string> {
        // Clé par tenantId, pas par IP
        return (req as any).data?.user?.tenantId ?? 'anonymous';
      }
    }
    ```
  - [ ] Documenter dans `AGENTS.md` (section WebSocket Guards) l'obligation des deux guards

- [ ] **Task 5 — Endpoint push-token mobile** (CA: 1.3.9c)
  - [ ] Créer `apps/api/src/users/users.controller.ts` (stub minimal pour le PATCH)
  - [ ] Créer `apps/api/src/users/users.service.ts`
  - [ ] Créer `apps/api/src/users/users.repository.ts` (PrismaService ici uniquement)
  - [ ] Implémenter `PATCH /api/v1/users/me/push-token` :
    - Récupère `userId` via `@CurrentUser()`
    - Met à jour `users.expo_push_token = body.token`
    - Retourne l'objet user mis à jour (HTTP 200)

- [ ] **Task 6 — Tests unitaires Auth** (CA: 1.3.10)
  - [ ] Créer `apps/api/src/auth/auth.service.spec.ts`
  - [ ] Mocker `AuthRepository` (jest.fn())
  - [ ] Tester `register` : création tenant + user + retour JWT
  - [ ] Tester `login` : email inexistant → 401 ; password incorrect → 401 ; OK → retourne tokens
  - [ ] Tester `refresh` : token invalide → 401 ; token valide → retourne nouveau accessToken
  - [ ] Tester `logout` : invalide refresh_token en base
  - [ ] Vérifier coverage >80% : `vitest run --coverage`
  - [ ] Configurer Vitest dans `apps/api` si pas encore fait (fichier `vitest.config.ts`)

---

## Détails Techniques

### JWT Claims

```typescript
interface JwtPayload {
  sub: string; // userId (UUID)
  tenantId: string; // tenant UUID
  role: string; // 'admin' | 'manager' | 'viewer' (RBAC complet en Story 1.6)
  iat: number;
  exp: number;
}
```

### Format réponse API (à respecter strictement)

| Endpoint                     | Format attendu                                                |
| ---------------------------- | ------------------------------------------------------------- |
| `POST /auth/register`        | Objet direct `{ accessToken, refreshToken, user }` — HTTP 201 |
| `POST /auth/login`           | Objet direct `{ accessToken, refreshToken, user }` — HTTP 200 |
| `POST /auth/refresh`         | Objet direct `{ accessToken }` — HTTP 200                     |
| `POST /auth/logout`          | HTTP 204, corps vide                                          |
| `PATCH /users/me/push-token` | Objet direct (user mis à jour) — HTTP 200                     |

### Structure fichiers cibles

```
apps/api/src/
  auth/
    auth.module.ts
    auth.controller.ts
    auth.service.ts            ← PrismaService INTERDIT ici
    auth.repository.ts         ← PrismaService autorisé ici UNIQUEMENT
    auth.service.spec.ts
    strategies/
      jwt.strategy.ts
    dto/
      register.dto.ts
      login.dto.ts
      refresh.dto.ts
      push-token.dto.ts
  users/
    users.module.ts
    users.controller.ts
    users.service.ts           ← PrismaService INTERDIT ici
    users.repository.ts        ← PrismaService autorisé ici UNIQUEMENT
  common/
    decorators/
      public.decorator.ts
      current-user.decorator.ts
      current-tenant.decorator.ts
    guards/
      jwt-auth.guard.ts
      ws-auth.guard.ts         ← Nouveau (CA-1.3.9)
      ws-throttler.guard.ts    ← Nouveau (CA-1.3.9b)
    middleware/
      tenant-context.middleware.ts
```

---

## Dev Notes

- **Migration refresh_token** : si la colonne `refresh_token TEXT NULL` n'existe pas dans `users`, créer une migration Prisma (`prisma migrate dev --name add-refresh-token`). Ne pas ajouter la colonne manuellement.
- **bcrypt cost 12** : c'est un peu lent (~400ms) — prévu, c'est intentionnel pour la sécurité. Ne pas reduire.
- **ThrottlerStorageRedisService** : vérifier la compatibilité avec la version de `@nestjs/throttler` installée. En v5+, le package est `@nestjs-throttler-storage-redis`.
- **`prisma.$executeRaw` dans le middleware** : le middleware NestJS (`NestMiddleware`) peut injecter `PrismaService` dans son constructeur — c'est la **seule** exception à la règle repository. Documenter ce cas dans le commentaire du fichier.
- **Story 1.7** : peut être développée en parallèle (dépendances 1.1+1.2 uniquement). Ne pas attendre 1.3.

---

## Definition of Done

- [ ] Tous les CA cochés
- [ ] `pnpm test --filter=api` passe (vitest, >80% coverage sur auth.service.ts)
- [ ] `pnpm lint --filter=api` passe sans erreur
- [ ] `pnpm build --filter=api` passe sans erreur TypeScript
- [ ] Les 4 endpoints auth testés manuellement via curl / Insomnia
- [ ] `WsAuthGuard` et `WsThrottlerGuard` documentés dans `AGENTS.md`
- [ ] Aucun `PrismaService` importé hors des fichiers `*.repository.ts` (hors middleware)
- [ ] `@CurrentTenant()` utilisé partout (zéro `req.body.tenantId` ou `req.query.tenantId`)
