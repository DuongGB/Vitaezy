-- Migration V9: Add partial index for scheduled cleanup of abandoned portfolios
-- Accelerates cleanup query without overhead on active/public portfolios
CREATE INDEX IF NOT EXISTS idx_portfolios_cleanup_abandoned 
    ON portfolios (updated_at) 
    WHERE is_public = false AND view_count = 0;
