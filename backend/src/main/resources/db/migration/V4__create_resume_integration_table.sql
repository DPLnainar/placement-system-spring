-- V4: Create student_resumes table for Reactive Resume integration

CREATE TABLE IF NOT EXISTS student_resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    resume_id VARCHAR(255) NOT NULL, -- External ID from Reactive Resume
    title VARCHAR(255),
    preview_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, resume_id)
);

CREATE INDEX IF NOT EXISTS idx_student_resumes_student ON student_resumes(student_id);
