-- Migration V10: High-performance search indexes for user governance & account management
-- 1. Enable pg_trgm extension for accelerated substring (LIKE '%...%') matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. GIN trigram indexes on lowercase name and email for case-insensitive wildcard searches
CREATE INDEX IF NOT EXISTS idx_users_name_trgm ON users USING gin (LOWER(name) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_users_email_trgm ON users USING gin (LOWER(email) gin_trgm_ops);

-- 3. Composite B-Tree index for role-filtered pagination ordered by creation date
CREATE INDEX IF NOT EXISTS idx_users_role_created_at ON users (role, created_at DESC);

-- 4. Partial B-Tree index for disabled accounts queries (soft-deleted / suspended accounts)
CREATE INDEX IF NOT EXISTS idx_users_disabled ON users (created_at DESC) WHERE enabled = FALSE;
