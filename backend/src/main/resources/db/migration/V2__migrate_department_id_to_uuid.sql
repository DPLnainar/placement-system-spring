-- ==========================================
-- DEPARTMENT ID MIGRATION: BIGINT → UUID
-- Migration Version: V2
-- Date: 2026-02-08
-- ==========================================
-- This migration converts the departments table primary key
-- from BIGSERIAL (BIGINT) to UUID and updates all foreign
-- key references across the database.
-- ==========================================

BEGIN;

-- ==========================================
-- STEP 1: Create Temporary Mapping Table
-- ==========================================
-- This table preserves the relationship between old BIGINT IDs
-- and new UUIDs during the migration process
CREATE TEMPORARY TABLE dept_id_mapping (
    old_id BIGINT PRIMARY KEY,
    new_id UUID NOT NULL UNIQUE
);

-- ==========================================
-- STEP 2: Drop Existing Foreign Key Constraints
-- ==========================================
-- We need to drop FK constraints before modifying the referenced column
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_department_id_fkey;
ALTER TABLE student_profiles DROP CONSTRAINT IF EXISTS student_profiles_department_id_fkey;

-- ==========================================
-- STEP 3: Add Temporary UUID Columns
-- ==========================================
-- Add new UUID columns alongside existing BIGINT columns
ALTER TABLE departments ADD COLUMN id_new UUID DEFAULT uuid_generate_v4();
ALTER TABLE users ADD COLUMN department_id_new UUID;
ALTER TABLE student_profiles ADD COLUMN department_id_new UUID;
ALTER TABLE jobs ADD COLUMN allowed_dept_ids_new UUID[];

-- ==========================================
-- STEP 4: Populate Mapping Table
-- ==========================================
-- Store the mapping between old BIGINT IDs and new UUIDs
INSERT INTO dept_id_mapping (old_id, new_id)
SELECT id, id_new FROM departments;

-- ==========================================
-- STEP 5: Update Foreign Key References
-- ==========================================
-- Update users table
UPDATE users u
SET department_id_new = m.new_id
FROM dept_id_mapping m
WHERE u.department_id = m.old_id;

-- Update student_profiles table
UPDATE student_profiles sp
SET department_id_new = m.new_id
FROM dept_id_mapping m
WHERE sp.department_id = m.old_id;

-- Update jobs.allowed_dept_ids array
-- This converts each BIGINT in the array to its corresponding UUID
UPDATE jobs j
SET allowed_dept_ids_new = ARRAY(
    SELECT m.new_id
    FROM dept_id_mapping m
    WHERE m.old_id = ANY(j.allowed_dept_ids)
    ORDER BY array_position(j.allowed_dept_ids, m.old_id)
)
WHERE allowed_dept_ids IS NOT NULL AND array_length(allowed_dept_ids, 1) > 0;

-- ==========================================
-- STEP 6: Drop Old Columns
-- ==========================================
-- Remove the old BIGINT columns
ALTER TABLE departments DROP COLUMN id CASCADE;
ALTER TABLE users DROP COLUMN department_id;
ALTER TABLE student_profiles DROP COLUMN department_id;
ALTER TABLE jobs DROP COLUMN allowed_dept_ids;

-- ==========================================
-- STEP 7: Rename New Columns
-- ==========================================
-- Rename the new UUID columns to the original names
ALTER TABLE departments RENAME COLUMN id_new TO id;
ALTER TABLE users RENAME COLUMN department_id_new TO department_id;
ALTER TABLE student_profiles RENAME COLUMN department_id_new TO department_id;
ALTER TABLE jobs RENAME COLUMN allowed_dept_ids_new TO allowed_dept_ids;

-- ==========================================
-- STEP 8: Set Primary Key
-- ==========================================
-- Make departments.id the primary key again
ALTER TABLE departments ADD PRIMARY KEY (id);

-- ==========================================
-- STEP 9: Recreate Foreign Key Constraints
-- ==========================================
-- Recreate FK constraints with UUID types
ALTER TABLE users
    ADD CONSTRAINT users_department_id_fkey
    FOREIGN KEY (department_id) REFERENCES departments(id);

ALTER TABLE student_profiles
    ADD CONSTRAINT student_profiles_department_id_fkey
    FOREIGN KEY (department_id) REFERENCES departments(id);

-- ==========================================
-- STEP 10: Recreate Indexes
-- ==========================================
-- Recreate the unique index for moderator-department relationship
DROP INDEX IF EXISTS idx_one_active_mod_per_dept;
CREATE UNIQUE INDEX idx_one_active_mod_per_dept
ON users (department_id)
WHERE role = 'MODERATOR' AND is_active = TRUE;

-- Add index on departments.id for better query performance
CREATE INDEX IF NOT EXISTS idx_departments_id ON departments(id);

-- ==========================================
-- STEP 11: Add NOT NULL Constraint
-- ==========================================
-- Make departments.id NOT NULL (it should always have a value)
ALTER TABLE departments ALTER COLUMN id SET NOT NULL;

-- Add is_active column if it doesn't exist
ALTER TABLE departments ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

COMMIT;

-- ==========================================
-- MIGRATION COMPLETE
-- ==========================================
-- Verify the migration with:
-- SELECT column_name, data_type FROM information_schema.columns 
-- WHERE table_name = 'departments' AND column_name = 'id';
