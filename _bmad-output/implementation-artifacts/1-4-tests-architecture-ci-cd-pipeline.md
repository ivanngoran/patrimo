# Story 1.4 : Tests d'Architecture & CI/CD Pipeline

Status: done

## Story

**En tant que** développeur,
**Je veux** configurer les tests d'architecture automatisés et le pipeline CI/CD,
**Afin qu'** aucun code en violation des règles architecturales ne puisse fusionner dans la branche principale.

---

## Contexte

Cette story est le **verrou de qualité** de l'Epic 1. Elle transforme les règles de `AGENTS.md` en contrôles automatisés exécutés à chaque push. Sans elle, les violations architecturales (PrismaService dans un service, import `@patrimo/shared` sans sous-chemin…) ne seraient détectées qu'en revue de code manuelle.

**C'est le déblocage qui autorise le démarrage des Epics 2+** : les stories 1.1 à 1.4 doivent toutes être `done`.

**Dépendances** :

- Story 1.1 — `done` ✅ (monorepo + scripts turbo)
- Story 1.2 — `done` ✅ (packages/db opérationnel)
- Story 1.3 — `done` ✅ (`WsAuthGuard`, `WsThrottlerGuard`, `PrismaService` dans repositories)

### Ce que les tests d'architecture doivent garantir (CI bloquant)

| Règle                                             | Violation détectée                                           |
| ------------------------------------------------- | ------------------------------------------------------------ |
| `PrismaService` uniquement dans `*.repository.ts` | Import dans `*.service.ts` ou `*.controller.ts`              |
| WS Guards obligatoires                            | Tout `*.gateway.ts` sans `WsAuthGuard` ET `WsThrottlerGuard` |
| Imports shared via sous-chemins                   | `import ... from '@patrimo/shared'` (index général)          |

### Environnement CI

- GitHub Actions (runner `ubuntu-latest`)
- Node.js 20 LTS
- pnpm (via `pnpm/action-setup`)
- PostgreSQL et Redis **non requis** pour les tests d'architecture (pas d'appel DB)
- Objectif : pipeline complet <10 minutes

---

## Acceptance Criteria

- [ ] **CA-1.4.1** : `packages/db/__tests__/architecture.test.ts` vérifie statiquement qu'aucun `*.service.ts` ou `*.controller.ts` (dans `apps/api/src`) n'importe `PrismaService` — test échoue si violation trouvée
- [ ] **CA-1.4.2** : Le même fichier de tests vérifie que tout `*.gateway.ts` importe (via `grep`) à la fois `WsAuthGuard` **et** `WsThrottlerGuard` — test échoue si l'un des deux est absent
- [ ] **CA-1.4.3** : Test vérifie que tous les fichiers TypeScript du monorepo n'importent `@patrimo/shared` qu'avec un sous-chemin (`@patrimo/shared/types`, `@patrimo/shared/assets`…) — import de l'index général bloque
- [ ] **CA-1.4.4** : `.github/workflows/ci.yml` créé avec les jobs séquencés : `lint` → `build` → `test` → `arch-test` (les 4 bloquants sur merge vers `main`)
- [ ] **CA-1.4.5** : Pipeline complet <10 minutes sur un runner GitHub `ubuntu-latest` standard
- [ ] **CA-1.4.6** : Vitest configuré dans `apps/api` (`vitest.config.ts`) et `apps/web` (`vitest.config.ts`) ; Jest configuré dans `apps/mobile` (`jest.config.js` via `jest-expo`)
- [ ] **CA-1.4.7** : Coverage minimum 80% sur les modules critiques (`auth`, `assets`, `assignments`) — threshold configuré dans `vitest.config.ts` / `jest.config.js`, CI échoue si non atteint

---

## Tasks / Subtasks

