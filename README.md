# Placement OS - Enterprise Edition (v2.1)

Multi-Tenant SaaS platform for campus recruitment digitization.

## Architecture Overview

```
┌─────────────────┐
│   Frontend      │ (React 18 + Vite)
│  :4091          │
└────────┬────────┘
         │
    ┌────▼─────────────────────┐
    │  Spring Boot 3.2 Backend  │
    │  Java 21 LTS             │
    │  :4090                   │
    └────┬──────────────────────┘
         │
    ┌────┴─────────────┬──────────────┐
    │                  │              │
┌───▼────────┐  ┌─────▼──────┐  ┌────▼────────┐
│ PostgreSQL │  │   Redis    │  │  AWS S3     │
│ :5432      │  │  :6379     │  │ (Files)     │
└────────────┘  └────────────┘  └─────────────┘
```

## Safe Port Mapping

| Service | Port | Status |
|---------|------|--------|
| Backend (Spring Boot) | 4090 | ✅ |
| Frontend (React) | 4091 | ✅ |
| PostgreSQL | 5432 | ✅ |
| Redis | 6379 | ✅ |

> **Note:** Avoiding zombie-affected ports 8080-8085 and conflicting ports 3000, 9090.

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Java 21 (for local development without Docker)
- Node.js 20+ (for local frontend development without Docker)

### Local Development with Docker

```bash
# 1. Clone and navigate to project
cd "Placement spring"

# 2. Start Docker services (PostgreSQL, Redis, Backend, Frontend)
docker-compose up --build

# 3. Frontend available at: http://localhost:4091
# 4. Backend API at: http://localhost:4090/api
# 5. Database on: localhost:5432
```

### Local Development without Docker

#### Backend (Terminal 1)
```bash
cd backend
mvn spring-boot:run
```

#### Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```

#### Database Setup
```bash
# Ensure PostgreSQL 16 is running on localhost:5432
psql -U placementadmin -d placement_os < infra/init-db.sql
```

## Project Structure

```
Placement spring/
├── backend/                 # Spring Boot Application
│   ├── src/
│   │   ├── main/java/com/placementos/
│   │   │   ├── core/           # Multi-tenancy & Security
│   │   │   ├── domain/entity/  # JPA Entities
│   │   │   ├── api/            # REST Controllers
│   │   │   └── service/        # Business Logic
│   │   └── resources/
│   │       └── application.yml
│   ├── pom.xml
│   ├── Dockerfile
│   └── Dockerfile.dev
│
├── frontend/                # React + Vite Application
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── Dockerfile.dev
│
├── infra/
│   └── init-db.sql         # PostgreSQL Schema
│
├── docs/                   # Documentation
├── docker-compose.yml      # Container Orchestration
├── .env                    # Environment Variables
└── README.md

```

## Multi-Tenancy Design

**TenantContext** ensures complete data isolation:
- Each request identifies the tenant (via subdomain or header)
- All database queries are automatically scoped to the tenant
- Tenant A data is **never** accessible to Tenant B

```java
// Example: Extract tenant from subdomain
iitb.placement-os.com → IIT Bombay Tenant
cse.placement-os.com → CSE Department Tenant
```

## Database Schema

### Core Tables

| Table | Purpose |
|-------|---------|
| `tenants` | College/Organization (Multi-tenancy core) |
| `departments` | Department per Tenant (CSE, ECE, Mech) |
| `users` | Multi-role users (Admin, Moderator, Student) |
| `student_profiles` | Student academic info & verification status |
| `jobs` | Job postings with eligibility criteria |
| `applications` | Student applications with audit trail (JSONB) |
| `audit_logs` | Complete action history for compliance |
| `offers` | Offer management & acceptance/rejection |

## Week 1 Foundation Completion

✅ Docker Compose setup (PostgreSQL, Redis)
✅ Spring Boot 3.2 + Java 21 initialization
✅ TenantContext multi-tenant architecture
✅ JPA entities with audit trails
✅ PostgreSQL schema with constraints
✅ Spring Security + CORS configuration
✅ React + Vite scaffold

## Next Steps (Week 2-3)

1. **Authentication Module**
   - JWT token generation & validation
   - Password hashing with BCrypt
   - Refresh token rotation

2. **Student Profile API**
   - Profile builder endpoints
   - Resume generation
   - Verification workflow

3. **Moderator Portal**
   - Marksheet verification queue
   - Department analytics
   - Broadcast messaging

4. **Eligibility Engine (Phase 3)**
   - Automated eligibility checks (Dept, CGPA, Backlogs)
   - Detailed ineligibility reasons & transparency
   - Job recommendations based on profile
   - [User Guide: Eligibility & Recommendations](docs/ELIGIBILITY_GUIDE.md)

5. **Analytics & Reports (Phase 3)**
   - Eligibility distribution charts
   - CSV export of eligible/ineligible students
   - API Documentation (Swagger UI)

## Configuration

### Environment Variables (.env)

```env
DB_USER=placementadmin
DB_PASSWORD=SecurePass123!
DB_NAME=placement_os

SPRING_PROFILE=dev
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRATION_HOURS=24

AWS_REGION=us-east-1
AWS_S3_BUCKET=placement-os-files
```

## Health Checks

```bash
# Backend health
curl http://localhost:4090/actuator/health

# Database connection
curl -X GET http://localhost:4090/api/health/database

# Redis connection
curl -X GET http://localhost:4090/api/health/redis
```

## Troubleshooting

### Port Already in Use

```bash
# Find process on port
lsof -i :4090

# Kill process
kill -9 <PID>
```

### Database Connection Failed

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# View logs
docker logs placement_os_db
```

### Out of Memory Issues

The JVM is configured with `-XX:MaxRAMPercentage=75.0` to prevent OOM kills in containers. Adjust in `docker-compose.yml` if needed.

## Security Notes

⚠️ **Development Only:** Credentials in `.env` are for local development. Use AWS Secrets Manager in production.

⚠️ **JWT Secret:** Change `JWT_SECRET` in production.

## Contributing

[Add contribution guidelines]

## License

Proprietary - Placement OS Enterprise Edition
