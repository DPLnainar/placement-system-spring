# Multi-Level Admin System - Quick Reference Guide

## 🎯 Quick Navigation

### SuperAdmin Dashboard
**URL:** `http://localhost:4091/superadmin`  
**Access:** SuperAdmin role only

**Tabs:**
1. **💼 College Management** - Create, edit, delete colleges and assign admins
2. **📊 Dashboard** - System-wide analytics (coming soon)

### Admin Dashboard
**URL:** `http://localhost:4091/admin`  
**Access:** Admin or SuperAdmin role

**Tabs:**
1. **📊 Analytics** - College placement metrics
2. **💼 Jobs** - Create and manage job postings
3. **📋 Applications** - Review student applications
4. **👥 Moderators** - Create and manage moderators
5. **⚙️ Settings** - Configure college settings

---

## 🚀 Getting Started

### 1. SuperAdmin Creates a College

```bash
POST http://localhost:4090/api/v1/superadmin/colleges
Content-Type: application/json
Authorization: Bearer {superAdminToken}

{
  "name": "MIT Chennai",
  "domainUrl": "mit-chennai.com",
  "address": "123 Tech Street",
  "phone": "+91-44-12345678",
  "website": "https://mit-chennai.edu",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "country": "India",
  "subscriptionType": "PRO",
  "tenantStatus": "ACTIVE"
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "MIT Chennai",
  "domainUrl": "mit-chennai.com",
  "subscriptionType": "PRO",
  "tenantStatus": "ACTIVE",
  "createdAt": "2024-12-20T10:30:00Z"
}
```

---

### 2. SuperAdmin Assigns Admin to College

```bash
POST http://localhost:4090/api/v1/superadmin/colleges/{collegeId}/admin?adminId={adminUserId}&isPrimary=true
Authorization: Bearer {superAdminToken}
```

**Response:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440111",
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "adminId": "770e8400-e29b-41d4-a716-446655440222",
  "isPrimary": true,
  "isActive": true,
  "assignedDate": "2024-12-20T10:35:00Z"
}
```

---

### 3. Admin Creates Moderators

```bash
POST http://localhost:4090/api/v1/admin/moderators
Content-Type: application/json
Authorization: Bearer {adminToken}

{
  "firstName": "Dr.",
  "lastName": "Sharma",
  "email": "dr.sharma@mit-chennai.edu",
  "phone": "+91-99999999",
  "department": "CSE"
}
```

**Response:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440333",
  "firstName": "Dr.",
  "lastName": "Sharma",
  "email": "dr.sharma@mit-chennai.edu",
  "role": "MODERATOR",
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "isActive": true,
  "createdAt": "2024-12-20T10:40:00Z"
}
```

---

### 4. Admin Creates a Job

```bash
POST http://localhost:4090/api/v1/admin/jobs
Content-Type: application/json
Authorization: Bearer {adminToken}

{
  "companyName": "Google",
  "role": "Software Engineer",
  "ctc": 15.5,
  "minCgpa": 3.5,
  "maxBacklogs": 0,
  "location": "Bangalore",
  "jobDescription": "...",
  "jobCategory": "FULL_TIME",
  "applicationDeadline": "2024-12-31T23:59:59Z"
}
```

---

### 5. Admin Reviews Applications

```bash
GET http://localhost:4090/api/v1/admin/applications?page=0&size=10
Authorization: Bearer {adminToken}

# Filter by job
GET http://localhost:4090/api/v1/admin/applications/jobs/{jobId}

# Accept application (creates offer)
POST http://localhost:4090/api/v1/admin/applications/{applicationId}/offer
Content-Type: application/json
Authorization: Bearer {adminToken}

{
  "ctc": 15.5,
  "baseSalary": 12.0,
  "bonus": 3.5
}
```

---

### 6. View Analytics

```bash
GET http://localhost:4090/api/v1/admin/analytics/placements
Authorization: Bearer {adminToken}

# Response
{
  "totalStudents": 120,
  "placedStudents": 108,
  "placementPercentage": 90.0,
  "averageCTC": 13.2,
  "highestCTC": 25.0,
  "totalApplications": 450,
  "pendingApplications": 42,
  "activeJobs": 15,
  "totalJobs": 45,
  "totalCompanies": 12
}
```

---

## 🔗 Complete API Reference

### SuperAdmin Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/superadmin/colleges` | Create college |
| GET | `/api/v1/superadmin/colleges` | List colleges (paginated) |
| GET | `/api/v1/superadmin/colleges/search?q=term` | Search colleges |
| GET | `/api/v1/superadmin/colleges/status?status=ACTIVE` | Filter by status |
| GET | `/api/v1/superadmin/colleges/subscription?type=PRO` | Filter by subscription |
| GET | `/api/v1/superadmin/colleges/{id}` | Get college details |
| PUT | `/api/v1/superadmin/colleges/{id}` | Update college |
| DELETE | `/api/v1/superadmin/colleges/{id}` | Delete college |
| POST | `/api/v1/superadmin/colleges/{id}/admin?adminId=X&isPrimary=true` | Assign admin |
| GET | `/api/v1/superadmin/colleges/{id}/admin` | List college admins |
| DELETE | `/api/v1/superadmin/colleges/{id}/admin/{adminId}` | Remove admin |
| GET | `/api/v1/superadmin/colleges/{id}/stats` | Get college stats |
| GET | `/api/v1/superadmin/colleges/overview/stats` | Get system stats |