- [ ] **Task 1 — Tests d'architecture (static analysis)** (CA: 1.4.1, 1.4.2, 1.4.3)

  Créer `packages/db/__tests__/architecture.test.ts` avec Vitest (déjà dans packages/db ou à ajouter en devDependency) :

  ```typescript
  import { describe, it, expect } from 'vitest';
  import { globSync } from 'glob';
  import { readFileSync } from 'node:fs';
  import { resolve } from 'node:path';

  const ROOT = resolve(__dirname, '../../../');

  function readFiles(pattern: string): Array<{ path: string; content: string }> {
    return globSync(pattern, { cwd: ROOT, absolute: true }).map((p) => ({
      path: p,
      content: readFileSync(p, 'utf-8'),
    }));
  }

  describe('Architecture — Repository Pattern', () => {
    it('PrismaService ne doit pas être importé dans *.service.ts', () => {
      const violations: string[] = [];
      readFiles('apps/api/src/**/*.service.ts').forEach(({ path, content }) => {
        if (content.includes('PrismaService')) violations.push(path);
      });
      expect(violations, `Violations trouvées:\n${violations.join('\n')}`).toHaveLength(0);
    });

    it('PrismaService ne doit pas être importé dans *.controller.ts', () => {
      const violations: string[] = [];
      readFiles('apps/api/src/**/*.controller.ts').forEach(({ path, content }) => {
        if (content.includes('PrismaService')) violations.push(path);
      });
      expect(violations, `Violations trouvées:\n${violations.join('\n')}`).toHaveLength(0);
    });
  });

  describe('Architecture — WebSocket Guards', () => {
    it('Tout *.gateway.ts doit importer WsAuthGuard ET WsThrottlerGuard', () => {
      const violations: string[] = [];
      readFiles('apps/api/src/**/*.gateway.ts').forEach(({ path, content }) => {
        const hasAuth = content.includes('WsAuthGuard');
        const hasThrottler = content.includes('WsThrottlerGuard');
        if (!hasAuth || !hasThrottler) violations.push(path);
      });
      expect(violations, `Guards manquants dans:\n${violations.join('\n')}`).toHaveLength(0);
    });
  });

  describe('Architecture — Imports @patrimo/shared', () => {
    it("Aucun fichier ne doit importer '@patrimo/shared' sans sous-chemin", () => {
      const violations: string[] = [];
      // Exclure les fichiers de config (package.json, etc.)
      readFiles('{apps,packages}/**/*.{ts,tsx}').forEach(({ path, content }) => {
        // Détecter import de l'index général (pas de sous-chemin)
        if (/from ['"]@patrimo\/shared['"]/.test(content)) violations.push(path);
      });
      expect(violations, `Imports interdits:\n${violations.join('\n')}`).toHaveLength(0);
    });
  });
  ```

  - [ ] Ajouter `vitest` et `glob` en devDependency de `packages/db` si absents
  - [ ] Ajouter script `"test:arch": "vitest run __tests__/architecture.test.ts"` dans `packages/db/package.json`
  - [ ] Vérifier que le test passe sur le code existant (1.1 + 1.2 + 1.3)

- [ ] **Task 2 — Configurer Vitest pour apps/api** (CA: 1.4.6, 1.4.7)
  - [ ] Créer `apps/api/vitest.config.ts` :

    ```typescript
    import { defineConfig } from 'vitest/config';
    import swc from 'unplugin-swc';

    export default defineConfig({
      test: {
        globals: true,
        root: './',
        coverage: {
          provider: 'v8',
          reporter: ['text', 'lcov'],
          thresholds: {
            lines: 80,
            functions: 80,
            branches: 80,
            statements: 80,
          },
          include: ['src/**/*.ts'],
          exclude: ['src/**/*.spec.ts', 'src/**/*.module.ts', 'src/main.ts'],
        },
      },
      plugins: [swc.vite({ module: { type: 'es6' } })],
    });
    ```

  - [ ] Ajouter `vitest`, `@vitest/coverage-v8`, `unplugin-swc`, `@swc/core` en devDependency de `apps/api`
  - [ ] Mettre à jour le script `"test": "vitest run"` dans `apps/api/package.json`
  - [ ] Mettre à jour le script `"test:cov": "vitest run --coverage"` dans `apps/api/package.json`

