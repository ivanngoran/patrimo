export interface JwtPayload {
    /** userId (UUID) */
    sub: string;
    /** tenant UUID */
    tenantId: string;
    /** 'admin' | 'manager' | 'viewer' — RBAC complet en Story 1.6 */
    role: string;
    iat: number;
    exp: number;
}
