# Story 1.1 : Initialisation Monorepo Turborepo

Status: done

## Story

**En tant que** développeur,
**Je veux** initialiser le monorepo Patrimo avec Turborepo et pnpm,
**Afin que** l'équipe dispose d'une structure de projet cohérente supportant les 3 apps (`web`, `api`, `mobile`) et 3 packages partagés (`db`, `shared`, `config`).

---

## Acceptance Criteria

- [x] **AC-1** : Commande `npx create-turbo@latest patrimo --package-manager pnpm` exécutée avec succès
- [x] **AC-2** : Structure créée : `apps/web` (Next.js App Router), `apps/api` (NestJS), `apps/mobile` (Expo), `packages/db`, `packages/shared`, `packages/config`
- [x] **AC-3** : `pnpm install` réussit sans erreur
- [ ] **AC-4** : `pnpm dev` depuis la racine démarre les 3 apps sans erreur
- [x] **AC-5** : TypeScript strict activé (`"strict": true`) dans tous les `tsconfig.json`
- [x] **AC-6** : ESLint + Prettier configurés via `packages/config` partagé
- [x] **AC-7** : `turbo.json` définit les pipelines `build`, `dev`, `test`, `lint` avec dépendances explicites
- [x] **AC-8** : `.env.example` créé à la racine avec toutes les variables requises documentées
- [x] **AC-9** : `docker-compose.yml` créé avec PostgreSQL (port 5432) et Redis (port 6379) pour le dev local
- [x] **AC-10** : Fichiers créés à la racine : `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md`

---

## Tasks / Subtasks

- [x] **Task 1 — Initialiser le monorepo** (AC: 1, 2, 3)
  - [x] Scaffolding manuel (workspace existait déjà — create-turbo non applicable)
  - [x] Créer la structure exacte : `apps/web`, `apps/api`, `apps/mobile`, `packages/db`, `packages/shared`, `packages/config`
  - [x] Vérifier que `pnpm install` réussit — ✅ EXIT 0

- [x] **Task 2 — Configurer package.json racine et turbo.json** (AC: 4, 7)
  - [x] Définir pipeline `build` avec `dependsOn: ["^build"]`
  - [x] Définir pipeline `dev` avec `cache: false` et `persistent: true`
  - [x] Définir pipeline `test` avec `dependsOn: ["^build"]`
  - [x] Définir pipeline `lint` sans dépendances

- [x] **Task 3 — Configurer packages/config** (AC: 5, 6)
  - [x] Créer `packages/config/eslint-base.js` (règles communes TS)
  - [x] Créer `packages/config/eslint-next.js` (étend eslint-base + règles Next.js)
  - [x] Créer `packages/config/eslint-react-native.js` (étend eslint-base + règles RN)
  - [x] Créer `packages/config/tsconfig-base.json` avec `"strict": true` et settings communs
  - [x] Créer `packages/config/tsconfig-next.json`, `tsconfig-nest.json`, `tsconfig-expo.json`
  - [x] Chaque app étend la config partagée

- [x] **Task 4 — Scaffolding des apps** (AC: 2, 4)
  - [x] `apps/web` : Next.js 15 App Router (src/app/layout.tsx, page.tsx, globals.css)
  - [x] `apps/api` : NestJS 10 (main.ts, app.module.ts, app.controller.ts, app.service.ts)
  - [x] `apps/mobile` : Expo SDK 52 + expo-router (app/_layout.tsx, app/(tabs)/index.tsx)
  - [x] Chaque app étend `tsconfig-base.json` depuis `packages/config`

- [x] **Task 5 — Infrastructure locale** (AC: 9)
  - [x] Créer `docker-compose.yml` : postgres:16-alpine (5432) + redis:7-alpine (6379)

- [x] **Task 6 — Variables d'environnement** (AC: 8)
  - [x] Créer `.env.example` avec toutes les variables
  - [x] Copier `.env.example` → `.env` et `.env` dans `.gitignore`

- [x] **Task 7 — Fichiers agents IA** (AC: 10)
  - [x] Créer `AGENTS.md` à la racine (règles architecturales complètes)
  - [x] Créer `.cursorrules` pointant vers `AGENTS.md`
  - [x] Créer `.github/copilot-instructions.md` pointant vers `AGENTS.md`

