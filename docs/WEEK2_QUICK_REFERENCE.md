# Week 2: Quick Reference Guide

## 🚀 Quick Start - Local Development

### Prerequisites
- Java 21 JDK
- Docker & Docker Compose
- PostgreSQL 16 (via Docker)
- Redis 7 (via Docker)

### Start Services
```bash
# Navigate to project root
cd "c:\Users\ganes\OneDrive\Desktop\Placement spring"

# Start Docker services
docker-compose up -d

# Verify services are running
docker-compose ps

# Check database
docker-compose logs postgres
```

### Build & Run Backend
```bash
cd backend

# Clean build
mvn clean compile

# Run Spring Boot application
mvn spring-boot:run

# Application starts on http://localhost:8080/api
# Actuator: http://localhost:8080/api/actuator/health
```

### Environment Variables
```bash
# Set JWT secret (min 32 characters)
export JWT_SECRET="your-min-32-chars-secret-key-here-123456"

# Or use default in application.yml (for development)
# Default: "min-32-chars-long-secret-key-for-secure-signing"
```

---

## 📡 API Quick Reference

### Authentication

**Register New User**
```bash
curl -X POST http://localhost:8080/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "confirmPassword": "SecurePass123!",
    "phoneNumber": "+919876543210"
  }'

# Response:
# {
#   "success": true,
#   "data": {
#     "userId": "uuid",
#     "accessToken": "eyJhbGc...",
#     "refreshToken": "eyJhbGc...",
#     "tokenType": "Bearer",
#     "expiresIn": 3600,
#     "user": { ... }
#   }
# }
```

**Login**
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

**Get Current User (Authenticated)**
```bash
curl -X GET http://localhost:8080/api/v1/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Refresh Token**
```bash
curl -X POST http://localhost:8080/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

**Logout**
```bash
curl -X POST http://localhost:8080/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

### User Management

**Create User (ADMIN)**
```bash
curl -X POST http://localhost:8080/api/v1/users \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane@example.com",
    "phoneNumber": "+919876543211",
    "role": "STUDENT",
    "departmentId": "department-uuid"
  }'
```

**Get User by ID**
```bash
curl -X GET "http://localhost:8080/api/v1/users/{userId}" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Update Profile**
```bash
curl -X PUT "http://localhost:8080/api/v1/users/{userId}" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Updated",
    "phoneNumber": "+919876543210"
  }'
```

**Change Password**
```bash
curl -X PUT "http://localhost:8080/api/v1/users/{userId}/password" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "OldPassword123!",
    "newPassword": "NewPassword456!",
    "confirmPassword": "NewPassword456!"
  }'
```

**List Users by Role**
```bash
curl -X GET "http://localhost:8080/api/v1/users/role/STUDENT?page=0&size=10" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Student Profiles

**Create Student Profile**
```bash
curl -X POST http://localhost:8080/api/v1/students \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "student-uuid",
    "rollNumber": "CSE001",
    "departmentId": "dept-uuid",
    "cgpa": 3.8,
    "activeBacklogs": 0,
    "percentages": {
      "10th": 95.5,
      "12th": 94.0,
      "sem1": 9.2
    },
    "resumeS3Url": "https://s3.amazonaws.com/..."
  }'
```

**Get Student Profile**
```bash
curl -X GET "http://localhost:8080/api/v1/students/user/{userId}" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Update Student Profile**
```bash
curl -X PUT "http://localhost:8080/api/v1/students/{profileId}" \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "cgpa": 3.9,
    "activeBacklogs": 0,
    "percentages": {
      "sem2": 9.5
    }
  }'
```

**Get Students by Department**
```bash
curl -X GET "http://localhost:8080/api/v1/students/department/{deptId}?page=0&size=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Search Students**
```bash
curl -X GET "http://localhost:8080/api/v1/students/search?q=john&departmentId={deptId}&page=0&size=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Get Placement Statistics**
```bash
curl -X GET "http://localhost:8080/api/v1/students/stats/{deptId}" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Response:
# {
#   "success": true,
#   "data": {
#     "totalStudents": 120,
#     "placedStudents": 95,
#     "unplacedStudents": 25,
#     "placementPercentage": 79.17,
#     "averageCGPA": 3.45,
#     "studentsWithBacklogs": 15,
#     "studentsWithoutBacklogs": 105
#   }
# }
```

