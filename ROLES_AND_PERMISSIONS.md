# Placement OS - User Roles & Permissions Guide

## 📋 Overview
The system has **4 different user roles** with distinct permissions and responsibilities. Each role has specific dashboards, features, and API access levels.

---

## 👨‍💼 **1. SUPER ADMIN** (superadmin@placement-os.com)

### What is it?
- **System-level administrator** with highest privileges
- Manages the entire Placement OS platform
- Can oversee multiple colleges/tenants
- Performs critical system tasks

### Key Responsibilities:
✅ **Tenant Management**
  - Create/edit/delete college/tenant accounts
  - Manage tenant subscriptions
  - Configure tenant settings
  - Monitor all tenants' data

✅ **System-wide Controls**
  - View platform analytics across all colleges
  - Manage system configuration
  - Monitor platform health
  - Perform system maintenance

✅ **User Administration**
  - Create/delete any user account
  - Assign roles to admins
  - Manage permissions across system
  - View all users globally

### Dashboard Features:
- System-wide analytics
- All colleges overview
- User management panel
- System settings
- Audit logs

### API Access:
- All endpoints accessible
- No restrictions

### Example Tasks:
- "Onboard a new college to Placement OS"
- "View all placements across all colleges"
- "Create an ADMIN account for Tech Institute"

---

## 🏢 **2. ADMIN** (admin@techinstit.com)

### What is it?
- **College/Tenant-level administrator**
- Manages operations for their specific college only
- Responsible for placement drive setup
- Oversees overall placement process

### Key Responsibilities:
✅ **Drive/Job Management**
  - Create new placement drives (jobs)
  - Set eligibility criteria (CGPA, backlogs, departments)
  - Update drive details
  - Close/cancel drives
  - View all applications

✅ **User Management** (Within their college)
  - Create moderator accounts
  - Assign moderators to departments
  - Create/manage student accounts
  - Manage user statuses

✅ **Analytics & Reports**
  - View placement statistics
  - Monitor placement progress
  - Generate reports per department
  - Track offered students

✅ **Department Management**
  - Create/manage departments
  - Assign department heads
  - Configure department settings

### Dashboard Features:
- **Admin Dashboard** shows:
  - Total students count
  - Active placement drives
  - Offers generated
  - Recent drives table
  - Department-wise statistics
  - User management panel

### API Access:
- POST /api/v1/admin/drives (create drives)
- GET /api/v1/admin/analytics
- PUT /api/v1/admin/users/{userId}/role
- DELETE /api/v1/admin/users/{userId}

### Example Tasks:
- "Create a drive for Google with 8.0+ CGPA requirement"
- "Add a new moderator for CS department"
- "View placement statistics for this semester"
- "Create a batch of student accounts"

---

## 👨‍🏫 **3. MODERATOR** (mod.cs@techinstit.com)

### What is it?
- **Department-level coordinator**
- Manages placement process for their specific department
- Reviews and approves/rejects student applications
- One moderator per department (enforced by database)

### Key Responsibilities:
✅ **Application Verification**
  - View applications for their department's students
  - Approve eligible applications
  - Reject ineligible applications
  - Add rejection reasons

✅ **Department Analytics**
  - View department-wise statistics
  - Track student placement progress
  - Monitor pending verifications

✅ **Student Placement Marking**
  - Mark students as placed (after offer acceptance)
  - Manage student status

✅ **Verification Queue**
  - Handle verification queue for applications
  - Approve/reject applications in queue
  - Broadcast messages to students

### Dashboard Features:
- **Moderator Dashboard** shows:
  - Verification queue (applications pending approval)
  - Department statistics
  - Pending applications count
  - Student placement status
  - Department-wise placement percentage

### API Access:
- GET /api/v1/moderator/verification-queue
- POST /api/v1/moderator/approve/{applicationId}
- POST /api/v1/moderator/reject/{applicationId}
- GET /api/v1/moderator/department-stats

