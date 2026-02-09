package com.placementos.config;

import com.placementos.domain.entity.Tenant;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.TenantRepository;
import com.placementos.domain.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;

@Component
@SuppressWarnings("null")
public class DataInitializer implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TenantRepository tenantRepository;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder,
            TenantRepository tenantRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tenantRepository = tenantRepository;
    }

    @Value("${SUPER_ADMIN_EMAIL:superadmin@placement-os.com}")
    private String superAdminEmail;

    @Value("${SUPER_ADMIN_PASSWORD:InitialSecurePass123!}")
    private String superAdminPassword;

    @Override
    public void run(String... args) throws Exception {
        initializeDefaultData();
    }

    private void initializeDefaultData() {
        // 1. Ensure Default Tenant Exists
        String defaultTenantDomain = "testcollege.edu";
        Tenant tenant = tenantRepository.findByDomainUrl(defaultTenantDomain).orElse(null);
        UUID actualTenantId;

        if (tenant == null) {
            tenant = new Tenant();
            tenant.setId(UUID.randomUUID());
            tenant.setName("Test College");
            tenant.setDomainUrl(defaultTenantDomain);
            tenant.setIsActive(true);
            tenant.setCreatedAt(LocalDateTime.now());
            tenant.setUpdatedAt(LocalDateTime.now());
            tenant.setSubscriptionType(Tenant.SubscriptionType.STARTER);
            tenant.setTenantStatus(Tenant.TenantStatus.ACTIVE);
            tenant.setSubscriptionStatus(Tenant.SubscriptionStatus.TRIAL);
            tenantRepository.save(tenant);
            log.info("✅ Created default Tenant '{}'.", tenant.getName());
        }

        actualTenantId = tenant.getId();
        log.info("🏢 Using Tenant: {} (ID: {})", tenant.getName(), actualTenantId);

        // 2. Ensure Super Admin Exists
        User superAdmin = userRepository.findByEmail(superAdminEmail).orElse(null);
        if (superAdmin == null) {
            User newSuperAdmin = User.builder()
                    .id(UUID.randomUUID())
                    .tenantId(null) // Super Admin is global
                    .email(superAdminEmail)
                    .firstName("Super")
                    .lastName("Admin")
                    .passwordHash(passwordEncoder.encode(superAdminPassword))
                    .role(UserRole.SUPER_ADMIN)
                    .isVerified(true)
                    .isActive(true)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            userRepository.save(newSuperAdmin);
            log.info("✅ Created Super Admin User '{}'.", superAdminEmail);
        }

        // 3. Ensure Default Admin Exists
        String testUserEmail = "admin@testcollege.edu";
        User adminUser = userRepository.findByEmail(testUserEmail).orElse(null);
        if (adminUser == null) {
            User newAdmin = User.builder()
                    .id(UUID.randomUUID())
                    .tenantId(actualTenantId)
                    .email(testUserEmail)
                    .firstName("Admin")
                    .lastName("User")
                    .passwordHash(passwordEncoder.encode("Admin@123"))
                    .role(UserRole.ADMIN)
                    .isVerified(true)
                    .isActive(true)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            userRepository.save(newAdmin);
            log.info("✅ Created default Admin User '{}'.", testUserEmail);
        }

        // 4. Ensure Default Student Exists
        String studentEmail = "student@testcollege.edu";
        User studentUser = userRepository.findByEmail(studentEmail).orElse(null);
        if (studentUser == null) {
            User newStudent = User.builder()
                    .id(UUID.randomUUID())
                    .tenantId(actualTenantId)
                    .email(studentEmail)
                    .firstName("Test")
                    .lastName("Student")
                    .passwordHash(passwordEncoder.encode("Test123456!"))
                    .role(UserRole.STUDENT)
                    .isVerified(true)
                    .isActive(true)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            userRepository.save(newStudent);
            log.info("✅ Created default Student User '{}'.", studentEmail);
        } else {
            // Ensure tenant correctness
            if (studentUser.getTenantId() == null || !studentUser.getTenantId().equals(actualTenantId)) {
                studentUser.setTenantId(actualTenantId);
                userRepository.save(studentUser);
                log.info("✅ Fixed Tenant ID for Student User '{}'.", studentEmail);
            }
        }

        // 5. Ensure Default Moderator Exists
        String moderatorEmail = "moderator@testcollege.edu";
        User moderatorUser = userRepository.findByEmail(moderatorEmail).orElse(null);
        if (moderatorUser == null) {
            User newModerator = User.builder()
                    .id(UUID.randomUUID())
                    .tenantId(actualTenantId)
                    .email(moderatorEmail)
                    .firstName("Test")
                    .lastName("Moderator")
                    .passwordHash(passwordEncoder.encode("Test123456!"))
                    .role(UserRole.MODERATOR)
                    .isVerified(true)
                    .isActive(true)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            userRepository.save(newModerator);
            log.info("✅ Created default Moderator User '{}'.", moderatorEmail);
        } else {
            // Ensure tenant correctness
            if (moderatorUser.getTenantId() == null || !moderatorUser.getTenantId().equals(actualTenantId)) {
                moderatorUser.setTenantId(actualTenantId);
                userRepository.save(moderatorUser);
                log.info("✅ Fixed Tenant ID for Moderator User '{}'.", moderatorEmail);
            }
        }

        // 3. GLOBAL SWEEP (The Nuclear Option)
        // Find ALL users who might still have the GHOST Tenant ID and fix them.
        UUID ghostId = UUID.fromString("f47ac10b-58cc-4372-a567-0e02b2c3d479");
        List<User> allUsers = userRepository.findAll();
        log.info("🔍 SCANNING ALL {} USERS FOR GHOST TENANT ID: {}", allUsers.size(), ghostId);

        for (User u : allUsers) {
            boolean isGhost = u.getTenantId() != null && u.getTenantId().equals(ghostId);
            boolean isNullTime = u.getTenantId() == null;

            if (isGhost || isNullTime) {
                log.warn("🚨 FOUND INVALID USER: {} (ID: {}) with TenantID: {}. MIGRATING TO: {}",
                        u.getEmail(), u.getId(), u.getTenantId(), actualTenantId);
                u.setTenantId(actualTenantId);
                userRepository.save(u);
                log.info("✅ FIXED User: {}", u.getEmail());
            } else {
                log.info("OK User: {} | Tenant: {}", u.getEmail(), u.getTenantId());
            }
        }

        log.info("Data initialization completed.");
        log.info("⚠️  NOTE: Student profile must be created manually via SQL script or moderator dashboard.");
    }
}