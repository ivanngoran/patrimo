import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marque une route comme publique (pas de JwtAuthGuard).
 * Utiliser sur les endpoints : register, login, refresh.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
