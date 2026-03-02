import { describe, it, expect } from 'vitest';
import { globSync } from 'glob';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '../../../');

function readFiles(pattern: string): Array<{ path: string; content: string }> {
    return globSync(pattern, { cwd: ROOT, absolute: true, ignore: ['**/node_modules/**'] }).map((p) => ({
        path: p,
        content: readFileSync(p, 'utf-8'),
    }));
}

// ─── Repository Pattern ───────────────────────────────────────────────────────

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

// ─── WebSocket Guards ─────────────────────────────────────────────────────────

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

// ─── Imports @patrimo/shared ──────────────────────────────────────────────────

describe('Architecture — Imports @patrimo/shared', () => {
    it("Aucun fichier ne doit importer '@patrimo/shared' sans sous-chemin", () => {
        const violations: string[] = [];
        readFiles('{apps,packages}/**/*.{ts,tsx}').forEach(({ path, content }) => {
            // Détecte les imports de l'index général (sans sous-chemin)
            if (/from ['"]@patrimo\/shared['"]/.test(content)) violations.push(path);
        });
        expect(violations, `Imports interdits:\n${violations.join('\n')}`).toHaveLength(0);
    });
});
