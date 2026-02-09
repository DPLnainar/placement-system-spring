-- ==========================================
-- PLACEMENT OS SCHEMA - V1.1
-- ==========================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS (Type Safety)
CREATE TYPE user_role AS ENUM ('COLLEGE_ADMIN', 'MODERATOR', 'STUDENT');
CREATE TYPE app_status AS ENUM ('APPLIED', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'REJECTED', 'ACCEPTED');

-- 3. TENANTS (Colleges)
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain_slug VARCHAR(100) NOT NULL UNIQUE,
    contact_email VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. DEPARTMENTS
CREATE TABLE IF NOT EXISTS departments (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20),
    UNIQUE (tenant_id, name)
);

-- 5. USERS (Auth & Role Management)
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    department_id BIGINT REFERENCES departments(id),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, email)
);

-- 6. STUDENT PROFILES (1:1 Extension of Users)
CREATE TABLE IF NOT EXISTS student_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    department_id BIGINT REFERENCES departments(id),
    roll_number VARCHAR(50) NOT NULL,
    cgpa DECIMAL(4,2) DEFAULT 0.00,
    active_backlogs INT DEFAULT 0,
    tenth_percentage DECIMAL(5,2),
    twelfth_percentage DECIMAL(5,2),
    diploma_percentage DECIMAL(5,2),
    resume_s3_url TEXT,
    is_placed BOOLEAN DEFAULT FALSE,
    placed_company_id UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. JOBS (Drives)
CREATE TABLE IF NOT EXISTS jobs (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    description TEXT,
    ctc_lpa DECIMAL(5,2),
    deadline TIMESTAMP NOT NULL,
    min_cgpa DECIMAL(4,2) DEFAULT 0.00,
    max_backlogs INT DEFAULT 0,
    allowed_dept_ids BIGINT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. APPLICATIONS (The Core Transaction)
CREATE TABLE IF NOT EXISTS applications (
    id BIGSERIAL PRIMARY KEY,
    job_id BIGINT REFERENCES jobs(id) ON DELETE CASCADE,
    student_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    status app_status DEFAULT 'APPLIED',
    history_log JSONB DEFAULT '[]',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(job_id, student_id)
);

-- 9. INDEXES
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_jobs_tenant ON jobs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_apps_student ON applications(student_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_tenant ON student_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_user ON student_profiles(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_mod_per_dept
ON users (department_id)
WHERE role = 'MODERATOR' AND is_active = TRUE;