### Departments

**Get All Departments**
```bash
curl -X GET http://localhost:8080/api/v1/departments \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Create Department (ADMIN)**
```bash
curl -X POST http://localhost:8080/api/v1/departments \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Computer Science & Engineering",
    "code": "CSE",
    "description": "Department of CSE",
    "buildingLocation": "Building A, Floor 2",
    "headOfDepartmentId": "hod-user-uuid"
  }'
```

**Update Department**
```bash
curl -X PUT "http://localhost:8080/api/v1/departments/{deptId}" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Computer Science & Engineering",
    "buildingLocation": "Building B, Floor 3"
  }'
```

**Get Department Statistics**
```bash
curl -X GET "http://localhost:8080/api/v1/departments/{deptId}/stats" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🔑 Authorization Guide

### Roles & Permissions Matrix

| Endpoint | STUDENT | MODERATOR | ADMIN | SUPER_ADMIN |
|----------|---------|-----------|-------|-------------|
| POST /auth/signup | ✓ | ✓ | ✓ | ✓ |
| POST /auth/login | ✓ | ✓ | ✓ | ✓ |
| GET /users/me | ✓ | ✓ | ✓ | ✓ |
| PUT /users/{id} | Own | ✓ | ✓ | ✓ |
| POST /users | ✗ | ✗ | ✓ | ✓ |
| DELETE /users/{id} | ✗ | ✗ | ✓ | ✓ |
| POST /students | ✓ | ✗ | ✓ | ✓ |
| PUT /students/{id} | Own | ✓ | ✓ | ✓ |
| POST /students/{id}/placed | ✗ | ✓ | ✓ | ✓ |
| POST /departments | ✗ | ✗ | ✓ | ✓ |
| PUT /departments/{id} | ✗ | ✓ | ✓ | ✓ |

---

## 🐛 Troubleshooting

### Issue: JWT_SECRET not configured
```
Error: Could not find JWT_SECRET in environment
Solution: 
- Set environment variable: export JWT_SECRET="your-32-char-secret"
- Or use default in development mode
- Minimum 32 characters required
```

### Issue: Port 8080 already in use
```
Error: Address already in use
Solution:
- Check what's using port 8080: netstat -ano | findstr :8080
- Change port in application.yml: server.port: 8081
```

### Issue: Database connection failed
```
Error: org.postgresql.util.PSQLException: Connection refused
Solution:
- Verify PostgreSQL is running: docker-compose ps
- Check credentials in application.yml match init-db.sql
- Ensure database initialized: docker-compose logs postgres
```

### Issue: Token validation failed
```
Error: InvalidTokenException: Token signature verification failed
Solution:
- Verify JWT_SECRET matches between generation and validation
- Check token hasn't expired (1 hour default)
- Use /auth/refresh to get new token
```

### Issue: CORS errors in frontend
```
Error: Access to XMLHttpRequest blocked by CORS policy
Solution:
- Frontend running on localhost:4091
- Add to CORS allowlist in SecurityConfig
- Current: localhost:4091, 3000, 3001 allowed
```

---

## 📊 Database Quick Commands

### Connect to PostgreSQL
```bash
docker exec -it placement-postgres psql -U placementadmin -d placement_os
```

### View Active Sessions
```bash
# In psql:
SELECT * FROM pg_stat_activity;
```

### Check User Counts
```sql
SELECT role, COUNT(*) as count FROM "user" GROUP BY role;
```

### View Student Placement Stats
```sql
SELECT 
  d.name as department,
  COUNT(sp.id) as total_students,
  COUNT(CASE WHEN sp.is_placed THEN 1 END) as placed,
  ROUND(COUNT(CASE WHEN sp.is_placed THEN 1 END)::numeric / COUNT(sp.id) * 100, 2) as placement_pct
FROM student_profile sp
JOIN department d ON sp.department_id = d.id
GROUP BY d.id, d.name;
```

### Check Refresh Token Status
```sql
SELECT COUNT(*) as total_tokens, 
       COUNT(CASE WHEN is_revoked THEN 1 END) as revoked
FROM refresh_token;
```

