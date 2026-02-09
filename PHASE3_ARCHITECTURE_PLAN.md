# PHASE 3: Eligibility Engine - Architecture & Implementation Plan

**Status**: 🚀 Starting  
**Date**: January 30, 2026  
**Duration**: 2-3 weeks  
**Scope**: 10 Implementation Steps  

---

## 📋 Overview

PHASE 3 implements a comprehensive eligibility engine that determines which students are eligible for which job opportunities. The system includes:

1. **Eligibility Criteria Engine** - Evaluate student qualifications against job requirements
2. **Job Eligibility Matrix** - Map students to opportunities they qualify for
3. **Student Eligibility Dashboard** - Show students their opportunities
4. **Appeals System** - Allow students to appeal eligibility rejections
5. **Notification System** - Notify students of opportunities and status changes
6. **Admin Management** - Tools to define and manage eligibility criteria

---

## 🏗️ System Architecture

### Database Schema

**New Tables to Create**:

```sql
-- Eligibility criteria for jobs/companies
CREATE TABLE eligibility_criteria (
    id BIGSERIAL PRIMARY KEY,
    job_id BIGINT NOT NULL,
    criterion_type VARCHAR(50), -- GPA, GRADUATION_YEAR, BRANCH, BACKLOGS, etc.
    min_gpa DECIMAL(3,2),
    max_cgpa_backlog INT,
    allowed_branches TEXT[],
    allowed_graduation_years INT[],
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    tenant_id BIGINT NOT NULL,
    FOREIGN KEY(job_id) REFERENCES jobs(id),
    FOREIGN KEY(tenant_id) REFERENCES tenant(id)
);

-- Student eligibility status for each job
CREATE TABLE student_eligibility (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    is_eligible BOOLEAN,
    eligibility_score DECIMAL(5,2),
    failed_criteria TEXT[],
    checked_at TIMESTAMP,
    expires_at TIMESTAMP,
    status VARCHAR(20), -- ELIGIBLE, NOT_ELIGIBLE, UNDER_REVIEW, APPEALED
    tenant_id BIGINT NOT NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    UNIQUE(student_id, job_id, tenant_id),
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(job_id) REFERENCES jobs(id),
    FOREIGN KEY(tenant_id) REFERENCES tenant(id),
    INDEX idx_student_job (student_id, job_id)
);

-- Appeals for eligibility rejections
CREATE TABLE eligibility_appeals (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    reason TEXT NOT NULL,
    documents_id TEXT[],
    appeal_status VARCHAR(20), -- PENDING, APPROVED, REJECTED
    reviewed_by BIGINT,
    reviewed_at TIMESTAMP,
    review_comments TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    tenant_id BIGINT NOT NULL,
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(job_id) REFERENCES jobs(id),
    FOREIGN KEY(reviewed_by) REFERENCES users(id),
    FOREIGN KEY(tenant_id) REFERENCES tenant(id)
);

-- Notification preferences
CREATE TABLE notification_preferences (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    new_jobs_eligible BOOLEAN DEFAULT true,
    eligibility_changes BOOLEAN DEFAULT true,
    appeal_updates BOOLEAN DEFAULT true,
    email_notifications BOOLEAN DEFAULT true,
    in_app_notifications BOOLEAN DEFAULT true,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);
```

---

## 📦 Backend Implementation (Steps 1-4)

### Step 1: Domain Models & Entities

**Files to Create**:
- `domain/entity/EligibilityCriteria.java` (150 lines)
- `domain/entity/StudentEligibility.java` (180 lines)
- `domain/entity/EligibilityAppeal.java` (160 lines)
- `domain/entity/NotificationPreference.java` (100 lines)

**Key Features**:
- JPA/Hibernate mappings with relationships
- Validation annotations (@NotNull, @Min, @Max)
- Audit fields (createdAt, updatedAt)
- Tenant isolation (tenantId field)
- Enums for status values

**Sample Entity**:
```java
@Entity
@Table(name = "student_eligibility")
public class StudentEligibility {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    private User student;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id")
    private Job job;
    
    @Column(name = "is_eligible")
    private Boolean eligible;
    
    @Column(name = "eligibility_score")
    private BigDecimal eligibilityScore;
    
    @Column(name = "failed_criteria", columnDefinition = "TEXT[]")
    @Convert(converter = StringArrayConverter.class)
    private List<String> failedCriteria;
    
    @Enumerated(EnumType.STRING)
    private EligibilityStatus status; // ELIGIBLE, NOT_ELIGIBLE, UNDER_REVIEW, APPEALED
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    // Timestamps, getters/setters
}
```

