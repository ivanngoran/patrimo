import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // Transpile les packages du monorepo
    transpilePackages: ['@patrimo/shared', '@patrimo/db'],
    // ESLint exécuté séparément via `pnpm lint` — pas besoin de bloquer le build
    eslint: {
        ignoreDuringBuilds: true,
    },
};

export default nextConfig;
