-- ============================================================
-- Patrimo — Row-Level Security (RLS) PostgreSQL
-- Story 1.2 — CA-1.2.3 & CA-1.2.6
--
-- EXÉCUTION : pnpm --filter @patrimo/db db:rls
-- ⚠️  Requiert une connexion directe (pas via PgBouncer)
-- ⚠️  À exécuter APRÈS prisma migrate dev
-- ============================================================

-- ─── Activer RLS sur toutes les tables métier ────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ─── Policies RLS (tenant isolation) ────────────────────────
-- La variable de session app.current_tenant_id est définie par
-- le TenantMiddleware NestJS (story 1.3) avant chaque requête.

CREATE POLICY tenant_isolation_users
  ON users
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_assets
  ON assets
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_asset_movements
  ON asset_movements
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_assignments
  ON assignments
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_departments
  ON departments
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_locations
  ON locations
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_audit_logs
  ON audit_logs
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- ─── Index GIN JSONB (CA-1.2.6) ─────────────────────────────
-- Non supporté nativement via @@index Prisma — créé ici manuellement.
-- Permet des requêtes rapides : SELECT * FROM assets WHERE properties @> '{"brand": "Dell"}';
CREATE INDEX IF NOT EXISTS idx_assets_properties_gin ON assets USING GIN (properties);

-- ─── Index B-tree supplémentaires (CA-1.2.6) ─────────────────
-- Prisma génère les index @@index() dans la migration SQL.
-- Ces index supplémentaires couvrent les FK inter-tables.
CREATE INDEX IF NOT EXISTS idx_asset_movements_tenant_id ON asset_movements(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_id ON audit_logs(entity_id);