---

### Step 2: Eligibility Engine Service

**File**: `service/EligibilityService.java` (400 lines)

**Key Methods**:
```java
public class EligibilityService {
    // Check if student is eligible for a job
    public StudentEligibility checkStudentEligibility(Long studentId, Long jobId);
    
    // Evaluate all criteria for a student against a job
    public EligibilityResult evaluateEligibility(Student student, Job job, 
                                                   EligibilityCriteria criteria);
    
    // Get all eligible jobs for a student
    public List<Job> getEligibleJobsForStudent(Long studentId);
    
    // Get all eligible students for a job
    public List<Student> getEligibleStudentsForJob(Long jobId);
    
    // Recalculate eligibility when criteria changes
    public void recalculateEligibilityForJob(Long jobId);
    
    // Get detailed eligibility report
    public EligibilityReport getDetailedReport(Long studentId, Long jobId);
    
    // Submit appeal
    public EligibilityAppeal submitAppeal(Long studentId, Long jobId, 
                                          String reason, List<String> documentIds);
    
    // Review appeal
    public void reviewAppeal(Long appealId, boolean approved, String comments);
}
```

**Criteria Evaluation Logic**:
- GPA check: `student.gpa >= criteria.minGpa`
- Graduation year: `student.graduationYear in criteria.allowedYears`
- Branch: `student.branch in criteria.allowedBranches`
- Backlogs: `student.backlogs <= criteria.maxBacklogs`
- Verification: `student.filesVerified == true`
- Experience: `student.internships >= criteria.minInternships`

---

### Step 3: API Controllers

**File**: `api/controller/EligibilityController.java` (300 lines)

**Endpoints**:

| Endpoint | Method | Role | Purpose |
|----------|--------|------|---------|
| `/eligibility/check/{jobId}` | POST | STUDENT | Check eligibility for a job |
| `/eligibility/jobs` | GET | STUDENT | Get all eligible jobs |
| `/eligibility/jobs/{jobId}/students` | GET | MOD | Get eligible students for job |
| `/eligibility/report/{jobId}` | GET | STUDENT | Get detailed eligibility report |
| `/eligibility/criteria/{jobId}` | GET | ADMIN | Get criteria for a job |
| `/eligibility/criteria/{jobId}` | PUT | ADMIN | Update criteria for a job |
| `/eligibility/appeals` | POST | STUDENT | Submit appeal |
| `/eligibility/appeals/{appealId}` | GET | MOD | Get appeal details |
| `/eligibility/appeals/{appealId}/review` | PUT | MOD | Review appeal |
| `/eligibility/appeals/student` | GET | STUDENT | Get student's appeals |

---

### Step 4: Eligibility Criteria Manager Service

**File**: `service/EligibilityCriteriaService.java` (250 lines)

**Key Methods**:
```java
public class EligibilityCriteriaService {
    // Create/Update criteria
    public EligibilityCriteria saveCriteria(EligibilityCriteria criteria);
    
    // Get criteria by job
    public EligibilityCriteria getCriteriaByJob(Long jobId);
    
    // Clone criteria from another job
    public EligibilityCriteria cloneCriteria(Long fromJobId, Long toJobId);
    
    // Get criteria templates
    public List<CriteriaTemplate> getTemplates();
    
    // Apply template
    public EligibilityCriteria applyTemplate(Long jobId, String templateName);
    
    // Bulk update criteria
    public void bulkUpdateCriteria(List<EligibilityCriteria> criteria);
    
    // Export criteria as CSV/JSON
    public String exportCriteria(Long jobId, String format);
}
```

---

## 🎨 Frontend Implementation (Steps 5-6)

### Step 5: Student Eligibility Dashboard

**File**: `frontend/src/components/student/EligibilityDashboard.jsx` (500 lines)

**Features**:
- **Status Summary Card**: Overall eligibility summary
- **Eligible Jobs Section**: List of jobs student qualifies for
- **Ineligible Jobs Section**: Jobs student doesn't qualify for (with reasons)
- **Criteria Breakdown**: Detailed view of what passed/failed
- **Appeal Interface**: Submit appeal for ineligible jobs
- **Opportunity Cards**: Job details, salary, requirements, "Apply" button