### Admin Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/admin/moderators` | Create moderator |
| GET | `/api/v1/admin/moderators` | List moderators |
| GET | `/api/v1/admin/moderators/search?q=term` | Search moderators |
| GET | `/api/v1/admin/moderators/{id}` | Get moderator |
| PUT | `/api/v1/admin/moderators/{id}` | Update moderator |
| DELETE | `/api/v1/admin/moderators/{id}` | Delete moderator |
| GET | `/api/v1/admin/moderators/department/{name}` | Get by department |
| GET | `/api/v1/admin/moderators/stats` | Get moderator stats |
| POST | `/api/v1/admin/jobs` | Create job |
| GET | `/api/v1/admin/jobs` | List jobs |
| PUT | `/api/v1/admin/jobs/{id}` | Update job |
| DELETE | `/api/v1/admin/jobs/{id}` | Delete job |
| PATCH | `/api/v1/admin/jobs/{id}/publish` | Publish job |
| PATCH | `/api/v1/admin/jobs/{id}/close` | Close job |
| GET | `/api/v1/admin/jobs/{id}/stats` | Get job stats |
| GET | `/api/v1/admin/applications` | List applications |
| GET | `/api/v1/admin/applications/{id}` | Get application |
| PUT | `/api/v1/admin/applications/{id}/status` | Update status |
| POST | `/api/v1/admin/applications/{id}/reject` | Reject with reason |
| POST | `/api/v1/admin/applications/{id}/offer` | Create offer |
| GET | `/api/v1/admin/analytics/placements` | Placement analytics |
| GET | `/api/v1/admin/analytics/salary` | Salary stats |
| GET | `/api/v1/admin/analytics/placement-percentage` | Placement % |
| GET | `/api/v1/admin/settings` | Get all settings |
| GET | `/api/v1/admin/settings/{key}` | Get setting value |
| POST | `/api/v1/admin/settings` | Update setting |

---

## 🎭 Role Hierarchy

```
┌──────────────────────────────────────────────┐
│           SuperAdmin                         │
│  - System-wide access                        │
│  - Can create/delete colleges                │
│  - Can assign/remove admins                  │
│  - Can view all data                         │
└──────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────┐
│     Admin (College-level)                    │
│  - College-scoped access                     │
│  - Can create jobs                           │
│  - Can review applications                   │
│  - Can create/manage moderators              │
│  - Can view college analytics                │
└──────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────┐
│   Moderator (Department-level)               │
│  - College-scoped access                     │
│  - Can verify student files                  │
│  - Can view students                         │
│  - Can assist with placement process         │
└──────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────┐
│        Student                               │
│  - Personal access only                      │
│  - Can apply for jobs                        │
│  - Can upload documents                      │
│  - Can view own offers                       │
└──────────────────────────────────────────────┘
```

---

## 🔑 Key Features

### ✅ College Management
- Create/edit/delete colleges
- Track subscription type (STARTER/PRO/ENTERPRISE)
- Manage college status (ACTIVE/INACTIVE/SUSPENDED)
- View college statistics
- Search and filter colleges

### ✅ Admin Assignment
- Assign multiple admins to one college
- Set primary admin for default context
- Remove admin access
- List all admins for a college

### ✅ Moderator Management
- Create moderators per college
- Assign to departments
- Track active moderator count
- Search by name/email
- Edit/deactivate moderators

### ✅ Tenant Isolation
- Each college has isolated data
- Jobs belong to colleges
- Applications belong to colleges
- Analytics scoped to colleges
- No cross-college data leakage

### ✅ Role-Based Access
- SuperAdmin: Full system access
- Admin: College-level access
- Moderator: Department-level access
- Student: Personal access only

---

## 🐛 Troubleshooting

### Problem: Cannot create college
**Solution:** Ensure you're logged in as SuperAdmin
```
Authorization: Bearer {superAdminToken}
```

### Problem: Moderators not appearing
**Solution:** Check that you're querying as an Admin for that college
- TenantContext must be set to correct college
- Moderator must be in same college

### Problem: Cross-tenant data visible
**Solution:** This shouldn't happen - tenant isolation is enforced at:
1. Database level (tenant_id foreign keys)
2. Service level (TenantContext filtering)
3. Authorization level (@PreAuthorize annotations)

### Problem: Admin cannot access college data
**Solution:** Verify admin is assigned to college
```bash
GET /api/v1/superadmin/colleges/{collegeId}/admin
```

---

## 📞 Support

### Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| 401 Unauthorized | Check JWT token validity |
| 403 Forbidden | Check role permissions |
| 404 Not Found | Check resource ID and college |
| 500 Server Error | Check server logs |

### Key Imports for Frontend
```javascript
import CollegeManagementPanel from './components/superadmin/CollegeManagementPanel';
import AdminModeratorManagementPanel from './components/admin/AdminModeratorManagementPanel';
import SuperadminDashboard from './components/superadmin/SuperadminDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
```

### Key Services for Backend
```java
import com.placementos.service.CollegeManagementService;
import com.placementos.service.ModeratorManagementService;
import com.placementos.api.controller.CollegeManagementController;
import com.placementos.api.controller.ModeratorManagementController;
```

---

## ✨ Next Steps

1. **Test the System**
   - Create a test college
   - Assign a test admin
   - Create test moderators
   - Verify data isolation

2. **Deploy to Production**
   - Run database migrations
   - Update environment variables
   - Deploy backend and frontend

3. **PHASE 3: Eligibility Engine**
   - Implement eligibility checking
   - Build recommendation engine
   - Add eligibility reports

---

## 📚 Documentation

- [Multi-Level Admin System - Complete Documentation](./MULTI_LEVEL_ADMIN_COMPLETE.md)
- [Tenant Isolation Verification](./TENANT_ISOLATION_VERIFICATION.md)
- [Admin Dashboard Documentation](./ADMIN_DASHBOARD_COMPLETE.md)
- [Quick Reference - Credentials & Workflows](./QUICK_REFERENCE.md)