- [ ] **Task 3 — Configurer Vitest pour apps/web** (CA: 1.4.6, 1.4.7)
  - [ ] Créer `apps/web/vitest.config.ts` :

    ```typescript
    import { defineConfig } from 'vitest/config';
    import react from '@vitejs/plugin-react';

    export default defineConfig({
      plugins: [react()],
      test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.ts'],
        coverage: {
          provider: 'v8',
          thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
          include: ['src/**/*.{ts,tsx}'],
          exclude: ['src/**/*.spec.{ts,tsx}', 'src/test/**'],
        },
      },
    });
    ```

  - [ ] Créer `apps/web/src/test/setup.ts` (import `@testing-library/jest-dom`)
  - [ ] Ajouter `vitest`, `@vitest/coverage-v8`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` en devDependency de `apps/web`

- [ ] **Task 4 — Configurer Jest pour apps/mobile** (CA: 1.4.6, 1.4.7)
  - [ ] Créer `apps/mobile/jest.config.js` :
    ```javascript
    module.exports = {
      preset: 'jest-expo',
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
      ],
      collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.spec.{ts,tsx}'],
      coverageThreshold: {
        global: { lines: 80, functions: 80, branches: 80, statements: 80 },
      },
    };
    ```
  - [ ] Ajouter `jest-expo`, `@types/jest` en devDependency de `apps/mobile`
  - [ ] Mettre à jour script `"test": "jest"` dans `apps/mobile/package.json`

- [ ] **Task 5 — Pipeline CI/CD GitHub Actions** (CA: 1.4.4, 1.4.5)

  Créer `.github/workflows/ci.yml` :

  ```yaml
  name: CI

  on:
    push:
      branches: [main, develop]
    pull_request:
      branches: [main, develop]

  env:
    NODE_VERSION: '20'
    PNPM_VERSION: '10'

  jobs:
    lint:
      name: Lint
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - uses: pnpm/action-setup@v4
          with:
            version: ${{ env.PNPM_VERSION }}
        - uses: actions/setup-node@v4
          with:
            node-version: ${{ env.NODE_VERSION }}
            cache: 'pnpm'
        - run: pnpm install --frozen-lockfile
        - run: pnpm lint

    build:
      name: Build
      runs-on: ubuntu-latest
      needs: lint
      steps:
        - uses: actions/checkout@v4
        - uses: pnpm/action-setup@v4
          with:
            version: ${{ env.PNPM_VERSION }}
        - uses: actions/setup-node@v4
          with:
            node-version: ${{ env.NODE_VERSION }}
            cache: 'pnpm'
        - run: pnpm install --frozen-lockfile
        - run: pnpm build

    test:
      name: Unit Tests
      runs-on: ubuntu-latest
      needs: build
      steps:
        - uses: actions/checkout@v4
        - uses: pnpm/action-setup@v4
          with:
            version: ${{ env.PNPM_VERSION }}
        - uses: actions/setup-node@v4
          with:
            node-version: ${{ env.NODE_VERSION }}
            cache: 'pnpm'
        - run: pnpm install --frozen-lockfile
        # Variables d'env minimales pour les tests (pas de DB réelle nécessaire)
        - run: pnpm test
          env:
            JWT_SECRET: test_secret_ci
            JWT_REFRESH_SECRET: test_refresh_secret_ci
            DATABASE_URL: postgresql://test:test@localhost:5432/test_db
            REDIS_URL: redis://localhost:6379

    arch-test:
      name: Architecture Tests (bloquant)
      runs-on: ubuntu-latest
      needs: build
      steps:
        - uses: actions/checkout@v4
        - uses: pnpm/action-setup@v4
          with:
            version: ${{ env.PNPM_VERSION }}
        - uses: actions/setup-node@v4
          with:
            node-version: ${{ env.NODE_VERSION }}
            cache: 'pnpm'
        - run: pnpm install --frozen-lockfile
        - run: pnpm --filter @patrimo/db test:arch
  ```

  - [ ] Vérifier la syntaxe YAML (pas de tabulations — espaces uniquement)
  - [ ] S'assurer que le filter `@patrimo/db` correspond au `name` dans `packages/db/package.json`
  - [ ] Ajouter branch protection rule sur `main` : require status checks `lint`, `build`, `test`, `arch-test`

- [ ] **Task 6 — Turbo pipeline test** (CA: 1.4.5)
  - [ ] Vérifier que `turbo.json` définit bien le pipeline `test` avec `dependsOn: ["^build"]`
  - [ ] Activer le cache Turbo Remote (optionnel) : `TURBO_TOKEN` secret GitHub + `TURBO_TEAM`
  - [ ] Objectif de temps : lint (~1min) + build (~3min) + test (~3min) + arch-test (~1min) = <10min total

---

## Détails Techniques

### Pourquoi Vitest et pas Jest pour api/web ?

Vitest utilise esbuild en interne — les tests TypeScript ne nécessitent pas de compilation préalable. Pour NestJS, l'intégration avec SWC (`unplugin-swc`) donne des performances identiques à `@swc/jest` mais avec la DX Vitest (watch mode, UI…). Jest reste pour mobile car `jest-expo` est le preset standard Expo.

### Pattern des tests d'architecture (grep statique)

Les tests d'architecture utilisent `globSync` + `readFileSync` — **pas de runtime NestJS**, pas de DB. Ils analysent le code source en tant que texte. Cela les rend :

- Ultra-rapides (<5s)
- Exécutables sans variables d'environnement
- Indépendants de tout service externe

### Coverage thresholds

Les seuils à 80% s'appliquent sur les modules **ligne par ligne** dans Vitest (`thresholds` global). En cas de nouveau module sans tests, le CI échoue immédiatement — signal précoce pour le dev.

### Structure cibles

```
.github/
  workflows/
    ci.yml                          ← Nouveau (CA-1.4.4)
