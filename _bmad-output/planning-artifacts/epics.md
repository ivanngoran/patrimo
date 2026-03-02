---
stepsCompleted: [1, 2]
lastStep: 2
status: "complete"
completedAt: "2026-02-23"
inputDocuments:
  - "_bmad-output/planning-artifacts/prd-patrimo-2026-02-18.md"
  - "_bmad-output/planning-artifacts/architecture.md"
  - "_bmad-output/planning-artifacts/ux-design-specification.md"
author: "John (PM)"
---

# Patrimo — Epics & User Stories

> **Note pour les agents IA** : Ce document est la référence d'implémentation. Chaque story contient les critères d'acceptation et les contraintes architecturales. Lire `AGENTS.md` à la racine du monorepo avant toute implémentation.

---

## Vue d'ensemble

| Epic | Titre | Priorité | Stories |
|------|-------|----------|---------|
| [Epic 1](#epic-1) | Fondation Technique & Infrastructure | P0 — Bloquant | 7 stories |
| [Epic 2](#epic-2) | Gestion des Assets (Registry JSONB + QR) | P0 — Cœur produit | 6 stories |
| [Epic 3](#epic-3) | Attributions & Mouvements | P0 — Traçabilité | 6 stories |
| [Epic 4](#epic-4) | BI Dashboards & Rapports | P0 — North Star | 5 stories |
| [Epic 5](#epic-5) | Application Mobile Offline-First | P0 — Différenciateur | 5 stories |
| [Epic 6](#epic-6) | Onboarding & Gestion Multi-Utilisateurs | P0 — Adoption | 5 stories |

**Total : 34 user stories**

**Séquence MVP recommandée** : Epic 1 → Stories 2.1+2.2+2.3 → Stories 3.1+3.2 → Stories 6.1+6.2 → Stories 4.1+4.2 → Compléter Epics 2-4 → Epic 5 → Compléter Epic 6

---

## <a name="epic-1"></a>Epic 1 — Fondation Technique & Infrastructure

**Objectif** : Mettre en place le monorepo Turborepo, le schéma de base de données avec RLS multi-tenancy, l'authentification JWT, et tous les patterns d'implémentation obligatoires. Aucune autre epic ne peut démarrer avant que les stories 1.1 à 1.4 soient terminées.

**Valeur métier** : Socle technique sur lequel repose 100% du produit. Chaque décision prise ici contraint toutes les codebases ultérieures.

**Critères de complétion Epic** :
- Monorepo opérationnel (`pnpm dev` démarre les 3 apps)
- PostgreSQL avec RLS actif, tenants isolés par défaut
- Auth JWT fonctionnel (login, refresh, logout)
- AGENTS.md + tests d'architecture actifs (CI bloquant)
- Prisma accessible uniquement via `*.repository.ts` (test CI vérifie)

---

### Story 1.1 — Initialisation Monorepo Turborepo

**En tant que** développeur,
**Je veux** initialiser le monorepo Patrimo avec Turborepo et pnpm,
**Afin que** l'équipe dispose d'une structure de projet cohérente supportant les 3 apps et 3 packages partagés.

**Critères d'acceptation** :
- [ ] CA-1.1.1 : Commande `npx create-turbo@latest patrimo --package-manager pnpm` exécutée avec succès
- [ ] CA-1.1.2 : Structure créée : `apps/web` (Next.js App Router), `apps/api` (NestJS), `apps/mobile` (Expo), `packages/db`, `packages/shared`, `packages/config`
- [ ] CA-1.1.3 : `pnpm install` réussit sans erreur
- [ ] CA-1.1.4 : `pnpm dev` depuis la racine démarre les 3 apps sans erreur
- [ ] CA-1.1.5 : TypeScript strict activé (`"strict": true`) dans tous les `tsconfig.json`
- [ ] CA-1.1.6 : ESLint + Prettier configurés via `packages/config` partagé
- [ ] CA-1.1.7 : `turbo.json` définit les pipelines `build`, `dev`, `test`, `lint` avec dépendances explicites
- [ ] CA-1.1.8 : `.env.example` créé à la racine avec toutes les variables requises documentées
- [ ] CA-1.1.9 : `docker-compose.yml` créé avec PostgreSQL et Redis pour le dev local
- [ ] CA-1.1.10 : Fichiers créés à la racine : `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md`

**Notes techniques** :
- `packages/shared` exporte uniquement via sous-chemins (`./assets`, `./sync`, `./types`, `./audit`, `./qr`) — jamais l'index général
- `packages/config` contient : `eslint-base.js`, `eslint-next.js`, `eslint-react-native.js`, `tsconfig-base.json`, `tailwind-base.ts`

---

### Story 1.2 — Schéma Prisma & Multi-Tenancy (RLS)

**En tant que** développeur,
**Je veux** définir le schéma Prisma complet avec Row-Level Security PostgreSQL,
**Afin que** chaque tenant soit isolé par défaut et qu'il soit impossible d'accéder aux données d'un autre tenant.

**Critères d'acceptation** :
- [ ] CA-1.2.1 : Tables créées : `tenants`, `users`, `assets`, `asset_movements`, `assignments`, `departments`, `locations`, `audit_logs`
- [ ] CA-1.2.1b : Colonne `expo_push_token TEXT NULL` sur la table `users` (nullable — absent si l'utilisateur n'a jamais ouvert l'app mobile)
- [ ] CA-1.2.2 : Chaque table métier possède `tenant_id UUID NOT NULL REFERENCES tenants(id)`
- [ ] CA-1.2.3 : RLS activé sur toutes les tables avec policy `USING (tenant_id = current_setting('app.current_tenant_id')::UUID)`
- [ ] CA-1.2.4 : Soft-delete : colonne `deleted_at TIMESTAMPTZ NULL` sur `assets`, `users`, `assignments`
- [ ] CA-1.2.5 : Prisma middleware global filtre `deleted_at IS NULL` automatiquement
- [ ] CA-1.2.6 : Indexes GIN créés sur `assets.properties` (JSONB), index B-tree sur `tenant_id`, `status`, `qr_code`
- [ ] CA-1.2.7 : `prisma migrate dev` s'exécute sans erreur, seed crée un tenant de test avec admin + 10 assets
- [ ] CA-1.2.8 : `PrismaService` exporté uniquement depuis `packages/db/index.ts`

**Contraintes architecturales** :
- ⚠️ `PrismaService` ne doit **jamais** être importé dans un `*.service.ts` — uniquement dans `*.repository.ts`
- ⚠️ Session pooling Azure obligatoire (le `SET` est perdu en transaction pooling PgBouncer)
- Prisma `$use()` middleware centralisé pour l'audit trail (`AuditLogEntry` de `@patrimo/shared/audit`)

---

### Story 1.3 — NestJS : Auth JWT + Tenant Middleware

**En tant que** développeur,
**Je veux** implémenter l'authentification JWT et le middleware de contexte tenant dans NestJS,
**Afin que** toutes les requêtes API soient authentifiées, liées à un tenant, avec contexte automatiquement injecté.

**Critères d'acceptation** :
- [ ] CA-1.3.1 : `POST /api/v1/auth/register` crée tenant + admin user (bcrypt cost 12)
- [ ] CA-1.3.2 : `POST /api/v1/auth/login` retourne `{ accessToken, refreshToken, user }` directement (HTTP 200, pas de wrapper `data`)
- [ ] CA-1.3.3 : `POST /api/v1/auth/refresh` retourne nouveau `accessToken`
- [ ] CA-1.3.4 : `POST /api/v1/auth/logout` invalide le refresh token
- [ ] CA-1.3.5 : `TenantContextMiddleware` exécute `SET app.current_tenant_id = $tenantId` via `prisma.$executeRaw` sur chaque requête
- [ ] CA-1.3.6 : `@AuthGuard()` appliqué globalement (opt-out explicite pour routes publiques)
- [ ] CA-1.3.7 : Decorators `@CurrentUser()` et `@CurrentTenant()` disponibles dans tous les controllers
- [ ] CA-1.3.8 : `@nestjs/throttler` : rate limiting HTTP 100 req/min/IP. `ThrottlerModule.forRootAsync` configuré avec `ThrottlerStorageRedisService` (Redis déjà présent)
- [ ] CA-1.3.9 : `WsAuthGuard` créé dans `apps/api/src/common/guards/ws-auth.guard.ts` et documenté dans AGENTS.md
- [ ] CA-1.3.9b : `WsThrottlerGuard` créé dans `apps/api/src/common/guards/ws-throttler.guard.ts` — étend `ThrottlerGuard`, override `getTracker()` pour clé `tenantId` (20 events/min/tenant) au lieu de l'IP par défaut
- [ ] CA-1.3.9c : `PATCH /api/v1/users/me/push-token` — enregistre ou met à jour `expo_push_token` de l'utilisateur connecté (body : `{ token: string }`, HTTP 200)
- [ ] CA-1.3.10 : Tests unitaires avec >80% coverage sur `auth.service.ts`

**Contraintes architecturales** :
- ⚠️ `tenant_id` **toujours** via `@CurrentTenant()` — jamais `req.body.tenantId` ou `req.query.tenantId`
- ⚠️ `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur toute gateway WebSocket — les deux guards, aucune exception
- JWT claims : `sub` (userId), `tenantId`, `role`

---

### Story 1.4 — Tests d'Architecture & CI/CD Pipeline

**En tant que** développeur,
**Je veux** configurer les tests d'architecture automatisés et le pipeline CI/CD,
**Afin qu'** aucun code en violation des règles architecturales ne puisse fusionner dans la branche principale.

**Critères d'acceptation** :
- [ ] CA-1.4.1 : `packages/db/__tests__/architecture.test.ts` vérifie qu'aucun `*.service.ts` ou `*.controller.ts` n'importe `PrismaService` directement
- [ ] CA-1.4.2 : Test vérifie que tout fichier `*.gateway.ts` importe `WsAuthGuard` **et** `WsThrottlerGuard`
- [ ] CA-1.4.3 : Test vérifie que tous imports de `@patrimo/shared` utilisent des sous-chemins
- [ ] CA-1.4.4 : `.github/workflows/ci.yml` exécute : lint → build → tests → tests architecture (bloquant)
- [ ] CA-1.4.5 : CI termine en <10 minutes (NFR-006)
- [ ] CA-1.4.6 : Vitest configuré pour `apps/api` et `apps/web`, Jest pour `apps/mobile`
- [ ] CA-1.4.7 : Coverage minimum 80% sur modules critiques (auth, assets, assignments)

---

### Story 1.5 — Next.js : Layout, Auth UI & Design System

**En tant que** développeur,
**Je veux** configurer Next.js App Router avec shadcn/ui, les layouts auth/dashboard, et TanStack Query,
**Afin que** l'équipe frontend dispose d'une base de développement cohérente.

**Critères d'acceptation** :
- [ ] CA-1.5.1 : shadcn/ui initialisé avec Tailwind CSS v4 via `packages/config/tailwind-base.ts`
- [ ] CA-1.5.2 : Pages `(auth)/login` et `(auth)/register` fonctionnelles (appel API réel)
- [ ] CA-1.5.3 : Layout `(dashboard)/layout.tsx` : sidebar + header + protection route (redirect si non auth)
- [ ] CA-1.5.4 : TanStack Query v5 configuré (`QueryClientProvider`, `api-client.ts` avec intercepteur JWT)
- [ ] CA-1.5.5 : Zustand stores `ui.store.ts` (modals, sidebar) et `filters.store.ts` créés
- [ ] CA-1.5.6 : Navigation dashboard : Assets, Attributions, Mouvements, Rapports, Alertes, Paramètres
- [ ] CA-1.5.7 : `api-client.ts` gère le refresh token automatiquement (intercepteur 401 → refresh → retry)
- [ ] CA-1.5.8 : Thème clair/sombre fonctionne (next-themes)

**Contraintes architecturales** :
- ⚠️ Jamais de données API dans Zustand — UI state uniquement
- ⚠️ Jamais de `fetch()` direct dans les composants — toujours via TanStack Query + `api-client.ts`

---

### Story 1.6 — NestJS : Module Users & RBAC

**En tant que** développeur,
**Je veux** implémenter le module users avec les 5 rôles RBAC enforced côté API,
**Afin que** les permissions soient vérifiées backend sur toutes les actions.

**Critères d'acceptation** :
- [ ] CA-1.6.1 : 5 rôles définis : `SUPER_ADMIN`, `ADMIN`, `MANAGER`, `USER`, `VIEWER`
- [ ] CA-1.6.2 : `RolesGuard` appliqué sur tous les controllers sécurisés
- [ ] CA-1.6.3 : `GET /api/v1/users` liste utilisateurs du tenant (Admin+ seulement)
- [ ] CA-1.6.4 : `POST /api/v1/users/invite` envoie email d'invitation (token unique, expire 7 jours)
- [ ] CA-1.6.5 : `POST /api/v1/users/accept-invite/:token` active le compte (nom + password)
- [ ] CA-1.6.6 : `PATCH /api/v1/users/:id/role` modifie le rôle (Super Admin uniquement)
- [ ] CA-1.6.7 : `DELETE /api/v1/users/:id` désactive immédiatement (soft delete + révocation JWT)
- [ ] CA-1.6.8 : Suite tests RBAC : chaque action refusée pour rôles non autorisés

**Notes techniques** :
- **Email provider : Resend** — `resend` npm + `@nestjs/mailer` configuré dans `apps/api/src/config/email.config.ts`
- `RESEND_API_KEY` stockée dans Azure Key Vault (jamais en dur)
- Template invitation : `packages/shared/src/email/invite-user.tsx` (React Email)
- From : `noreply@patrimo.app` (domaine vérifié dans dashboard Resend)

---

### Story 1.7 — Module Shared : Types, Zod Schemas & QR Utils

**En tant que** développeur,
**Je veux** définir tous les types TypeScript partagés, schémas Zod et utilitaires QR dans `packages/shared`,
**Afin que** web, api et mobile partagent les mêmes contrats sans duplication.

**Critères d'acceptation** :
- [ ] CA-1.7.1 : `@patrimo/shared/types` exporte : `ApiResponse<T>`, `PaginatedResponse<T>`, `ApiError`, `MV_LOCK_KEYS` (`{ overview: 1001, costs: 1002, assignments: 1003 }` — clés `pg_advisory_lock` pour les refreshs MV)
- [ ] CA-1.7.2 : `@patrimo/shared/audit` exporte `AuditLogEntry` (id, tenantId, userId, action, resourceType, resourceId, previousState, newState, ipAddress, userAgent, createdAt)
- [ ] CA-1.7.3 : `@patrimo/shared/assets` exporte schémas Zod par catégorie (Laptop, Vehicle, SoftwareLicense, Consumable)
- [ ] CA-1.7.4 : `@patrimo/shared/qr` exporte `generateQrCode(assetId: string): string` — retourne UUID sans tirets (code string, pas l'image). Rendu image géré côté API via `qrcode` npm
- [ ] CA-1.7.4b : **Libs QR à installer** : API → `qrcode` + `@types/qrcode` + `@react-pdf/renderer` ; Mobile → `react-native-qrcode-svg`
- [ ] CA-1.7.5 : `@patrimo/shared/sync` exporte `SyncPushSchema` (Zod), `WatermelonDBSchema`, `CONFLICT_STRATEGIES` par entité
- [ ] CA-1.7.6 : `package.json` de `packages/shared` définit les exports map avec sous-chemins
- [ ] CA-1.7.7 : Import `@patrimo/shared` (index général) provoque une erreur TypeScript

**Stratégies de conflit offline** :
```typescript
export const CONFLICT_STRATEGIES = {
  assets: 'SERVER_WINS',
  users: 'SERVER_WINS',
  asset_movements: 'APPEND_ONLY', // Ne jamais modifier, créer un nouveau
  assignments: 'SERVER_WINS',
} as const;
```

---

## <a name="epic-2"></a>Epic 2 — Gestion des Assets (Registry JSONB + QR Codes)

**Objectif** : Implémenter le CRUD complet des assets avec flexibilité JSONB, génération automatique de QR codes, recherche/filtrage avancé, et audit trail immuable.

**Valeur métier** : Amadou enregistre tous ses équipements dans un seul système avec propriétés flexibles et obtient un QR code imprimable per asset en <2 minutes. Fin des 5 fichiers Excel.

**Dépendances** : Epic 1 complétée (stories 1.1 à 1.4 obligatoires).

---

### Story 2.1 — API : Module Assets CRUD complet

**En tant que** gestionnaire patrimoine,
**Je veux** créer, lire, modifier et archiver des assets via l'API,
**Afin de** disposer d'un registre central de tous les équipements de mon entreprise.

**Critères d'acceptation** :
- [ ] CA-2.1.1 : `POST /api/v1/assets` → objet créé directement (HTTP 201, **pas** de wrapper `data`)
- [ ] CA-2.1.2 : `GET /api/v1/assets` → `{ data: [...], meta: { total, page, pageSize } }` (HTTP 200)
- [ ] CA-2.1.3 : `GET /api/v1/assets/:id` → `{ data: {...asset} }` ou `{ error: { code: 'ASSET_NOT_FOUND', statusCode: 404 } }`
- [ ] CA-2.1.4 : `PATCH /api/v1/assets/:id` → objet modifié directement (HTTP 200, **pas** de wrapper)
- [ ] CA-2.1.5 : `DELETE /api/v1/assets/:id` → soft delete (HTTP 204, corps vide)
- [ ] CA-2.1.6 : `GET /api/v1/assets/:id/history` → `{ data: [] }` timeline complète
- [ ] CA-2.1.7 : `GET /api/v1/assets/:id/qrcode?format=png|svg|pdf` → téléchargement PNG (défaut), SVG ou PDF A4. Generé via `qrcode` npm (PNG/SVG) + `@react-pdf/renderer` (PDF). Réponse <200ms.
- [ ] CA-2.1.8 : QR code string généré automatiquement à la création via `generateQrCode()` (`@patrimo/shared/qr`) — UUID v4 sans tirets stocké en BDD colonne `qr_code`
- [ ] CA-2.1.9 : Recherche texte libre sur `name`, `qr_code`, `properties` (index GIN)
- [ ] CA-2.1.10 : Filtres combinables : `category`, `status`, `departmentId`, `dateRange`, `valueRange`
- [ ] CA-2.1.11 : Pagination : `page` (1-based) + `pageSize` (défaut 20, max 100)
- [ ] CA-2.1.12 : `PrismaService` appelé uniquement via `assets.repository.ts`
- [ ] CA-2.1.13 : Audit trail via middleware centralisé `packages/db` (pas de log custom dans le module)

**Contraintes** :
- ⚠️ Format réponse différencié selon méthode HTTP — critique, cf. architecture
- Recherche assets <500ms (NFR-001), QR code généré <200ms

---

### Story 2.2 — Web UI : Liste & Recherche Assets

**En tant que** gestionnaire patrimoine,
**Je veux** consulter la liste de mes assets avec filtres et recherche temps réel,
**Afin de** trouver n'importe quel équipement en <30 secondes.

**Critères d'acceptation** :
- [ ] CA-2.2.1 : Page `/assets` : tableau paginé (20/page), colonnes Nom/Catégorie/Statut/Valeur/Attribution/Actions
- [ ] CA-2.2.2 : Barre de recherche texte libre (debounce 300ms, résultats <500ms)
- [ ] CA-2.2.3 : Filtres sidebar : Catégorie, Statut, Département, Plage dates, Plage valeur
- [ ] CA-2.2.4 : Filtres combinables (ET logique), persistés dans l'URL (partageables)
- [ ] CA-2.2.5 : Tri par : Nom, Date acquisition, Valeur, Statut
- [ ] CA-2.2.6 : Preview rapide hover/click (popover infos clés sans navigation)
- [ ] CA-2.2.7 : Actions rapides sur chaque ligne : Modifier, Supprimer, Voir QR, Attribuer
- [ ] CA-2.2.8 : Badges couleur statut : vert (Available), bleu (Assigned), orange (Maintenance), rouge (Lost/Stolen)
- [ ] CA-2.2.9 : État vide stylisé avec CTA "Ajouter votre premier asset"
- [ ] CA-2.2.10 : Données via TanStack Query (cache + invalidation après mutations)

---

### Story 2.3 — Web UI : Formulaire Création/Édition Asset (JSONB Dynamique)

**En tant que** gestionnaire patrimoine,
**Je veux** créer ou modifier un asset via un formulaire dynamique adapté au type d'équipement,
**Afin d'** enregistrer les propriétés spécifiques sans rigidité de schéma.

**Critères d'acceptation** :
- [ ] CA-2.3.1 : Page `/assets/new` : formulaire 2 étapes (Catégorie → Détails)
- [ ] CA-2.3.2 : Sélection catégorie change dynamiquement les champs JSONB (Laptop ≠ Véhicule ≠ Licence)
- [ ] CA-2.3.3 : Propriétés communes obligatoires : Nom, Catégorie, Date acquisition, Coût acquisition
- [ ] CA-2.3.4 : Upload photo (max 5, JPEG/PNG, compression auto <500KB côté client)
- [ ] CA-2.3.5 : Champs spécifiques par catégorie (Zod schemas de `@patrimo/shared/assets`) :
  - Laptop : marque, modèle, numéro série, processeur, RAM, stockage, OS
  - Véhicule : marque, modèle, immatriculation, VIN, carburant, kilométrage
  - Licence logiciel : éditeur, clé, date expiration, sièges, coût renouvellement
  - Consommable : fournisseur, quantité, unité, seuil réapprovisionnement
- [ ] CA-2.3.6 : Validation temps réel (React Hook Form + Zod)
- [ ] CA-2.3.7 : Soumission <1 seconde avec feedback visuel
- [ ] CA-2.3.8 : Après création → redirection fiche asset avec QR code visible
- [ ] CA-2.3.9 : Mode édition `/assets/:id/edit` pré-remplit le formulaire

---

### Story 2.4 — Fiche Asset & Téléchargement QR Code

**En tant que** gestionnaire patrimoine,
**Je veux** consulter la fiche complète d'un asset et télécharger son QR code,
**Afin de** disposer de toutes les informations et étiqueter physiquement l'équipement.

**Critères d'acceptation** :
- [ ] CA-2.4.1 : Page `/assets/:id` : photo, propriétés communes, JSONB, attribution actuelle, onglets
- [ ] CA-2.4.2 : QR code haute résolution avec téléchargement PNG 512px (`qrcode` npm), SVG vectoriel, ou PDF A4 (`@react-pdf/renderer` : QR centré + nom asset + `qr_code` string) — <200ms
- [ ] CA-2.4.3 : Onglets : Informations | Timeline | Documents
- [ ] CA-2.4.4 : Timeline : événements chronologiques (acquisition, attributions, modifications) avec acteur + date
- [ ] CA-2.4.5 : Section "Attribution actuelle" : nom employé, département, date, type (permanente/temporaire)
- [ ] CA-2.4.6 : Boutons actions : Modifier, Attribuer/Récupérer, Sortir du stock, Signaler problème

---

### Story 2.5 — Import CSV Bulk & Détection Doublons

**En tant que** gestionnaire patrimoine,
**Je veux** importer mes assets existants depuis CSV,
**Afin de** migrer rapidement depuis Excel sans saisie manuelle répétitive.

**Critères d'acceptation** :
- [ ] CA-2.5.1 : Template CSV téléchargeable avec colonnes et exemples
- [ ] CA-2.5.2 : `POST /api/v1/assets/bulk-import` : CSV max 100 assets, <5MB
- [ ] CA-2.5.3 : Validation ligne par ligne avant import (rapport d'erreurs)
- [ ] CA-2.5.4 : Détection doublons : alerte si `serial_number` ou nom identique déjà présent
- [ ] CA-2.5.5 : Résumé post-import : X créés, Y erreurs, Z doublons ignorés
- [ ] CA-2.5.6 : Import partiel possible (valides importés, invalides ignorés)
- [ ] CA-2.5.7 : Import 100 assets en <30 secondes
- [ ] CA-2.5.8 : Interface web : drag & drop CSV + aperçu 5 premières lignes avant confirmation

---

### Story 2.6 — Récupération Asset Archivé (30 jours)

**En tant qu'** administrateur,
**Je veux** récupérer un asset supprimé par erreur dans les 30 jours,
**Afin d'** éviter les pertes de données irréversibles.

**Critères d'acceptation** :
- [ ] CA-2.6.1 : `GET /api/v1/assets/archived` liste les assets soft-deleted (Admin+ uniquement)
- [ ] CA-2.6.2 : `POST /api/v1/assets/:id/restore` restaure l'asset (HTTP 200)
- [ ] CA-2.6.3 : Assets archivés depuis >30 jours purgés automatiquement (job GDPR)
- [ ] CA-2.6.4 : Page `/assets/archives` avec liste et bouton "Restaurer"
- [ ] CA-2.6.5 : Événement "Restauré" ajouté à la timeline

---

## <a name="epic-3"></a>Epic 3 — Attributions & Mouvements

**Objectif** : Système complet de traçabilité avec workflow attribution/récupération/transfert, gestion entrées/sorties de stock, timeline immuable APPEND_ONLY, alertes rappels attributions temporaires.

**Valeur métier** : Éliminer les vols et pertes d'équipements. KPI cible : 0 asset "disparu sans explication" après 3 mois d'usage.

**Dépendances** : Epic 1 (auth, RBAC) + Epic 2 (assets CRUD).

---

### Story 3.1 — API : Modules Assignments & Movements (APPEND_ONLY)

**En tant que** développeur,
**Je veux** implémenter les modules NestJS `assignments` et `movements` avec la règle APPEND_ONLY,
**Afin que** l'API supporte toutes les opérations de traçabilité sans jamais modifier un mouvement existant.

**Critères d'acceptation** :
- [ ] CA-3.1.1 : `POST /api/v1/assets/:id/assign` → HTTP 201, objet direct
- [ ] CA-3.1.2 : `POST /api/v1/assets/:id/return` → HTTP 201
- [ ] CA-3.1.3 : `POST /api/v1/assets/:id/transfer` → transfert atomique (transaction PostgreSQL) → HTTP 201
- [ ] CA-3.1.4 : `POST /api/v1/assets/:id/exit` → sortie avec raison obligatoire → HTTP 201
- [ ] CA-3.1.5 : `GET /api/v1/assets/:id/timeline` → `{ data: [] }` avec filtres par `type`
- [ ] CA-3.1.6 : `GET /api/v1/movements` → tous mouvements tenant (paginés, filtrés)
- [ ] CA-3.1.7 : Aucun endpoint PATCH/DELETE sur `asset_movements` (APPEND_ONLY strict)
- [ ] CA-3.1.8 : Impossible attribuer asset déjà attribué → erreur `ASSET_ALREADY_ASSIGNED`
- [ ] CA-3.1.9 : Attribution temporaire : champ `expectedReturnDate`, génère alerte J-7
- [ ] CA-3.1.10 : Retour état "Endommagé" → statut asset automatiquement `maintenance`
- [ ] CA-3.1.11 : Retour/sortie "Perdu/Volé" → email alerte admin immédiat
- [ ] CA-3.1.12 : `GET /api/v1/assignments/overdue` : attributions temporaires dépassées ou J-7

**Contraintes architecturales** :
- ⚠️ `asset_movements` = APPEND_ONLY — jamais de UPDATE/DELETE sur cette table
- Transfert = transaction atomique (rollback si une des 2 opérations échoue)

---

### Story 3.2 — Web UI : Workflow Attribution

**En tant que** gestionnaire patrimoine,
**Je veux** attribuer un asset via un workflow guidé,
**Afin de** créer une trace immuable et notifier automatiquement le bénéficiaire.

**Critères d'acceptation** :
- [ ] CA-3.2.1 : Modal "Attribuer" depuis liste assets et fiche asset
- [ ] CA-3.2.2 : Recherche employé/département avec autocomplete (min 2 caractères)
- [ ] CA-3.2.3 : Options : Attribution permanente ou temporaire (date retour si temporaire)
- [ ] CA-3.2.4 : Confirmation : "Asset X attribué à Y — notification envoyée"
- [ ] CA-3.2.5 : Asset non disponible → bouton grisé avec tooltip explicatif
- [ ] CA-3.2.6 : Workflow complet <30 secondes
- [ ] CA-3.2.7 : TanStack Query invalide cache `assets` et `assignments` après succès

---

### Story 3.3 — Web UI : Récupération & Transfert

**En tant que** gestionnaire patrimoine,
**Je veux** récupérer un asset attribué ou le transférer à un autre employé,
**Afin que** chaque changement de détenteur soit tracé sans trou dans la timeline.

**Critères d'acceptation** :
- [ ] CA-3.3.1 : Modal "Récupérer" : Raison (liste) + État retour (Bon/Endommagé/Perdu/Volé) + Notes
- [ ] CA-3.3.2 : État "Endommagé" → message "Asset passera en Maintenance"
- [ ] CA-3.3.3 : État "Perdu/Volé" → alerte rouge + confirmation double (irréversible)
- [ ] CA-3.3.4 : Modal "Transférer" : nouveau bénéficiaire + raison
- [ ] CA-3.3.5 : Transfert visible "De X vers Y" dans la timeline
- [ ] CA-3.3.6 : Les deux opérations complètes en <30 secondes

---

### Story 3.4 — Entrées & Sorties de Stock

**En tant que** gestionnaire patrimoine,
**Je veux** enregistrer les nouvelles acquisitions et les sorties définitives,
**Afin que** l'inventaire reflète en permanence la réalité physique du patrimoine.

**Critères d'acceptation** :
- [ ] CA-3.4.1 : Formulaire acquisition : source, fournisseur, date réception, upload facture
- [ ] CA-3.4.2 : Import CSV bulk acquisitions (<100 assets) avec détection doublons
- [ ] CA-3.4.3 : Transaction atomique bulk (tout ou rien)
- [ ] CA-3.4.4 : Sortie asset : raisons (Vente, Don, Casse, Recyclage, Perte, Vol) + document justificatif
- [ ] CA-3.4.5 : Statistiques sorties par raison dans la vue mouvements

---

### Story 3.5 — Vue Mouvements & Filtres Avancés

**En tant que** gestionnaire patrimoine,
**Je veux** consulter l'historique global de tous les mouvements,
**Afin de** conduire un audit ou retrouver n'importe quelle opération passée.

**Critères d'acceptation** :
- [ ] CA-3.5.1 : Page `/movements` : tableau paginé de tous les mouvements du tenant
- [ ] CA-3.5.2 : Colonnes : Date, Asset, Type mouvement, De/Vers, Acteur, Notes
- [ ] CA-3.5.3 : Filtres : Type, Période, Asset, Employé
- [ ] CA-3.5.4 : Export CSV/Excel de l'historique filtré
- [ ] CA-3.5.5 : Chaque ligne cliquable → fiche asset correspondante
- [ ] CA-3.5.6 : Badges couleur par type de mouvement

---

### Story 3.6 — Alertes Rappels & Notifications

**En tant que** gestionnaire patrimoine,
**Je veux** recevoir des alertes automatiques pour les attributions temporaires proches de la date de retour,
**Afin de** ne jamais oublier de récupérer un équipement prêté.

**Critères d'acceptation** :
- [ ] CA-3.6.1 : Job schedulé quotidien : attributions temporaires à J-7 et J-1
- [ ] CA-3.6.2 : Email au gestionnaire : "Asset X attribué à Y à retourner le [date]" — **toujours envoyé** (fallback garanti)
- [ ] CA-3.6.3 : Notification push mobile **si `expo_push_token` non null** sur l'utilisateur — silently skip sinon (pas d'erreur)
- [ ] CA-3.6.4 : Badge alerte dans la navigation web (count)
- [ ] CA-3.6.5 : Possibilité de "snooze" une alerte (24h)

**Notes techniques** :
- **Email provider : Resend** — même service que Story 1.6, module NestJS `EmailModule` injecté dans `assignments.service.ts`
- Template rappel : `packages/shared/src/email/assignment-reminder.tsx` (React Email)
- Job schedulé via `@nestjs/schedule` (`@Cron('0 8 * * *')` — 8h00 chaque matin)
- **Stratégie push (G4)** : email = fallback systématique. Push = conditionnel `if (user.expoPushToken)`. Utilisateur jamais connecté à l'app mobile → email uniquement, silently skip push.

---

## <a name="epic-4"></a>Epic 4 — BI Dashboards & Rapports

**Objectif** : Dashboards BI temps réel (Overview, Coûts, Attributions), mises à jour WebSocket, rapports exportables PDF/Excel/CSV. North Star Metric : répondre en <30 secondes à toute question direction.

**Valeur métier** : Rapport d'audit trimestriel en 10 minutes au lieu de 2 jours. "Combien de laptops HP ?" → réponse instantanée.

**Dépendances** : Epic 1 + Epic 2.

---

### Story 4.1 — API : Materialized Views & Module Analytics

**En tant que** développeur,
**Je veux** créer les materialized views PostgreSQL et l'API analytics,
**Afin que** les dashboards chargent en <2 secondes.

**Critères d'acceptation** :
- [ ] CA-4.1.1 : MV `mv_dashboard_overview` : total assets, valeur totale, distribution catégorie/statut/département
- [ ] CA-4.1.2 : MV `mv_costs_dashboard` : coûts par période, top assets par valeur, coûts par département
- [ ] CA-4.1.3 : MV `mv_assignments_dashboard` : taux attribution, top assignees, historique 30 jours
- [ ] CA-4.1.4 : Scheduler `mv-refresh.scheduler.ts` : refresh toutes les 5 min via `REFRESH MATERIALIZED VIEW CONCURRENTLY` (`@Cron('0 */5 * * * *')`)
- [ ] CA-4.1.4b : **Protection anti-overlap** : avant chaque refresh, `mv-refresh.service.ts` exécute `SELECT pg_try_advisory_xact_lock($key)` via `prisma.$queryRaw`. Si retourne `false` (refresh précédent encore en cours) → skip du cycle + `logger.warn('MV refresh skipped: lock not acquired')`. Lock PostgreSQL auto-relaché en fin de transaction. Clés de lock définies comme constantes dans `@patrimo/shared/types` : `MV_LOCK_KEYS = { overview: 1001, costs: 1002, assignments: 1003 }`
- [ ] CA-4.1.5 : `GET /api/v1/dashboards/overview`, `/costs`, `/assignments` — réponse <2s
- [ ] CA-4.1.6 : Redis cache sur chaque endpoint (TTL 5 minutes)
- [ ] CA-4.1.7 : Gateway WebSocket `dashboards.gateway.ts` avec `@UseGuards(WsAuthGuard, WsThrottlerGuard)` — les deux guards obligatoires
- [ ] CA-4.1.8 : Event `bi.refreshed` émis après chaque refresh des MV
- [ ] CA-4.1.9 : `dashboards.repository.ts` seul fichier accédant Prisma pour analytics

**Contraintes** :
- ⚠️ `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur la gateway — les deux guards, aucune exception
- Throttling : 20 events entrants/min/tenant (clé Redis : `ws_throttle:{tenantId}`) — events sortants (broadcast `bi.refreshed`) non concernés
- `REFRESH MATERIALIZED VIEW CONCURRENTLY` nécessite un index unique sur chaque MV — créer `UNIQUE INDEX` sur `tenant_id` + clé métier lors de la migration Prisma

---

### Story 4.2 — Web UI : Dashboard Overview (Page Accueil)

**En tant que** gestionnaire patrimoine,
**Je veux** voir un dashboard BI complet dès ma connexion,
**Afin de** connaître l'état de mon patrimoine en un coup d'œil.

**Critères d'acceptation** :
- [ ] CA-4.2.1 : 4 KPI cards : Total Assets, Valeur Patrimoine (€), % Attribués, Alertes Actives
- [ ] CA-4.2.2 : Donut chart "Distribution par catégorie" — cliquable (drill-down liste filtrée)
- [ ] CA-4.2.3 : Bar chart horizontal "Assets par statut" — rouge si Lost/Stolen > 0
- [ ] CA-4.2.4 : Bar chart vertical "Assets par département"
- [ ] CA-4.2.5 : Line chart "Timeline acquisitions" (6 derniers mois : nb + valeur €)
- [ ] CA-4.2.6 : Liste "5 Alertes Récentes" avec icônes couleur et action rapide
- [ ] CA-4.2.7 : Chargement complet <2 secondes (skeleton loaders pendant fetch)
- [ ] CA-4.2.8 : Mise à jour auto si event WebSocket `bi.refreshed` sans reload page
- [ ] CA-4.2.9 : Charts Tremor (sur Recharts) — thème shadcn/ui
- [ ] CA-4.2.10 : Responsive : KPI cards grille 2×2 sur mobile, ligne sur desktop

---

### Story 4.3 — Web UI : Dashboards Coûts & Attributions

**En tant que** gestionnaire patrimoine,
**Je veux** consulter des analyses détaillées des coûts et du taux d'utilisation,
**Afin de** piloter précisément les dépenses et optimiser l'usage des équipements.

**Critères d'acceptation** :
- [ ] CA-4.3.1 : Page `/dashboards/costs` : Line chart coûts (filtres année/trimestre/mois), Top 10 par valeur, Treemap par département
- [ ] CA-4.3.2 : Comparaison N vs N-1 sur le chart coûts
- [ ] CA-4.3.3 : Jauge "Budget vs Réalisé" (si budget configuré dans Settings)
- [ ] CA-4.3.4 : Page `/dashboards/assignments` : Gauge taux attribution, table par utilisateur, Stacked bar par département, timeline 30 jours
- [ ] CA-4.3.5 : Anomalie : user avec >10 assets flaggé ⚠️
- [ ] CA-4.3.6 : Filtres date persistés dans l'URL
- [ ] CA-4.3.7 : Export Excel depuis chaque dashboard (<5 secondes)

---

### Story 4.4 — Génération Rapports PDF & Excel

**En tant que** gestionnaire patrimoine,
**Je veux** générer des rapports professionnels exportables,
**Afin de** fournir des documents de qualité lors des audits ou réunions direction.

**Critères d'acceptation** :
- [ ] CA-4.4.1 : `POST /api/v1/reports/generate` : `{ template, filters, format }`
- [ ] CA-4.4.2 : 4 templates : `inventory`, `executive`, `budget`, `audit`
- [ ] CA-4.4.3 : PDF professionnel avec logo entreprise (configuré dans Settings)
- [ ] CA-4.4.4 : Rapport `audit` : hash SHA-256 intégré (intégrité vérifiable)
- [ ] CA-4.4.5 : Génération <10s pour <1000 assets, <30s pour >1000 assets
- [ ] CA-4.4.6 : `GET /api/v1/reports/:id/download` : URL pré-signée Azure Blob (expiration 1h)
- [ ] CA-4.4.7 : Page `/reports` : sélection template + filtres + historique 7 derniers rapports

---

### Story 4.5 — Alertes Intelligentes (IA Basique)

**En tant que** gestionnaire patrimoine,
**Je veux** recevoir des alertes automatiques sur les anomalies du patrimoine,
**Afin de** détecter achats redondants, stocks bas et expirations avant qu'ils ne coûtent de l'argent.

**Critères d'acceptation** :
- [ ] CA-4.5.1 : `RedundantPurchaseProcessor` : détecte serial number ou licence identique déjà présente
- [ ] CA-4.5.2 : `LowStockProcessor` : consommable sous `reorder_threshold` → alerte "Stock bas"
- [ ] CA-4.5.3 : `TheftDetectionProcessor` : asset "Perdu/Volé" → alerte admin immédiate
- [ ] CA-4.5.4 : Licence logiciel expirant dans <30 jours → alerte "Expiration imminente"
- [ ] CA-4.5.5 : `GET /api/v1/alerts` → alertes actives (paginées), `PATCH /api/v1/alerts/:id/acknowledge`
- [ ] CA-4.5.6 : Page `/alerts` avec filtres type/sévérité
- [ ] CA-4.5.7 : Badge rouge count alertes dans la sidebar
- [ ] CA-4.5.8 : Email récapitulatif quotidien si alertes non acquittées

**Notes techniques** :
- **Email provider : Resend** — template `packages/shared/src/email/alerts-digest.tsx` (React Email)
- Envoi quotidien 8h00 via `@Cron` dans `alerts.service.ts`
- Conditionnel : envoi uniquement si ≥1 alerte non acquittée pour le tenant

---

## <a name="epic-5"></a>Epic 5 — Application Mobile Offline-First

**Objectif** : Application Expo React Native avec WatermelonDB offline, scan QR caméra, vue "Mes Équipements", signalement problèmes, et synchronisation bidirectionnelle.

**Valeur métier** : L'agent de terrain travaille offline, scan les QR codes sur le terrain, tout synchronise au retour. Différenciateur #1 vs Odoo/SAP (pas offline).

**Dépendances** : Epic 1 (auth API) + Epic 2 (assets API) + Story 1.7 (shared sync schema).

---

### Story 5.1 — Setup Expo & Authentification Mobile

**En tant que** développeur,
**Je veux** configurer l'application Expo avec navigation, auth, et WatermelonDB,
**Afin que** la base mobile soit prête pour les features métier.

**Critères d'acceptation** :
- [ ] CA-5.1.1 : Expo SDK 52+ avec `expo-router` (navigation par fichiers)
- [ ] CA-5.1.2 : Structure routes : `(auth)/login`, `(tabs)/index`, `(tabs)/assets`, `(tabs)/scan`, `(tabs)/my-equipment`
- [ ] CA-5.1.3 : WatermelonDB initialisé avec schéma importé depuis `@patrimo/shared/sync` (jamais défini localement)
- [ ] CA-5.1.4 : Login → `POST /api/v1/auth/login` → stockage token sécurisé (`expo-secure-store`)
- [ ] CA-5.1.5 : Refresh token automatique (intercepteur 401)
- [ ] CA-5.1.6 : Cold start <3 secondes (données WatermelonDB locales immédiates)
- [ ] CA-5.1.7 : Sentry SDK mobile configuré
- [ ] CA-5.1.8 : `apps/mobile/database/schema.ts` importe depuis `@patrimo/shared/sync` — lint error si import local
- [ ] CA-5.1.9 : Au premier lancement post-login : demande permission notifications (`expo-notifications`), enregistrement token Expo Push via `PATCH /api/v1/users/me/push-token`. Si permission refusée → continuer sans push (email seul)

**Contrainte** :
- ⚠️ Schéma WatermelonDB défini dans `packages/shared/sync/watermelon.schema.ts` — jamais redéfini dans `apps/mobile`
- `expo_push_token` stocké en BDD (`users.expo_push_token TEXT NULL`) — absent si jamais connecté à l'app ou permission refusée

---

### Story 5.2 — Synchronisation Offline Bidirectionnelle

**En tant que** gestionnaire terrain,
**Je veux** que les données se synchronisent automatiquement quand internet est rétabli,
**Afin de** travailler offline en toute confiance.

**Critères d'acceptation** :
- [ ] CA-5.2.1 : `POST /api/v1/sync/push` : accepte payload WatermelonDB (`SyncPushSchema` Zod)
- [ ] CA-5.2.2 : `GET /api/v1/sync/pull?lastPulledAt=...` : changements depuis dernière sync
- [ ] CA-5.2.3 : Sync déclenchée : retour premier plan, reconnexion réseau, pull-to-refresh
- [ ] CA-5.2.4 : <100 changements synchronisés en <5 secondes
- [ ] CA-5.2.5 : Stratégies de conflit respectées : `assets` → SERVER_WINS, `asset_movements` → APPEND_ONLY
- [ ] CA-5.2.6 : Event `sync.completed` émis par l'API après traitement
- [ ] CA-5.2.7 : Indicateur visuel sync en cours (spinner discret)
- [ ] CA-5.2.8 : Erreur réseau : retry exponentiel (3 tentatives : 5s / 15s / 30s)

---

### Story 5.3 — Scanner QR Code (Caméra Native)

**En tant que** gestionnaire terrain,
**Je veux** scanner le QR code d'un équipement avec ma caméra,
**Afin d'** identifier n'importe quel asset en <2 secondes, même sans connexion.

**Critères d'acceptation** :
- [ ] CA-5.3.1 : Onglet "Scanner" avec caméra active et overlay guide (cadre centrage)
- [ ] CA-5.3.2 : Détection QR en <2 secondes (bonne luminosité)
- [ ] CA-5.3.3 : Vibration haptic au scan réussi (`expo-haptics`)
- [ ] CA-5.3.4 : Offline : lookup WatermelonDB local → fiche immédiate
- [ ] CA-5.3.5 : Online : refresh API si asset non trouvé localement
- [ ] CA-5.3.6 : QR invalide → "QR code non reconnu"
- [ ] CA-5.3.7 : Fiche post-scan : photo, propriétés clés, statut, attribution, actions rapides (Attribuer/Récupérer/Signaler)

**Note** : `qr-scanner-mobile.tsx` (caméra) ≠ `qr-scanner-web.tsx` (USB focus) — même endpoint `/api/v1/assets/:qrCode`

---

### Story 5.4 — Ajout Rapide Asset Mobile

**En tant que** gestionnaire terrain,
**Je veux** ajouter un nouvel asset depuis mon téléphone pendant un inventaire,
**Afin de** ne pas interrompre le travail terrain.

**Critères d'acceptation** :
- [ ] CA-5.4.1 : Bouton FAB (+) → formulaire création minimaliste
- [ ] CA-5.4.2 : Étapes : Photo → Catégorie → Nom + propriétés essentielles → Submit
- [ ] CA-5.4.3 : Photo compressée auto (<500KB via `expo-image-manipulator`)
- [ ] CA-5.4.4 : Scan code-barres fabricant pour auto-fill (`expo-barcode-scanner`)
- [ ] CA-5.4.5 : Workflow <1 minute
- [ ] CA-5.4.6 : Offline : sauvegardé WatermelonDB local, synced quand online
- [ ] CA-5.4.7 : QR code visible après création (partageable email/WhatsApp)
- [ ] CA-5.4.8 : Feedback clair si offline : "Asset créé localement — sync en attente"

---

### Story 5.5 — Vue "Mes Équipements" & Signalement Problèmes

**En tant qu'** employé,
**Je veux** voir mes équipements attribués et signaler rapidement un problème,
**Afin de** responsabiliser chaque utilisateur et accélérer les interventions.

**Critères d'acceptation** :
- [ ] CA-5.5.1 : Onglet "Mes Équipements" : liste assets attribués à l'utilisateur connecté
- [ ] CA-5.5.2 : Chaque asset : photo, nom, catégorie, date attribution, bouton "Signaler"
- [ ] CA-5.5.3 : Cache local WatermelonDB → chargement <1 seconde
- [ ] CA-5.5.4 : Pull-to-refresh déclenche sync
- [ ] CA-5.5.5 : Modal "Signaler Problème" : type (Panne/Casse/Perte/Autre) + description + photo optionnelle
- [ ] CA-5.5.6 : Signalement <30 secondes (formulaire minimaliste)
- [ ] CA-5.5.7 : Offline : signalement sauvegardé localement, envoyé à la sync
- [ ] CA-5.5.8 : Statut asset → "Maintenance" + notification gestionnaire (email Resend **toujours** + push si token présent)
- [ ] CA-5.5.9 : Notification push si statut de son asset change (`expo-notifications`) — uniquement si `expo_push_token` non null sur le destinataire. Email = fallback systématique.

---

## <a name="epic-6"></a>Epic 6 — Onboarding & Gestion Multi-Utilisateurs

**Objectif** : Workflow onboarding guidé 6 étapes (Time-to-Value <30 min) + système gestion multi-utilisateurs RBAC complet.

**Valeur métier** : 80% des nouveaux utilisateurs doivent voir leur premier dashboard en <30 minutes. KPI adoption critique pour réduire le churn.

**Dépendances** : Epic 1 (auth, RBAC) + Epic 2 (assets CRUD).

---

### Story 6.1 — API : Module Tenants & Invitations

**En tant que** développeur,
**Je veux** implémenter le module tenants et le système d'invitation email,
**Afin que** chaque entreprise ait son espace isolé et puisse inviter des collaborateurs.

**Critères d'acceptation** :
- [ ] CA-6.1.1 : `POST /api/v1/tenants` crée tenant + Super Admin (appelé à la registration)
- [ ] CA-6.1.2 : `GET /api/v1/tenants/me` infos tenant courant
- [ ] CA-6.1.3 : `PATCH /api/v1/tenants/me` : nom, logo URL, settings (Super Admin uniquement)
- [ ] CA-6.1.4 : `POST /api/v1/users/invite` : email + token unique (expiration 7 jours)
- [ ] CA-6.1.5 : `GET /api/v1/users/invite/:token` : valide token + retourne infos invitation
- [ ] CA-6.1.6 : `POST /api/v1/users/accept-invite/:token` : active compte (nom + password)
- [ ] CA-6.1.7 : CRUD `departments` et `locations` sous `/api/v1/tenants/me/`
- [ ] CA-6.1.8 : Tests d'intégration : impossible accéder données d'un autre tenant

**Notes techniques** :
- **Email provider : Resend** — `EmailModule` global (forRoot dans `app.module.ts`), injecté dans `tenants.service.ts` et `users.service.ts`
- Templates emails (React Email dans `packages/shared/src/email/`) :
  - `invite-user.tsx` — invitation collaborateur (lien accept-invite, expiration 7j)
  - `welcome.tsx` — confirmation compte activé
- `RESEND_API_KEY` via `ConfigService` → Azure Key Vault
- En développement local : Resend fournit un mode sandbox (emails loggés, non envoyés)

---

### Story 6.2 — Workflow Onboarding Guidé (6 Étapes)

**En tant que** nouveau utilisateur,
**Je veux** être guidé pas à pas de la création de compte jusqu'au premier dashboard,
**Afin de** comprendre la valeur de Patrimo en <30 minutes sans aide externe.

**Critères d'acceptation** :
- [ ] CA-6.2.1 : Après registration → redirection automatique `/onboarding`
- [ ] CA-6.2.2 : Progress bar (Étape X/6) persistée en base (reprise après fermeture)
- [ ] CA-6.2.3 : **Étape 1** — Structure organisationnelle : départements + localisations (templates par industrie, skippable)
- [ ] CA-6.2.4 : **Étape 2** — Inviter équipe : emails + rôles, envoi bulk (skippable)
- [ ] CA-6.2.5 : **Étape 3** — Types d'assets : sélection catégories (≥1 obligatoire, configure templates JSONB)
- [ ] CA-6.2.6 : **Étape 4** — Premiers assets : minimum 5 (manuel OU CSV OU scan mobile) — non skippable
- [ ] CA-6.2.7 : **Étape 5** — "Moment Aha !" : dashboard BI généré avec animation célébration 🎉, KPIs visibles
- [ ] CA-6.2.8 : **Étape 6** — Configuration optionnelle : logo, notifications, alertes (skippable)
- [ ] CA-6.2.9 : Time-to-Value médian <30 minutes (tracking event `onboarding.completed`)
- [ ] CA-6.2.10 : Responsive mobile : onboarding utilisable depuis smartphone
- [ ] CA-6.2.11 : Skip disponible sur étapes 1, 2, 6 — non skippable sur 3, 4

---

### Story 6.3 — Interface Gestion Utilisateurs (Admin)

**En tant qu'** administrateur,
**Je veux** gérer les utilisateurs de mon organisation,
**Afin de** contrôler qui a accès à quoi dans Patrimo.

**Critères d'acceptation** :
- [ ] CA-6.3.1 : Page `/settings/users` : tableau (Nom, Email, Rôle, Statut, Dernière connexion)
- [ ] CA-6.3.2 : Modal "Inviter" : email + rôle + département + message perso
- [ ] CA-6.3.3 : Liste "Invitations en attente" avec renvoi ou annulation possible
- [ ] CA-6.3.4 : Modifier rôle inline (dropdown, Super Admin uniquement)
- [ ] CA-6.3.5 : Désactiver/Réactiver utilisateur (révocation JWT immédiate)
- [ ] CA-6.3.6 : Un utilisateur ne peut pas modifier son propre rôle
- [ ] CA-6.3.7 : Super Admin non supprimable (protection)

---

### Story 6.4 — Paramètres Tenant & Branding

**En tant que** Super Admin,
**Je veux** personnaliser les paramètres de mon espace Patrimo,
**Afin que** les rapports soient aux couleurs de mon entreprise.

**Critères d'acceptation** :
- [ ] CA-6.4.1 : Page `/settings/general` : nom entreprise, logo (PNG/SVG <1MB), secteur, pays
- [ ] CA-6.4.2 : Logo stocké Azure Blob Storage, URL persistée sur le tenant
- [ ] CA-6.4.3 : Logo affiché dans les rapports PDF générés (Epic 4)
- [ ] CA-6.4.4 : Page `/settings/notifications` : préférences par rôle (email, push)
- [ ] CA-6.4.5 : Page `/settings/alerts` : seuils (stock bas, jours avant expiration, rappels retour)
- [ ] CA-6.4.6 : Page `/settings/departments` : CRUD départements et localisations

---

### Story 6.5 — Profil Utilisateur & Préférences GDPR

**En tant qu'** utilisateur connecté,
**Je veux** gérer mon profil, mes préférences, et exercer mes droits GDPR,
**Afin de** contrôler mon expérience et mes données personnelles.

**Critères d'acceptation** :
- [ ] CA-6.5.1 : Page `/settings/profile` : modifier prénom, nom, photo de profil
- [ ] CA-6.5.2 : Modifier mot de passe (ancien requis + confirmation)
- [ ] CA-6.5.3 : Préférences notifications personnelles (récapitulatif quotidien, alertes urgentes)
- [ ] CA-6.5.4 : "Sessions actives" : appareils connectés avec révocation possible
- [ ] CA-6.5.5 : Export données personnelles (GDPR, format JSON)
- [ ] CA-6.5.6 : `DELETE /api/v1/users/me` : suppression compte (soft delete + procédure purge GDPR)

---

## Annexe — Matrice de Dépendances

```
Epic 1 (Fondation) ──┬──► Epic 2 (Assets)
                     │         │
                     │         ├──► Epic 3 (Mouvements)
                     │         │         │
                     │         │         └──► Epic 4 (BI)
                     │         │
                     │         └──► Epic 5 (Mobile)
                     │
                     └──► Epic 6 (Onboarding) ← dépend aussi Epic 2
```

---

## Annexe — Contraintes Architecturales Globales

> Ces règles s'appliquent à **toutes** les stories. Violations détectées par CI (bloquant).

| Règle | Description |
|-------|-------------|
| **Repository Pattern** | `PrismaService` uniquement dans `*.repository.ts` — jamais dans `*.service.ts` |
| **Tenant Context** | Via `@CurrentTenant()` decorator — jamais `req.body.tenantId` |
| **RLS Double Couche** | SET PostgreSQL + filtre applicatif `tenantId` sur chaque query Prisma |
| **Format Réponse API** | GET → `{ data, meta? }`, POST/PATCH → objet direct, DELETE → 204 vide |
| **Soft Delete** | `deleted_at` sur toutes tables — jamais de DELETE physique sauf job GDPR |
| **Audit Trail** | Middleware centralisé `packages/db` + interface `AuditLogEntry` de `@patrimo/shared/audit` |
| **WsAuthGuard + WsThrottlerGuard** | `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur toute gateway WebSocket — 20 events entrants/min/tenant, clé Redis `ws_throttle:{tenantId}` |
| **Offline Sync** | Schéma WatermelonDB dans `packages/shared/sync` — jamais dans `apps/mobile` |
| **Imports Shared** | `@patrimo/shared/[domain]` uniquement — index général interdit |
| **Tests Architecture** | CI bloquant si violation (`packages/db/__tests__/architecture.test.ts`) |
| **Email transactionnel** | **Resend** (`resend` + `@nestjs/mailer`) — templates React Email dans `packages/shared/src/email/` — `RESEND_API_KEY` via Azure Key Vault |
| **QR code** | Génération code string : `@patrimo/shared/qr`. Rendu image API : `qrcode` npm (PNG/SVG) + `@react-pdf/renderer` (PDF). Affichage mobile : `react-native-qrcode-svg`. Jamais de rendu image dans `packages/shared` |
