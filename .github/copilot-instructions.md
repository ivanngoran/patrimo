# Patrimo — Instructions GitHub Copilot

Voir [AGENTS.md](../AGENTS.md) pour les instructions complètes du projet.

## Règles rapides

- **Repository Pattern** : `PrismaService` UNIQUEMENT dans `*.repository.ts` — BLOQUANT CI
- **Tenant Context** : TOUJOURS via `@CurrentTenant()` decorator — JAMAIS via `req.body` ou `req.query`
- **WebSocket Guards** : `@UseGuards(WsAuthGuard, WsThrottlerGuard)` obligatoire sur toute gateway
- **Imports shared** : TOUJOURS via sous-chemins `@patrimo/shared/types`, `@patrimo/shared/assets`, etc.
- **Soft Delete** : jamais de DELETE physique (sauf job GDPR)
- **TypeScript** : `"strict": true` partout, pas de `any`

## Stack

Next.js 15 · NestJS 10 · Expo SDK 52 · PostgreSQL · Prisma · Turborepo · pnpm
