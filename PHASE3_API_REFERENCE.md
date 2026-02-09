# PHASE 3: Eligibility Engine - API Reference Guide

## Base URL
```
http://localhost:8080/api/v1
```

---

## 🎓 STUDENT ENDPOINTS

### Check Student Eligibility
```http
GET /eligibility/check?studentId=xxx&jobId=yyy
Authorization: Bearer {token}
Role: STUDENT, ADMIN, MODERATOR
```
**Response**: `StudentEligibility` object with status, score, failed criteria

### Get Detailed Eligibility Report
```http
GET /eligibility/report?studentId=xxx&jobId=yyy
Authorization: Bearer {token}
Role: STUDENT, ADMIN, MODERATOR
```
**Response**: `EligibilityDetailedReport` with eligibility + criteria + pending appeal status

### Get All Eligible Jobs for Student
```http
GET /eligibility/eligible-jobs?studentId=xxx&page=0&size=10
Authorization: Bearer {token}
Role: STUDENT, ADMIN
```
**Response**: Paginated list of `JobEligibilityView` (jobs student can apply to)

### Get All Ineligible Jobs for Student
```http
GET /eligibility/ineligible-jobs?studentId=xxx&page=0&size=10
Authorization: Bearer {token}
Role: STUDENT, ADMIN
```
**Response**: Paginated list of `JobEligibilityView` (jobs student cannot apply to + appeal option)

### Submit Appeal
```http
POST /eligibility/appeals/submit
Authorization: Bearer {token}
Role: STUDENT
Content-Type: application/json

{
  "studentId": "uuid",
  "jobId": "uuid",
  "reason": "I believe I meet the criteria because...",
  "supportingDocuments": ["fileId1", "fileId2"]
}
```
**Response**: `EligibilityAppeal` object with id, status=PENDING
**Errors**:
- 400: Missing fields
- 409: Active appeal already exists

---

## 👨‍💼 ADMIN ENDPOINTS - Criteria Management

### Create/Update Eligibility Criteria
```http
POST /admin/eligibility/criteria/{jobId}
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
Content-Type: application/json

{
  "minGpa": 3.5,
  "maxBacklogs": 2,
  "minGraduationYear": 2024,
  "allowedBranches": "CSE,ECE,EEE",
  "minPercentage": 65.0,
  "requireVerifiedFiles": true,
  "allowReappear": false,
  "notes": "Additional requirements..."
}
```
**Response**: `EligibilityCriteria` object
**Note**: Automatically recalculates eligibility for all students on this job

### Get Criteria for Job
```http
GET /admin/eligibility/criteria/{jobId}
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: `EligibilityCriteria` object or 404 if not found

### Check if Job Has Criteria
```http
GET /admin/eligibility/criteria/{jobId}/exists
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: `boolean` (true/false)

### Get All Criteria (Paginated)
```http
GET /admin/eligibility/criteria?page=0&size=20&sort=createdAt,desc
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: Paginated list of `EligibilityCriteria`

### Filter Criteria by Company
```http
GET /admin/eligibility/criteria/company/{companyName}?page=0&size=20
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: Paginated list of criteria for that company

### Filter Criteria by GPA Requirement
```http
GET /admin/eligibility/criteria/gpa/{minGpa}?page=0&size=20
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: All criteria with exact GPA requirement

### Get Criteria Requiring Verification
```http
GET /admin/eligibility/criteria/verification-required?page=0&size=20
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: Criteria where verification is mandatory

### Filter Criteria by Branch
```http
GET /admin/eligibility/criteria/branch/{branch}?page=0&size=20
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: Criteria that allow this branch

### Delete Criteria
```http
DELETE /admin/eligibility/criteria/{jobId}
Authorization: Bearer {token}
Role: ADMIN
```
**Response**: 204 No Content
**Note**: Soft delete + clears all student eligibility for this job

### Get Criteria Statistics
```http
GET /admin/eligibility/criteria/stats
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: 
```json
{
  "totalCriteria": 15,
  "criteriaWithVerification": 8,
  "criteriaWithGpaRequirement": 12,
  "criteriaWithBacklogLimit": 10
}
```

---

## 👨‍💼 ADMIN ENDPOINTS - Appeal Management

### Get Eligible Students for Job
```http
GET /eligibility/job/{jobId}/eligible-students?page=0&size=20
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: Paginated list of `StudentEligibilityView` (eligible candidates)

### Count Eligible Students
```http
GET /eligibility/job/{jobId}/eligible-count
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: `long` (number of eligible students)

