-- ==========================================
-- PLACEMENT OS SCHEMA - V1.1
-- ==========================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS (Type Safety)
CREATE TYPE user_role AS ENUM ('COLLEGE_ADMIN', 'MODERATOR', 'STUDENT');
CREATE TYPE app_status AS ENUM ('APPLIED', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'REJECTED', 'ACCEPTED');

-- 3. TENANTS (Colleges)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain_slug VARCHAR(100) NOT NULL UNIQUE, -- e.g. "iitb"
    contact_email VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. DEPARTMENTS
CREATE TABLE departments (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- e.g. "Computer Science"
    code VARCHAR(20),           -- e.g. "CS"
    
    -- Constraint: No duplicate department names within the same college
    UNIQUE (tenant_id, name)
);

-- 5. USERS (Auth & Role Management)
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Department is NULL for College Admin, MANDATORY for Moderator/Student
    department_id BIGINT REFERENCES departments(id), 
    
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- BCrypt Encoded
    role user_role NOT NULL,
    
    -- Operational Flags
    is_active BOOLEAN DEFAULT TRUE,   -- Soft Delete / Access Control
    is_verified BOOLEAN DEFAULT FALSE, -- For Students (Verified by Mod)
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: Email must be unique within a college
    UNIQUE (tenant_id, email)
);

-- 6. STUDENT PROFILES (1:1 Extension of Users)
CREATE TABLE student_profiles (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    roll_number VARCHAR(50) NOT NULL,
    cgpa DECIMAL(4,2) DEFAULT 0.00,
    active_backlogs INT DEFAULT 0,
    resume_url TEXT,
    linkedin_profile VARCHAR(255)
);

-- 7. JOBS (Drives)
CREATE TABLE jobs (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    description TEXT,
    ctc_lpa DECIMAL(5,2), -- 12.50 LPA
    deadline TIMESTAMP NOT NULL,
    
    -- Eligibility Config
    min_cgpa DECIMAL(4,2) DEFAULT 0.00,
    max_backlogs INT DEFAULT 0,
    allowed_dept_ids BIGINT[], -- Array of IDs: [1, 2, 5]
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. APPLICATIONS (The Core Transaction)
CREATE TABLE applications (
    id BIGSERIAL PRIMARY KEY,
    job_id BIGINT REFERENCES jobs(id) ON DELETE CASCADE,
    student_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    status app_status DEFAULT 'APPLIED',
    
    -- Audit Trail (Who changed status and when)
    history_log JSONB DEFAULT '[]', 
    
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: Student can apply only once per job
    UNIQUE(job_id, student_id)
);

-- ==========================================
-- SPECIAL INDEXES (BUSINESS LOGIC ENFORCEMENT)
-- ==========================================

-- A. Performance Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_jobs_tenant ON jobs(tenant_id);
CREATE INDEX idx_apps_student ON applications(student_id);

-- B. THE MODERATOR CONSTRAINT (Crucial)
-- Ensures a Department has only ONE ACTIVE Moderator at a time.
-- Inactive moderators (history) are ignored by this index.
CREATE UNIQUE INDEX idx_one_active_mod_per_dept
ON users (department_id)
WHERE role = 'MODERATOR' AND is_active = TRUE;