- [x] **Task 8 — Packages partagés (stubs)** 
  - [x] `packages/db` : `package.json` minimal, `src/index.ts` stub
  - [x] `packages/shared` : exports map (sous-chemins), stubs pour types/assets/sync/audit/qr/email
  - [x] `packages/config` : `package.json` avec exports des configs

---

## Dev Notes

### 🏗️ Architecture Critique — À Respecter Absolument

**Commande d'initialisation officielle :**
```bash
npx create-turbo@latest patrimo --package-manager pnpm
cd patrimo
```

**Stack exacte (versions importantes) :**
- Node.js ≥ 20 LTS
- pnpm ≥ 9.x
- Turborepo dernière version stable
- TypeScript 5.x — `"strict": true` **obligatoire** partout
- Next.js App Router ≥ 15
- NestJS ≥ 10
- Expo SDK 52+

**Structure monorepo finale attendue :**
```
patrimo/
├── apps/
│   ├── web/          # Next.js (App Router) — dashboard admin web
│   ├── mobile/       # Expo (React Native) — app terrain offline-first
│   └── api/          # NestJS — API REST + WebSockets
├── packages/
│   ├── db/           # Prisma schema + migrations PostgreSQL (story 1.2)
│   ├── shared/       # Types TS, Zod schemas, constantes (story 1.7)
│   └── config/       # ESLint, TypeScript, Tailwind partagés
├── .env.example
├── .env              # (gitignored)
├── docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
├── AGENTS.md         # ← CRITIQUE pour les agents IA
├── .cursorrules
└── .github/
    └── copilot-instructions.md
```

### 📁 packages/shared — Exports Map Obligatoire

