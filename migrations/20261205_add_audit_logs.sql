--
-- Migration: Add audit_logs table and indexes for comprehensive, scalable auditing.
-- Target Database: PostgreSQL
-- Purpose: Decouples logging from core transaction logic for high availability and Cloudflare readiness.
--

-- 1. Create the audit_logs table
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    action TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    details JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 2. Create critical indexes for read performance
-- Index 1: Primary lookup pattern (Resource Type -> Specific Resource -> Time)
CREATE INDEX idx_resource_lookup ON audit_logs (resource_type, resource_id, timestamp);

-- Index 2: General user activity lookup
CREATE INDEX idx_user_id ON audit_logs (user_id);

-- Note on JSONB: The default value for details is set to '{}'::jsonb to satisfy NOT NULL constraints
-- for the default value, ensuring that even if no details are provided, the column is valid.