### Example Tasks:
- "Review 5 pending applications in verification queue"
- "Approve John's application - he meets all criteria"
- "Reject Priya's application - CGPA is below 8.0"
- "Mark Rohan as placed after offer acceptance"

### Restrictions:
- ❌ Cannot create jobs/drives (Admin only)
- ❌ Cannot create users (Admin only)
- ❌ Can only see their department's students
- ❌ Cannot approve/reject applications outside their department

---

## 👨‍🎓 **4. STUDENT** (rohan@techinstit.com, priya@techinstit.com)

### What is it?
- **Individual student account**
- Searches for placement opportunities
- Applies for jobs/drives
- Tracks application status
- Uploads resume

### Key Responsibilities:
✅ **Profile Management**
  - Update personal information
  - Upload/update resume (to AWS S3)
  - View own profile (CGPA, backlogs, roll number)
  - Update skills and details

✅ **Job Search & Application**
  - Browse all available drives/jobs
  - Check eligibility for each job
  - Apply for eligible jobs
  - View real-time eligibility status
  - See eligibility failure reasons (if not eligible)

✅ **Application Tracking**
  - View submitted applications
  - Check application status:
    - APPLIED → Moderator reviewing
    - SHORTLISTED → Passed verification
    - INTERVIEW → Scheduled for interview
    - OFFERED → Got offer letter
    - ACCEPTED → Accepted offer (placed!)
    - REJECTED → Application rejected

✅ **Offer Management**
  - Accept offer (becomes PLACED)
  - Reject offer
  - View offer letter

### Dashboard Features:
- **Student Dashboard** shows:
  - Personal profile section
  - Job feed (all available drives)
  - **Real-time eligibility checking**:
    - Green checkmark if eligible
    - Red X if not eligible
    - Shows exact reason ("CGPA too low", "too many backlogs", etc.)
  - "My Applications" section
  - Application status badges
  - Placement status

### API Access:
- GET /api/v1/students/me (own profile)
- PUT /api/v1/students/me (update profile)
- POST /api/v1/students/resume (upload resume)
- GET /api/v1/jobs (view all jobs)
- GET /api/v1/jobs/{jobId}/eligibility (check eligibility)
- POST /api/v1/students/applications (apply for job)
- GET /api/v1/students/applications (view own applications)

### Example Tasks:
- "View my profile and update CGPA"
- "Browse all available jobs"
- "Check if I'm eligible for Google drive"
- "Apply for Microsoft job"
- "Track status of my applications"
- "Accept job offer from Google"

### Restrictions:
- ❌ Cannot view other students' profiles
- ❌ Cannot create/edit jobs
- ❌ Cannot approve/reject applications
- ❌ Cannot create user accounts
- ⚠️ Cannot apply for job if not eligible
- ⚠️ One-Offer Policy: After accepting one offer, becomes PLACED, cannot apply to more jobs

---

## 📊 **Permission Matrix**

| Feature | SUPER_ADMIN | ADMIN | MODERATOR | STUDENT |
|---------|:-:|:-:|:-:|:-:|
| **Create Drives** | ✅ | ✅ | ❌ | ❌ |
| **Create Users** | ✅ | ✅ | ❌ | ❌ |
| **Create Moderators** | ✅ | ✅ | ❌ | ❌ |
| **Approve Applications** | ✅ | ✅ | ✅ | ❌ |
| **View All Drives** | ✅ | ✅ | ✅ | ✅ |
| **Apply for Job** | ❌ | ❌ | ❌ | ✅ |
| **View Own Applications** | ❌ | ❌ | ❌ | ✅ |
| **View Dept Statistics** | ✅ | ✅ | ✅ | ❌ |
| **View Platform Analytics** | ✅ | ❌ | ❌ | ❌ |
| **Manage Tenants** | ✅ | ❌ | ❌ | ❌ |
| **Manage Departments** | ✅ | ✅ | ❌ | ❌ |
| **View Verification Queue** | ✅ | ✅ | ✅ | ❌ |

---

## 🔄 **Typical User Journey by Role**

