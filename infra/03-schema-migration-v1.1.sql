-- PlacementOS Database Schema Migration v1.1
-- Implements the official specification from PlacementOS Database Specification v1.1
-- Date: 2026-01-29

-- =============================================================================
-- SECTION 1: MODERATOR CONSTRAINT INDEX
-- =============================================================================
-- Creates a unique partial index to enforce "One Active Moderator Per Department"
-- This is the critical constraint that prevents duplicate active moderators

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_mod_per_dept
  ON public.users (dept_id)
  WHERE (role = 'MODERATOR' AND is_active = TRUE);

-- =============================================================================
-- SECTION 2: ADD AUDIT TRAIL SUPPORT
-- =============================================================================
-- Add history_log column for audit trails in applications table if it doesn't exist

ALTER TABLE applications ADD COLUMN IF NOT EXISTS history_log JSONB DEFAULT '[]'::jsonb;

-- =============================================================================
-- SECTION 3: ENFORCE MULTI-TENANCY CONSTRAINTS
-- =============================================================================
-- Add NOT NULL constraints to tenant_id columns to enforce multi-tenancy

ALTER TABLE users ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE jobs ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE applications ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE student_profiles ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE departments ALTER COLUMN tenant_id SET NOT NULL;

-- =============================================================================
-- SECTION 4: ENABLE ROW-LEVEL SECURITY (RLS)
-- =============================================================================
-- Row-Level Security ensures data isolation between tenants

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY rls_users_tenant_isolation ON users
  FOR ALL
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- Enable RLS on jobs table
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY rls_jobs_tenant_isolation ON jobs
  FOR ALL
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- Enable RLS on applications table
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY rls_applications_tenant_isolation ON applications
  FOR ALL
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- Enable RLS on student_profiles table
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY rls_student_profiles_tenant_isolation ON student_profiles
  FOR ALL
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- =============================================================================
-- SECTION 5: VERIFICATION QUERIES
-- =============================================================================
-- Run these to verify the migration was successful

-- Verify the critical index exists
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE indexname = 'idx_one_active_mod_per_dept';

-- Verify RLS is enabled on all 4 tables
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('users', 'jobs', 'applications', 'student_profiles')
ORDER BY tablename;

-- Check for any moderators violating the constraint (should be 0)
SELECT COUNT(*) as violation_count
FROM users u1
WHERE u1.role = 'MODERATOR' 
  AND u1.is_active = TRUE
  AND EXISTS (
    SELECT 1 FROM users u2
    WHERE u2.dept_id = u1.dept_id
      AND u2.role = 'MODERATOR'
      AND u2.is_active = TRUE
      AND u2.id != u1.id
  );

-- Final confirmation
SELECT 'Migration V1.1 completed successfully!' as status;
