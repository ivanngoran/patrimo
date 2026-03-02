import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // Transpile les packages du monorepo
    transpilePackages: ['@patrimo/shared', '@patrimo/db'],
};

export default nextConfig;
