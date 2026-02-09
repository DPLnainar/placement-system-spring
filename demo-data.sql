-- Demo Data for Placement OS
-- This script inserts sample data for end-to-end testing

-- 1. Insert Tenant (College)
INSERT INTO tenants (id, name, domain_url, is_active, subscription_status, created_at, updated_at) 
VALUES ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Tech Institute', 'tech-institute.com', true, 'ACTIVE', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Departments
INSERT INTO departments (id, tenant_id, name, code, is_active, created_at, updated_at) 
VALUES 
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Computer Science', 'CS', true, NOW(), NOW()),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Electronics', 'EC', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Users - Admin
INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, phone_number, role, is_verified, is_active, created_at, updated_at) 
VALUES 
  ('d1e2f3a4-b5c6-7890-abcd-ef1234567890'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'admin@techinstit.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Admin', 'User', '9999999999', 'ADMIN', true, true, NOW(), NOW())
ON CONFLICT (tenant_id, email) DO NOTHING;

-- 4. Insert Users - Moderators (one per department)
INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, phone_number, role, is_verified, is_active, dept_id, created_at, updated_at) 
VALUES 
  ('e2f3a4b5-c6d7-8901-bcde-f12345678901'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'mod.cs@techinstit.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Mod', 'CS', '9999999998', 'MODERATOR', true, true, 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', NOW(), NOW()),
  ('f3a4b5c6-d7e8-9012-cdef-012345678901'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'mod.ec@techinstit.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Mod', 'ECE', '9999999997', 'MODERATOR', true, true, 'b2c3d4e5-f6a7-8901-bcde-f12345678901', NOW(), NOW())
ON CONFLICT (tenant_id, email) DO NOTHING;

-- 5. Insert Students (CS Department)
INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, phone_number, role, is_verified, is_active, created_at, updated_at) 
VALUES 
  ('a4b5c6d7-e8f9-0123-def0-123456789012'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'rohan@techinstit.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Rohan', 'Sharma', '9876543210', 'STUDENT', true, true, NOW(), NOW()),
  ('b5c6d7e8-f9a0-1234-ef01-234567890123'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'priya@techinstit.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Priya', 'Nair', '9876543211', 'STUDENT', true, true, NOW(), NOW())
ON CONFLICT (tenant_id, email) DO NOTHING;

-- 6. Insert Students (ECE Department)
INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, phone_number, role, is_verified, is_active, created_at, updated_at) 
VALUES 
  ('c6d7e8f9-a0b1-2345-f012-345678901234'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'amit@techinstit.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Amit', 'Patel', '9876543212', 'STUDENT', true, true, NOW(), NOW())
ON CONFLICT (tenant_id, email) DO NOTHING;

-- 7. Insert Student Profiles
INSERT INTO student_profiles (id, user_id, tenant_id, department_id, roll_number, cgpa, active_backlogs, tenth_percentage, twelfth_percentage, is_placed, profile_completion_percentage, verification_status, created_at, updated_at) 
VALUES 
  ('c3d4e5f6-a7b8-9012-cdef-012345678901'::uuid, 'a4b5c6d7-e8f9-0123-def0-123456789012'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'CS/2023/001', 8.5, 0, 85.0, 87.0, false, 100, 'VERIFIED', NOW(), NOW()),
  ('d4e5f6a7-b8c9-0123-def0-123456789012'::uuid, 'b5c6d7e8-f9a0-1234-ef01-234567890123'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'CS/2023/002', 8.2, 1, 84.0, 86.0, false, 100, 'VERIFIED', NOW(), NOW()),
  ('e5f6a7b8-c9d0-1234-ef01-234567890123'::uuid, 'c6d7e8f9-a0b1-2345-f012-345678901234'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'EC/2023/001', 7.2, 0, 80.0, 82.0, false, 100, 'VERIFIED', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 8. Insert Jobs (Drives)
-- Job 1: Google - CS only, CGPA 8.0+, 0 backlogs
INSERT INTO jobs (id, tenant_id, company_name, role, min_cgpa, max_backlogs, allowed_dept_ids, ctc, application_deadline, is_active, created_at, updated_at) 
VALUES 
  ('f6a7b8c9-d0e1-2345-f012-345678901234'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Google', 'Software Engineer', 8.0, 0, ARRAY['a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid], 45.0, NOW() + interval '30 days', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Job 2: Microsoft - CS & ECE, CGPA 7.5+, max 1 backlog
INSERT INTO jobs (id, tenant_id, company_name, role, min_cgpa, max_backlogs, allowed_dept_ids, ctc, application_deadline, is_active, created_at, updated_at) 
VALUES 
  ('a7b8c9d0-e1f2-3456-0123-456789012345'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Microsoft', 'Cloud Developer', 7.5, 1, ARRAY['a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid, 'b2c3d4e5-f6a7-8901-bcde-f12345678901'::uuid], 40.0, NOW() + interval '25 days', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 9. Insert Applications
-- Rohan (CS, 8.5 CGPA, 0 backlogs) applies to Google - ELIGIBLE
INSERT INTO applications (id, tenant_id, job_id, student_id, status, applied_at, history_log, updated_at) 
VALUES 
  ('b8c9d0e1-f2a3-4567-0123-456789012345'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'f6a7b8c9-d0e1-2345-f012-345678901234'::uuid, 'a4b5c6d7-e8f9-0123-def0-123456789012'::uuid, 'APPLIED', NOW(), jsonb_build_array(jsonb_build_object('status', 'APPLIED', 'timestamp', NOW(), 'changedBy', 'student')), NOW())
ON CONFLICT (job_id, student_id) DO NOTHING;

-- Priya applies to Microsoft - ELIGIBLE (CGPA 8.2 > 7.5, 1 backlog <= 1)
INSERT INTO applications (id, tenant_id, job_id, student_id, status, applied_at, history_log, updated_at) 
VALUES 
  ('c9d0e1f2-a3b4-5678-0123-456789012345'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'a7b8c9d0-e1f2-3456-0123-456789012345'::uuid, 'b5c6d7e8-f9a0-1234-ef01-234567890123'::uuid, 'APPLIED', NOW(), jsonb_build_array(jsonb_build_object('status', 'APPLIED', 'timestamp', NOW(), 'changedBy', 'student')), NOW())
ON CONFLICT (job_id, student_id) DO NOTHING;

-- Amit (ECE, 7.2 CGPA) applies to Microsoft - ELIGIBLE
INSERT INTO applications (id, tenant_id, job_id, student_id, status, applied_at, history_log, updated_at) 
VALUES 
  ('d0e1f2a3-b4c5-6789-0123-456789012345'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479', 'a7b8c9d0-e1f2-3456-0123-456789012345'::uuid, 'c6d7e8f9-a0b1-2345-f012-345678901234'::uuid, 'APPLIED', NOW(), jsonb_build_array(jsonb_build_object('status', 'APPLIED', 'timestamp', NOW(), 'changedBy', 'student')), NOW())
ON CONFLICT (job_id, student_id) DO NOTHING;