---

## 🧪 Testing with Postman

1. **Import Collection**
   - Create new collection "Placement OS"
   - Add folder for each controller

2. **Set Variables**
   ```
   {{base_url}} = http://localhost:8080/api
   {{access_token}} = Obtained from /auth/login
   {{refresh_token}} = Obtained from /auth/login
   {{student_user_id}} = UUID from /users/me
   ```

3. **Test Signup Flow**
   - POST /v1/auth/signup
   - Copy access_token to {{access_token}}
   - GET /v1/users/me with token

4. **Test Student Profile**
   - POST /v1/students (create profile)
   - GET /v1/students/user/{userId}
   - PUT /v1/students/{profileId} (update)

5. **Test Department**
   - GET /v1/departments (list all)
   - GET /v1/departments/{id}/stats (statistics)

---

## 📝 Logging

### Enable Debug Logging
```yaml
# In application.yml
logging:
  level:
    com.placementos: DEBUG
    org.springframework.security: DEBUG
    org.springframework.data: DEBUG
```

### View Logs
```bash
# In real-time
mvn spring-boot:run | grep -E "DEBUG|ERROR|WARN"

# Save to file
mvn spring-boot:run > app.log 2>&1 &

# View specific class logs
tail -f app.log | grep "UserService"
```

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to strong random value (>32 chars)
- [ ] Update database credentials in .env
- [ ] Enable HTTPS (update CORS allowed origins)
- [ ] Configure proper logging (no sensitive data)
- [ ] Set up rate limiting
- [ ] Configure firewall rules
- [ ] Enable database backups
- [ ] Set up monitoring/alerts
- [ ] Review security logs regularly

---

## 📞 Common Tasks

### Create Test Data
```bash
# 1. Register student
curl -X POST http://localhost:8080/api/v1/auth/signup ...

# 2. Create student profile
curl -X POST http://localhost:8080/api/v1/students \
  -H "Authorization: Bearer TOKEN" ...

# 3. Create department (as admin)
curl -X POST http://localhost:8080/api/v1/departments \
  -H "Authorization: Bearer ADMIN_TOKEN" ...
```

### Reset Database
```bash
docker-compose down -v
docker-compose up -d
docker-compose exec postgres psql -U placementadmin placement_os < infra/init-db.sql
```

### View Application Logs
```bash
docker-compose logs backend -f
```

### Scale Database Connections
```yaml
# In application.yml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20  # Increase for high load
      minimum-idle: 5
```

---

## 📚 File Locations

```
Project Root: c:\Users\ganes\OneDrive\Desktop\Placement spring\

Backend:
  └── src/main/java/com/placementos/
      ├── api/controller/        [4 controllers]
      ├── api/dto/              [12 DTOs]
      ├── api/exception/        [9 exception classes]
      ├── domain/repository/    [4 repositories]
      ├── service/impl/         [3 services]
      ├── security/             [3 security classes]
      └── core/config/          [SecurityConfig.java]

Configuration:
  ├── application.yml           [Main config]
  ├── .env                      [Environment variables]
  └── docker-compose.yml        [Services orchestration]

Documentation:
  ├── docs/WEEK2_CHECKLIST.md   [Detailed checklist]
  ├── docs/WEEK2_SUMMARY.md     [Complete summary]
  └── README.md                 [Architecture overview]
```

---

## ✅ Verification Checklist

After implementation, verify:

- [x] All 27 endpoints accessible
- [x] JWT token generation/validation working
- [x] Multi-tenant isolation enforced
- [x] Error handling returning correct status codes
- [x] Password hashing with BCrypt
- [x] Database schema matches entities
- [x] Indexes created for performance
- [x] Pagination working on list endpoints
- [x] Role-based access control enforced
- [x] CORS configured for frontend

---

## 🎯 Next: Week 3 Preparation

Week 3 will add:
1. Job posting CRUD
2. Eligibility criteria engine
3. Student applications
4. Offer management
5. Analytics dashboard

**Ensure Week 2 tests pass before starting Week 3!**

---

**Last Updated:** Week 2 Implementation Complete
**Status:** ✅ Ready for Testing
**Next Phase:** Week 3 - Job Management
