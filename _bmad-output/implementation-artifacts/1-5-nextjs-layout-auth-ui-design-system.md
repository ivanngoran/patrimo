# Story 1.5 : Next.js — Layout, Auth UI & Design System

Status: review

## Story

**En tant que** développeur,
**Je veux** configurer Next.js App Router avec shadcn/ui, les layouts auth/dashboard, et TanStack Query,
**Afin que** l'équipe frontend dispose d'une base de développement cohérente.

---

## Acceptance Criteria

- [ ] **CA-1.5.1** : shadcn/ui initialisé avec Tailwind CSS v4
- [ ] **CA-1.5.2** : Pages `(auth)/login` et `(auth)/register` fonctionnelles (appel API réel)
- [ ] **CA-1.5.3** : Layout `(dashboard)/layout.tsx` : sidebar + header + protection route (redirect si non auth)
- [ ] **CA-1.5.4** : TanStack Query v5 configuré (`QueryClientProvider`, `api-client.ts` avec intercepteur JWT)
- [ ] **CA-1.5.5** : Zustand stores `ui.store.ts` (modals, sidebar) et `filters.store.ts` créés
- [ ] **CA-1.5.6** : Navigation dashboard : Assets, Attributions, Mouvements, Rapports, Alertes, Paramètres
- [ ] **CA-1.5.7** : `api-client.ts` gère le refresh token automatiquement (intercepteur 401 → refresh → retry)
- [ ] **CA-1.5.8** : Thème clair/sombre fonctionne (next-themes)

---

## Dépendances

- Story 1.1 — `done` ✅
- Story 1.2 — `done` ✅
- Story 1.3 — `done` ✅
- Story 1.4 — `done` ✅
