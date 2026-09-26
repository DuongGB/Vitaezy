-- Migration V11: Persistent Audit Logging for Administrative Actions
-- Records all critical admin interventions (role promotion, suspension, account soft-delete)
CREATE TABLE admin_audit_logs (
    id UUID PRIMARY KEY,
    admin_id UUID NOT NULL,
    admin_email VARCHAR(255) NOT NULL,
    target_user_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Index for retrieving audit history of a specific user account
CREATE INDEX idx_admin_audit_logs_target_user ON admin_audit_logs (target_user_id, created_at DESC);

-- Index for reviewing actions performed by a specific administrator
CREATE INDEX idx_admin_audit_logs_admin_id ON admin_audit_logs (admin_id, created_at DESC);
