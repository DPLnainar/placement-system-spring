package com.placementos.security;

import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.repository.StudentProfileRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;
import java.util.UUID;

@SpringBootTest
public class RlsLeakTest {

    @Autowired
    private StudentProfileRepository studentRepository;

    @Autowired
    private com.placementos.domain.repository.UserRepository userRepository;

    @Test
    @Transactional
    public void testRlsLeak_TenantIsolation() {
        // 1. Setup Data for Tenant A
        UUID tenantA_Id = UUID.randomUUID();
        TenantContext.setTenantId(tenantA_Id);

        // Create User first (required by StudentProfile)
        com.placementos.domain.entity.User userA = new com.placementos.domain.entity.User();
        userA.setEmail("alice@tenanta.com");
        userA.setPasswordHash("hashed_password");
        userA.setRole(com.placementos.domain.entity.enums.UserRole.STUDENT);
        userA.setTenantId(tenantA_Id);
        userA.setIsVerified(true);
        userA.setIsActive(true);
        userA.setFirstName("Alice");
        userA.setLastName("TenantA");
        userA.setCreatedAt(java.time.LocalDateTime.now());
        userA.setUpdatedAt(java.time.LocalDateTime.now());

        // Save User manually or via repository
        userA = userRepository.save(userA);

        StudentProfile studentA = new StudentProfile();
        studentA.setUser(userA);
        studentA.setRollNumber("ROLL123");
        studentA.setActiveBacklogs(0);
        studentA.setIsPlaced(false);
        studentA.setProfileCompletionPercentage(100);
        studentA.setVerificationStatus(com.placementos.domain.entity.enums.VerificationStatus.VERIFIED);
        studentA.setPrimaryEmail("alice@tenanta.com");
        studentA.setTenantId(tenantA_Id);
        studentA.setCreatedAt(java.time.LocalDateTime.now());
        studentA.setUpdatedAt(java.time.LocalDateTime.now());

        // Capture saved entity to ensure ID is populated
        studentA = studentRepository.save(studentA);

        // Ensure ID is not null for checks
        UUID studentId = Objects.requireNonNull(studentA.getId(), "Student ID should not be null after save");

        // Verify Tenant A can see it
        Assertions.assertTrue(studentRepository.findById(studentId).isPresent(),
                "Tenant A should see their own data");

        TenantContext.clear();

        // 2. Setup Context for Tenant B
        UUID tenantB_Id = UUID.randomUUID();
        TenantContext.setTenantId(tenantB_Id);

        // 3. Attempt to fetch Tenant A's data
        // RLS should block this even if we query by ID
        boolean isVisible = studentRepository.findById(studentId).isPresent();

        // 4. Verification
        Assertions.assertFalse(isVisible, "CRITICAL: RLS Leak Detected! Tenant B could see Tenant A's student.");

        TenantContext.clear();
    }
}
