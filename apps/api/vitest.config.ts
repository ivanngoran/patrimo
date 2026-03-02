import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';

export default defineConfig({
    test: {
        globals: true,
        root: './',
        include: ['src/**/*.spec.ts'],
        setupFiles: ['./src/test/setup.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'lcov'],
            thresholds: {
                lines: 80,
                functions: 80,
                branches: 80,
                statements: 80,
            },
            // Seuil 80% appliqué uniquement sur les services (logique métier).
            // Les controllers/repositories/DTOs seront ajoutés au fur et à mesure.
            include: ['src/**/*.service.ts'],
            exclude: [
                'src/**/*.spec.ts',
                'src/**/*.module.ts',
                'src/main.ts',
            ],
        },
    },
    plugins: [
        swc.vite({
            jsc: {
                parser: {
                    syntax: 'typescript',
                    decorators: true,
                    dynamicImport: true,
                },
                transform: {
                    legacyDecorator: true,
                    decoratorMetadata: true,
                },
                target: 'es2021',
            },
            module: { type: 'es6' },
        }),
    ],
});