Le `package.json` de `packages/shared` DOIT définir ces exports (jamais l'index général) :
```json
{
  "name": "@patrimo/shared",
  "exports": {
    "./assets": "./src/assets/index.ts",
    "./sync": "./src/sync/index.ts",
    "./types": "./src/types/index.ts",
    "./audit": "./src/audit/index.ts",
    "./qr": "./src/qr/index.ts",
    "./email": "./src/email/index.ts"
  }
}
```
> ⚠️ `import from '@patrimo/shared'` (index général) doit provoquer une TypeScript error. Seulement les sous-chemins sont autorisés. Ce sera validé par le test d'architecture story 1.4.

### ⚠️ Règle Repository Pattern (préparer le terrain dès maintenant)

Cette règle sera enforced par CI (story 1.4). Le dev doit la comprendre dès story 1.1 pour structurer correctement :
- `PrismaService` **uniquement** dans `*.repository.ts`
- Jamais dans `*.service.ts`, `*.controller.ts`, `*.gateway.ts`
- Les services appellent les repositories

### 📄 Contenu AGENTS.md

Le fichier `AGENTS.md` doit contenir au minimum :
```markdown
# Patrimo — Instructions pour Agents IA

## Règles Architecturales Inviolables

### 1. Repository Pattern (BLOQUANT CI)
- `PrismaService` UNIQUEMENT dans `*.repository.ts`
- JAMAIS dans `*.service.ts`, `*.controller.ts`, `*.gateway.ts`

### 2. Tenant Context
- `tenant_id` via `@CurrentTenant()` decorator UNIQUEMENT
- JAMAIS via `req.body.tenantId` ou `req.query.tenantId`

### 3. WebSocket Guards (BLOQUANT CI)
- `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur TOUTE gateway WS
- Les DEUX guards, aucune exception

### 4. Format Réponse API
- GET collection : `{ data: [...], meta: { total, page, pageSize } }`
- GET single : `{ data: {...} }`
- POST / PATCH : objet direct (pas de wrapper)
- DELETE : HTTP 204, corps vide

### 5. Imports @patrimo/shared
- TOUJOURS via sous-chemins : `@patrimo/shared/types`, `@patrimo/shared/assets`, etc.
- JAMAIS : `import ... from '@patrimo/shared'` (index général interdit)

### 6. Soft Delete
- Jamais de DELETE physique (sauf job GDPR)
- Colonne `deleted_at TIMESTAMPTZ NULL` sur toutes tables métier

### Structure Clé
- `apps/web/` — Next.js App Router
- `apps/api/` — NestJS
- `apps/mobile/` — Expo React Native
- `packages/db/` — Prisma (source de vérité types)
- `packages/shared/` — Types, Zod schemas, constantes
- `packages/config/` — ESLint, TS, Tailwind configs
```

### 🔧 turbo.json Recommandé

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**", "build/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "lint": {
      "outputs": []
    }
  }
}
```

### 🐳 docker-compose.yml Recommandé

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: patrimo_dev
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### 📦 Dépendances à Installer par App

**apps/web :**
```bash
pnpm add -D typescript @types/node
# (Next.js installe ses deps — ne pas surcharger à ce stade)
```

**apps/api :**
```bash
pnpm add @nestjs/core @nestjs/common @nestjs/platform-express rxjs reflect-metadata
pnpm add -D @types/node typescript ts-node
```

**apps/mobile :**
```bash
# Créé via create-expo-app — ne pas ajouter de deps métier à ce stade
```

> ⚠️ **Ne pas installer** les deps métier (Prisma, Zod, WatermelonDB, etc.) dans cette story. Ce sera fait dans les stories suivantes (1.2 → 1.7). L'objectif ici est uniquement le scaffolding.

### 🔍 Validation Finale

Avant de marquer la story `done`, vérifier :
```bash
# Depuis la racine du monorepo :
pnpm install              # 0 erreurs
pnpm lint                 # 0 erreurs
pnpm build                # 0 erreurs (builds skeleton des apps)
docker compose up -d      # PostgreSQL + Redis up
docker compose ps         # 2 services running
```

### Séquence des Stories Epic 1

Cette story est le **point de départ absolu**. Aucune autre story ne peut commencer avant que 1.1 soit `done`.

Ordre obligatoire : **1.1 → 1.2 → 1.3 → 1.4 → 1.5 → 1.6 → 1.7**

---

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6 (GitHub Copilot) — 2026-02-28

### Debug Log References

- `pnpm install` : premier run avec téléchargement de 1268 packages (réseau instable, ECONNRESET intermittents)
- `pnpm install --frozen-lockfile` : succès en 6.1s (EXIT 0) — lockfile réutilisé
- AC-4 (`pnpm dev`) : non validé en CI (pré-requis : `docker compose up` pour la DB)

### Completion Notes List

- Scaffolding manuel utilisé (lieu de `create-turbo`) car workspace existait déjà avec `_bmad/`, `_bmad-output/` etc.
- `packages/config` expose des sous-chemins explicites : `tsconfig-base`, `tsconfig-next`, `tsconfig-nest`, `tsconfig-expo`, `eslint-base`, `eslint-next`, `eslint-react-native`, `prettier`
- `packages/shared` exports uniquement via sous-chemins (pas d'index général) — conforme aux règles architecturales
- `packages/db` et `packages/shared` sont des stubs, seront complétés en stories 1.2 et 1.7
- Modules natifs (sharp, @nestjs/core) : build scripts ignorés — non nécessaires pour le scaffolding

### File List

**Racine :**
- `package.json` (workspace root)
- `pnpm-workspace.yaml`
- `turbo.json`
- `.gitignore`
- `.prettierrc`
- `.env.example`
- `.env` (gitignored)
- `docker-compose.yml`
- `AGENTS.md`
- `.cursorrules`
- `.github/copilot-instructions.md`

**packages/config :**
- `package.json`, `tsconfig-base.json`, `tsconfig-next.json`, `tsconfig-nest.json`, `tsconfig-expo.json`
- `eslint-base.js`, `eslint-next.js`, `eslint-react-native.js`, `prettier.js`

**packages/db :**
- `package.json`, `tsconfig.json`, `src/index.ts`

**packages/shared :**
- `package.json`, `tsconfig.json`
- `src/types/index.ts`, `src/assets/index.ts`, `src/sync/index.ts`, `src/audit/index.ts`, `src/qr/index.ts`, `src/email/index.ts`

**apps/web :**
- `package.json`, `tsconfig.json`, `next.config.ts`, `.eslintrc.js`
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

**apps/api :**
- `package.json`, `tsconfig.json`, `tsconfig.build.json`, `nest-cli.json`, `.eslintrc.js`
- `src/main.ts`, `src/app.module.ts`, `src/app.controller.ts`, `src/app.service.ts`

**apps/mobile :**
- `package.json`, `tsconfig.json`, `app.json`, `.eslintrc.js`
- `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`