**State**:
```jsx
const [eligibleJobs, setEligibleJobs] = useState([]);
const [ineligibleJobs, setIneligibleJobs] = useState([]);
const [selectedJob, setSelectedJob] = useState(null);
const [showDetailedReport, setShowDetailedReport] = useState(false);
const [appealOpen, setAppealOpen] = useState(false);
const [appealReason, setAppealReason] = useState('');
const [loading, setLoading] = useState(true);
```

**React Components**:
- `<EligibilityCard>` - Status overview
- `<JobOpportunitiesList>` - Eligible jobs grid
- `<EligibilityCriteria>` - Detailed breakdown
- `<AppealDialog>` - Submit appeal form
- `<AppealHistory>` - Previous appeals status

---

### Step 6: Eligibility Criteria Manager (Admin)

**File**: `frontend/src/components/admin/EligibilityCriteriaManager.jsx` (450 lines)

**Features**:
- **Jobs List**: Select job to manage criteria
- **Criteria Form**: Input fields for each criterion type
- **Template Selection**: Pre-built templates for common criteria
- **Bulk Operations**: Apply same criteria to multiple jobs
- **Preview**: See how many students match criteria
- **History**: Track criteria changes over time

**Form Fields**:
- Min GPA
- Max Backlogs
- Allowed Branches (multi-select)
- Allowed Graduation Years (multi-select)
- Min Internships
- Required Certifications
- Experience Requirements

---

## 🔔 Notification System (Step 7)

**Files**:
- `service/NotificationService.java` (250 lines)
- `service/EmailService.java` (200 lines) - Already exists, extend

**Notification Types**:
1. **New Eligible Job**: "You're eligible for [Job Title] at [Company]"
2. **Eligibility Status Change**: "You are no longer eligible for [Job]"
3. **Appeal Approved**: "Your appeal for [Job] has been approved!"
4. **Appeal Rejected**: "Your appeal for [Job] was not approved"
5. **Criteria Updated**: "Eligibility criteria for [Job] has been updated"

**Delivery Channels**:
- Email notifications
- In-app notifications
- Push notifications (if mobile app exists)

---

## 🛑 Appeals System (Step 8)

**Features**:
- **Appeal Submission**: Student submits appeal with reason and supporting docs
- **Appeal Queue**: Moderator dashboard for reviewing appeals
- **Decision Workflow**: Approve/Reject with comments
- **Notifications**: Notify student of decision
- **Appeal History**: Track all appeals per student

**Appeal Form Fields**:
- Reason for appeal (text area)
- Supporting documents (upload)
- Additional information (optional)

**Appeal Review**:
- View all appeal details
- Download supporting documents
- Approve with comments
- Reject with explanation

---

## 🧪 Testing Documentation (Step 9)

**Test Scenarios** (50+ cases):
- Eligibility checks (GPA, graduation, branch, backlogs)
- Bulk eligibility updates
- Appeal workflows
- Notification sending
- Criteria template application
- Edge cases (boundary values, null handling)
- Multi-tenancy isolation
- Performance (large dataset eligibility checks)

---

## 🚀 Deployment Guide (Step 10)

**Configuration**:
- Database migrations
- Environment variables
- Email service setup
- Notification preferences
- Feature flags for eligibility engine

**Deployment Steps**:
1. Run database migrations
2. Create default criteria templates
3. Set up notification service
4. Deploy backend service
5. Deploy frontend components
6. Run smoke tests
7. Monitor logs

---

## 🔗 Integration Points with PHASE 2

The eligibility engine integrates with:

### Students
- Reads: `student.gpa`, `student.graduation_year`, `student.branch`, `student.backlogs`
- Uses: File verification status from PHASE 2

### Jobs
- Reads: Job requirements, company info
- Creates: Eligibility records for each job

### File Storage (PHASE 2)
- Uses: Verified file status to check verification requirement
- Stores: Appeal documents (supports, PDFs)

### Authentication
- Uses: JWT tokens from PHASE 2 auth system
- Role checks: STUDENT, MODERATOR, ADMIN

---

## 📊 Data Flow Diagram