### Get Pending Appeals
```http
GET /eligibility/appeals/pending?page=0&size=20
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: Paginated list of `EligibilityAppeal` with status=PENDING

### Count Pending Appeals
```http
GET /eligibility/appeals/pending-count
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
```
**Response**: `long` (number of pending appeals)

### Review Appeal (Approve/Reject)
```http
POST /eligibility/appeals/{appealId}/review
Authorization: Bearer {token}
Role: ADMIN, MODERATOR
X-User-ID: {reviewerId}
Content-Type: application/json

{
  "approved": true,
  "comments": "Appeal approved - student shows strong aptitude in relevant coursework."
}
```
**Response**: Updated `EligibilityAppeal` with status=APPROVED or REJECTED
**Side Effects**: 
- If approved: Updates StudentEligibility.status = EXEMPTED, eligible = true
- Student can now apply to job

---

## 📊 Data Models

### EligibilityStatus Enum
```
ELIGIBLE           - Meets all criteria
NOT_ELIGIBLE       - Fails some criteria
UNDER_REVIEW       - Admin manually reviewing
APPEALED           - Student appealed, pending admin decision
EXEMPTED           - Admin granted exemption (appeal approved)
```

### AppealStatus Enum
```
PENDING            - Waiting for admin review
APPROVED           - Appeal accepted, student now eligible
REJECTED           - Appeal denied, student still ineligible
WITHDRAWN          - Student withdrew appeal
```

### StudentEligibility Response
```json
{
  "id": "uuid",
  "studentId": "uuid",
  "jobId": "uuid",
  "eligible": true,
  "eligibilityScore": 85.5,
  "status": "ELIGIBLE",
  "failedCriteria": "",
  "canApply": true,
  "checkedAt": "2024-01-15T10:30:00",
  "expiresAt": "2024-01-22T10:30:00"
}
```

### EligibilityCriteria Response
```json
{
  "id": "uuid",
  "jobId": "uuid",
  "minGpa": 3.5,
  "maxBacklogs": 2,
  "minGraduationYear": 2024,
  "allowedBranches": "CSE,ECE",
  "minPercentage": 65.0,
  "requireVerifiedFiles": true,
  "allowReappear": false,
  "notes": "String notes",
  "isActive": true,
  "createdAt": "2024-01-15T10:00:00",
  "updatedAt": "2024-01-15T10:00:00"
}
```

### EligibilityAppeal Response
```json
{
  "id": "uuid",
  "studentId": "uuid",
  "jobId": "uuid",
  "reason": "I have relevant internship experience...",
  "status": "PENDING",
  "supportingDocuments": "fileId1,fileId2",
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComments": null,
  "appealAccepted": null,
  "createdAt": "2024-01-15T10:30:00"
}
```

---

## 🔄 Typical Workflows

### Student Checks Eligibility & Appeals
1. Student calls: `GET /eligibility/eligible-jobs?studentId=xxx`
2. Sees ineligible job and clicks "Appeal"
3. Calls: `POST /eligibility/appeals/submit` with reason + documents
4. Admin reviews: `GET /eligibility/appeals/pending`
5. Admin calls: `POST /eligibility/appeals/{appealId}/review` with decision
6. Student now eligible and can apply

### Admin Sets Up Criteria
1. Admin calls: `POST /admin/eligibility/criteria/{jobId}` with requirements
2. Service automatically recalculates eligibility for all students
3. Admin can filter by: `GET /admin/eligibility/criteria/company/{name}`
4. Admin checks stats: `GET /admin/eligibility/criteria/stats`
5. Admin can update: `POST /admin/eligibility/criteria/{jobId}` (updates cached scores)

### Recruiter Views Eligible Candidates
1. Recruiter calls: `GET /eligibility/job/{jobId}/eligible-students?page=0&size=50`
2. Gets list of StudentEligibilityView with scores
3. Can filter/sort by eligibilityScore
4. Proceeds with interviews/shortlisting

---

## ⚠️ Error Handling

All endpoints return standard HTTP status codes:
- **200 OK**: Successful GET
- **201 Created**: Successful POST (resource created)
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Validation error (missing fields, invalid values)
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource doesn't exist
- **409 Conflict**: Business logic violation (e.g., duplicate active appeal)
- **500 Internal Server Error**: Server error

---

## 🔐 Authorization

All endpoints require:
- Valid JWT token in `Authorization: Bearer {token}` header
- User must have appropriate role
- Requests automatically filtered by tenant (college isolation)

---

## 📝 Notes

- All timestamps are in UTC ISO 8601 format
- All IDs are UUID v4 format
- Pagination is 0-indexed
- Sorting: `field,asc` or `field,desc`
- CSV fields (allowedBranches, failedCriteria) use comma + optional space as delimiter
