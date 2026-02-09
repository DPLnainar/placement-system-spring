-- Placement OS Database Schema Initialization
-- Version: 2.1 (Containerized)

-- Create ENUM types for role and status
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'STUDENT');
CREATE TYPE application_status AS ENUM ('APPLIED', 'REJECTED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED', 'ACCEPTED', 'DECLINED');
CREATE TYPE subscription_status AS ENUM ('ACTIVE', 'SUSPENDED', 'CANCELLED', 'TRIAL');
CREATE TYPE verification_status AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- ============================================
-- TENANT MANAGEMENT (Multi-Tenancy Core)
-- ============================================
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    domain_url VARCHAR(255) UNIQUE NOT NULL,
    custom_domain VARCHAR(255) UNIQUE,
    subscription_status subscription_status DEFAULT 'TRIAL',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    is_active BOOLEAN DEFAULT true
);

CREATE INDEX idx_tenants_domain ON tenants(domain_url);

-- ============================================
-- DEPARTMENTS (Hierarchical Structure)
-- ============================================
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    hod_name VARCHAR(255),
    hod_email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, code)
);

CREATE INDEX idx_departments_tenant ON departments(tenant_id);
CREATE INDEX idx_departments_tenant_code ON departments(tenant_id, code);

-- ============================================
-- USERS (Multi-Role: Super Admin, Admin, Moderator, Student)
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    dept_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    role user_role NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    phone_number VARCHAR(20),
    is_verified BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);

CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_dept ON users(dept_id);

-- ============================================
-- STUDENT PROFILES (One-to-One with Users)
-- ============================================
CREATE TABLE student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    roll_number VARCHAR(50) NOT NULL,
    cgpa DECIMAL(4, 2),
    active_backlogs INT DEFAULT 0,
    tenth_percentage DECIMAL(5, 2),
    twelfth_percentage DECIMAL(5, 2),
    diploma_percentage DECIMAL(5, 2),
    resume_s3_url VARCHAR(512),
    verification_status verification_status DEFAULT 'PENDING',
    is_placed BOOLEAN DEFAULT false,
    placed_company_id UUID,
    profile_completion_percentage INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, roll_number)
);

CREATE INDEX idx_student_profiles_tenant ON student_profiles(tenant_id);
CREATE INDEX idx_student_profiles_user ON student_profiles(user_id);
CREATE INDEX idx_student_profiles_cgpa ON student_profiles(cgpa);
CREATE INDEX idx_student_profiles_verification ON student_profiles(verification_status);

-- ============================================
-- JOBS / DRIVES
-- ============================================
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    ctc DECIMAL(10, 2),
    allowed_dept_ids UUID[] NOT NULL,
    min_cgpa DECIMAL(4, 2) DEFAULT 0,
    max_backlogs INT DEFAULT 999,
    min_tenth_percentage DECIMAL(5, 2) DEFAULT 0,
    min_twelfth_percentage DECIMAL(5, 2) DEFAULT 0,
    min_diploma_percentage DECIMAL(5, 2) DEFAULT 0,
    job_description TEXT,
    location VARCHAR(255),
    job_category VARCHAR(100),
    application_deadline TIMESTAMP,
    interview_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    is_active BOOLEAN DEFAULT true
);

CREATE INDEX idx_jobs_tenant ON jobs(tenant_id);
CREATE INDEX idx_jobs_company ON jobs(company_name);
CREATE INDEX idx_jobs_deadline ON jobs(application_deadline);
CREATE INDEX idx_jobs_active ON jobs(is_active);

-- ============================================
-- APPLICATIONS (Audit Trail with JSONB)
-- ============================================
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    status application_status DEFAULT 'APPLIED',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    history_log JSONB NOT NULL DEFAULT '[]',
    rejection_reason TEXT,
    offer_letter_s3_url VARCHAR(512),
    UNIQUE(job_id, student_id)
);

CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_tenant ON applications(tenant_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_applied_at ON applications(applied_at);

-- ============================================
-- AUDIT LOGS (Security & Compliance)
-- ============================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- ============================================
-- MARKSHEET VERIFICATION
-- ============================================
CREATE TABLE marksheet_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    marksheet_s3_url VARCHAR(512) NOT NULL,
    verified_by UUID REFERENCES users(id),
    verification_status verification_status DEFAULT 'PENDING',
    verified_at TIMESTAMP,
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_marksheet_verifications_student ON marksheet_verifications(student_id);
CREATE INDEX idx_marksheet_verifications_tenant ON marksheet_verifications(tenant_id);
CREATE INDEX idx_marksheet_verifications_status ON marksheet_verifications(verification_status);

-- ============================================
-- OFFERS
-- ============================================
CREATE TABLE offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    offer_letter_s3_url VARCHAR(512),
    status VARCHAR(50) DEFAULT 'PENDING',
    accepted_at TIMESTAMP,
    declined_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_offers_student ON offers(student_id);
CREATE INDEX idx_offers_tenant ON offers(tenant_id);
CREATE INDEX idx_offers_status ON offers(status);

-- ============================================
-- BROADCAST MESSAGES (Department-Specific)
-- ============================================
CREATE TABLE broadcast_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    dept_id UUID REFERENCES departments(id),
    created_by UUID NOT NULL REFERENCES users(id),
    message_text TEXT NOT NULL,
    message_type VARCHAR(50),
    delivery_method VARCHAR(50),
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_broadcast_tenant ON broadcast_messages(tenant_id);
CREATE INDEX idx_broadcast_dept ON broadcast_messages(dept_id);

-- ============================================
-- ALUMNI TABLE
-- ============================================
CREATE TABLE alumni (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    placed_company VARCHAR(255),
    placed_ctc DECIMAL(10, 2),
    placement_year INT,
    is_available_for_mentoring BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_alumni_tenant ON alumni(tenant_id);
CREATE INDEX idx_alumni_mentoring ON alumni(is_available_for_mentoring);

-- ============================================
-- REFRESH TOKEN TABLE (JWT Management)
-- ============================================
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    revoked BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);

-- ============================================
-- FUNCTIONS FOR AUDIT TRAIL
-- ============================================
CREATE OR REPLACE FUNCTION log_audit_action()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (tenant_id, action, entity_type, entity_id, old_values, new_values, timestamp)
    VALUES (
        NEW.tenant_id,
        TG_ARGV[0],
        TG_TABLE_NAME,
        NEW.id,
        row_to_json(OLD),
        row_to_json(NEW),
        CURRENT_TIMESTAMP
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Enable audit logging on critical tables
CREATE TRIGGER audit_student_profiles
AFTER UPDATE ON student_profiles
FOR EACH ROW
EXECUTE FUNCTION log_audit_action('UPDATE_STUDENT_PROFILE');

CREATE TRIGGER audit_applications
AFTER UPDATE ON applications
FOR EACH ROW
EXECUTE FUNCTION log_audit_action('UPDATE_APPLICATION');

CREATE TRIGGER audit_users
AFTER UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION log_audit_action('UPDATE_USER');

-- ============================================
-- SAMPLE DATA (For Testing - Optional)
-- ============================================
-- This will be populated during initial setup wizard