```
Student Profile
    ↓
    ├─→ GPA, Branch, Graduation Year, Backlogs
    ├─→ File Verification Status (PHASE 2)
    └─→ Internship Count, Certifications
    
    ↓
    
Job Posted
    ↓
    ├─→ Create Eligibility Criteria
    ├─→ Set Requirements (GPA, Branch, etc.)
    └─→ Trigger Eligibility Engine
    
    ↓
    
Eligibility Engine
    ├─→ For each job: For each student: Check criteria
    ├─→ Generate StudentEligibility records
    ├─→ Calculate eligibility_score
    ├─→ Identify failed_criteria
    └─→ Set status (ELIGIBLE/NOT_ELIGIBLE)
    
    ↓
    
Student Dashboard
    ├─→ Display eligible jobs
    ├─→ Display ineligible jobs with reasons
    ├─→ Show eligibility score
    └─→ Allow appeal submission
    
    ↓
    
Appeals System
    ├─→ Student submits appeal
    ├─→ Moderator reviews with documents
    ├─→ Approve/Reject decision
    └─→ Update StudentEligibility status
    
    ↓
    
Notifications
    ├─→ New job eligible → Email student
    ├─→ Eligibility changes → Notify student
    ├─→ Appeal decision → Notify student
    └─→ Criteria update → Notify affected students
```

---

## 🛠️ Tech Stack (Reusing PHASE 2)

**Backend**:
- Spring Boot 3.2.1
- Spring Data JPA
- Spring Security (JWT)
- PostgreSQL 16
- Redis (caching eligibility results)

**Frontend**:
- React 18
- Material-UI
- React Query
- Form validation

**Database**:
- PostgreSQL 16 (new tables)
- Migrations via Flyway/Liquibase

---

## 📈 Performance Considerations

### Database Optimization
- Index on `(student_id, job_id, tenant_id)` for lookups
- Index on `status` for filtering pending appeals
- Paginate results for large datasets

### Caching Strategy
- Cache eligibility results for 24 hours (jobs don't change often)
- Invalidate cache when:
  - Job criteria updated
  - Student profile changes
  - Appeal approved
- Use Redis for cache

### Batch Operations
- Check eligibility for all students when new job posted
- Batch update eligibility when criteria changes
- Use async tasks for long-running operations

---

## 🔒 Security Considerations

### Multi-Tenancy
- All queries filtered by `tenant_id`
- Students can only see own eligibility
- Admins can only manage own tenant's jobs

### Authorization
- STUDENT: View own eligibility, submit appeals
- MODERATOR: Review appeals, view statistics
- ADMIN: Manage criteria, configure system

### Data Validation
- Validate GPA range (0-4.0)
- Validate graduation years (reasonable range)
- Validate branch names against allowed list
- Validate backlog count (non-negative)

---

## 📋 Implementation Checklist

**Backend**:
- [ ] Create domain entities
- [ ] Create JPA repositories
- [ ] Implement EligibilityService
- [ ] Implement EligibilityCriteriaService
- [ ] Create REST controllers
- [ ] Add database migrations
- [ ] Implement notification service
- [ ] Add exception handling
- [ ] Write unit tests

**Frontend**:
- [ ] Create EligibilityDashboard component
- [ ] Create CriteriaManager component
- [ ] Implement appeal submission
- [ ] Add appeal history view
- [ ] Create notification center
- [ ] Add loading states
- [ ] Error handling & validation

**Testing**:
- [ ] Unit tests (services, entities)
- [ ] Integration tests (controllers)
- [ ] E2E tests (complete flows)
- [ ] Performance tests (large datasets)
- [ ] Security tests (authorization)

**Documentation**:
- [ ] API documentation
- [ ] Component documentation
- [ ] Deployment guide
- [ ] User guide (student & admin)
- [ ] Testing documentation

---

## 🎯 Success Criteria

✅ **Completion Definition**:
1. All 10 steps implemented and working
2. Students can view eligible jobs
3. Students can submit appeals
4. Admins can manage criteria
5. All tests passing (50+ scenarios)
6. Performance baseline met (< 500ms eligibility check)
7. Deployed and running on all 6 containers
8. Comprehensive documentation complete

---

## 📅 Timeline Estimate

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| Step 1-2 | 2 days | Domain models + Service |
| Step 3-4 | 2 days | Controllers + Criteria Manager |
| Step 5-6 | 3 days | Frontend components |
| Step 7-8 | 2 days | Notifications + Appeals |
| Step 9-10 | 2 days | Testing + Documentation |
| **Total** | **~2 weeks** | **Complete PHASE 3** |

---

## 🚀 Ready to Begin?

**Start with Step 1**: Create domain entities

Next command: `Implement Step 1: Create EligibilityCriteria, StudentEligibility, EligibilityAppeal, NotificationPreference entities`

---

**PHASE 3 Architecture Plan v1.0**  
**Prepared**: January 30, 2026  
**Status**: Ready for Implementation