### Super Admin Journey:
1. Login to system
2. View all colleges
3. Create new college (tenant)
4. Assign Admin to college
5. Monitor platform health

### Admin Journey:
1. Login to college dashboard
2. Create placement drive (Google, Microsoft, etc.)
3. Set eligibility: 8.0+ CGPA, 0 backlogs, CS + ECE depts
4. Assign moderators to departments
5. View analytics: "100 students, 5 drives, 20 placed"
6. View all applications

### Moderator Journey:
1. Login to moderator dashboard
2. See verification queue: "5 applications pending"
3. Review Rohan's application → APPROVE (meets criteria)
4. Review Priya's application → REJECT (CGPA too low)
5. View dept stats: "50 students, 10 placed, 80% eligible"
6. Mark placed students after offer acceptance

### Student Journey:
1. Login to student dashboard
2. **Check profile**: "Roll: CS/001, CGPA: 8.5, Backlogs: 0"
3. **Browse jobs**: See 3 active drives
4. **Check eligibility**: 
   - Google: ✅ ELIGIBLE (8.5 > 8.0)
   - Microsoft: ✅ ELIGIBLE (8.5 > 7.5)
   - Facebook: ❌ NOT ELIGIBLE (only ECE dept)
5. **Apply** for Google
6. **Track status**: "Applied → Approved → Shortlisted → Offered → Accepted"
7. **Status**: Now PLACED ✅

---

## 🎯 **Key Rules & Constraints**

### One-Offer Policy
- ⚠️ **Once a student accepts ANY offer** → becomes PLACED
- ❌ Cannot apply to more jobs after accepting
- Prevents multiple placements for same student

### Eligibility Engine
- ✅ Automatically checks:
  - Minimum CGPA requirement
  - Maximum backlog count
  - Department restrictions
- 🚫 Blocks ineligible applications
- Shows failure reason to student

### Moderator Constraint
- 🔒 **One active moderator per department** (database enforces)
- Cannot assign 2 moderators to same department
- When assigning new moderator, old one is deactivated

### Multi-Tenancy
- 🏢 Every college is isolated
- Admin can only see their college's data
- Moderators see only their department's students
- Students see only their own applications

---

## 💡 **Example Scenario**

**Situation**: Tech Institute's placement drive

1. **SUPER_ADMIN** creates tenant "Tech Institute"
2. **SUPER_ADMIN** assigns **ADMIN** (admin@techinstit.com)
3. **ADMIN** creates departments: CS, ECE, IT
4. **ADMIN** assigns **MODERATORS** to each department
5. **ADMIN** creates job drive: "Google | 8.0+ CGPA | CS + ECE only"
6. **STUDENTS** login and see job
7. **STUDENT** Rohan (8.5 CGPA, CS): ✅ Eligible → Applies
8. **STUDENT** Priya (7.2 CGPA, ECE): ❌ Not eligible (7.2 < 8.0) → Cannot apply
9. **MODERATOR** (CS) reviews applications: Approves Rohan
10. **STUDENT** Rohan gets offer → **Accepts** → **PLACED** ✅
11. Now Rohan cannot apply to other jobs (One-Offer Policy)
12. **ADMIN** views analytics: "1 offer, 50% placement rate in CS"

---

## 📞 **Who to Contact for What**

| Question | Ask |
|----------|-----|
| "How do I apply for a job?" | **Student Help**: Login and go to Jobs tab |
| "How do I approve applications?" | **Moderator Guide**: Login to verification queue |
| "How do I create a placement drive?" | **Admin Guide**: Use Admin Dashboard |
| "How do I manage the whole platform?" | **Super Admin**: System configuration |
| "Why can't I apply?" | **Student**: Check eligibility criteria on job listing |
| "How is my department doing?" | **Moderator**: Check Department Stats |

---

**Ready to test? Use these credentials:**
- Super Admin: superadmin@placement-os.com / InitialSecurePass123!
- Admin: testadmin@placement-os.com / TestPass123!
- Student: rohan@techinstit.com (needs to be recreated via signup)