packages/
  db/
    __tests__/
      architecture.test.ts          ← Nouveau (CA-1.4.1–1.4.3)
    package.json                    ← Ajouter script test:arch
apps/
  api/
    vitest.config.ts                ← Nouveau (CA-1.4.6)
    package.json                    ← Mettre à jour scripts test
  web/
    vitest.config.ts                ← Nouveau (CA-1.4.6)
    src/test/setup.ts               ← Nouveau
    package.json                    ← Mettre à jour scripts test
  mobile/
    jest.config.js                  ← Nouveau (CA-1.4.6)
    package.json                    ← Mettre à jour scripts test
```

---

## Dev Notes

- **glob vs fast-glob** : utiliser `glob` (v11, ESM natif) plutôt que `fast-glob` pour la compatibilité Node 20. Si `globSync` n'est pas disponible, utiliser `glob.sync()` de la v10.
- **`pnpm --filter`** : le nom du filtre doit correspondre au champ `"name"` dans `packages/db/package.json` (probablement `@patrimo/db`). Vérifier avant d'écrire le CI.
- **Branch protection** : à configurer manuellement dans GitHub Settings → Branches → Add rule. Non automatisable via workflow.
- **Turbo cache CI** : sans `TURBO_TOKEN`, chaque job re-build. Pour <10min, s'assurer que `pnpm install` bénéficie du cache via `actions/setup-node` (cache: 'pnpm').
- **Variables d'env CI pour tests unitaires** : les tests `auth.service.spec.ts` mockent le repository — pas besoin d'une vraie DB. Les variables `DATABASE_URL` et `REDIS_URL` dans le job `test` sont de faux placeholders pour que NestJS ne panique pas à l'initialisation du module de config.

---

## Definition of Done

- [ ] Tous les CA cochés
- [ ] `pnpm --filter @patrimo/db test:arch` passe ✅ (0 violation)
- [ ] `pnpm test` depuis la racine passe pour `apps/api` et `apps/web`
- [ ] Coverage ≥80% sur `auth.service.ts` (vérifié `--coverage`)
- [ ] `.github/workflows/ci.yml` push sur une branche de feature → pipeline vert en <10min
- [ ] Aucun faux positif dans les tests d'architecture (les fichiers `*.repository.ts` avec PrismaService ne déclenchent pas d'alerte)
