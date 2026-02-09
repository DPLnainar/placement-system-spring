package com.placementos.service;

import com.placementos.domain.entity.*;
import com.placementos.domain.repository.*;
import com.placementos.api.dto.*;
import com.placementos.api.exception.*;
import com.placementos.domain.entity.enums.UserRole;
// import lombok.RequiredArgsConstructor; // REMOVED
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for managing colleges/tenants at the SuperAdmin level.
 * Handles college lifecycle, admin assignments, and statistics.
 */
@Service
// @RequiredArgsConstructor // REMOVED
// @Slf4j // REMOVED
@SuppressWarnings("null")
public class CollegeManagementService {

    private static final Logger log = LoggerFactory.getLogger(CollegeManagementService.class);

    private final TenantRepository tenantRepository;
    private final TenantAdminAssociationRepository tenantAdminAssociationRepository;
    private final UserRepository userRepository;

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    // Manual Constructor
    public CollegeManagementService(
            TenantRepository tenantRepository,
            TenantAdminAssociationRepository tenantAdminAssociationRepository,
            UserRepository userRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository) {
        this.tenantRepository = tenantRepository;
        this.tenantAdminAssociationRepository = tenantAdminAssociationRepository;
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    /**
     * Create a new college/tenant
     */
    /**
     * Create a new college/tenant (Legacy simple method)
     */
    @Transactional
    public Tenant createCollege(Tenant college) {
        log.info("Creating new college: {}", college.getName());
        return tenantRepository.save(college);
    }

    /**
     * Provision a new tenant with a root admin user.
     * Use this for the Super Admin "Onboard College" flow.
     */
    @Transactional
    public Tenant provisionCollege(com.placementos.api.dto.TenantProvisioningRequestDTO request) {
        log.info("Provisioning new college: {} (Slug: {})", request.getCollegeName(), request.getDomainSlug());

        // 1. Validation
        if (tenantRepository.existsByDomainUrl(request.getDomainSlug())) {
            throw new DuplicateResourceException(
                    "Domain slug '" + request.getDomainSlug() + "' is already taken.");
        }

        // 2. Create Tenant
        Tenant tenant = Tenant.builder()
                .name(request.getCollegeName())
                .domainUrl(request.getDomainSlug())
                .subscriptionType(request.getSubscriptionPlan())
                .tenantStatus(Tenant.TenantStatus.ACTIVE)
                .subscriptionStatus(Tenant.SubscriptionStatus.ACTIVE)
                .isActive(true)
                .city(request.getCity())
                .state(request.getState())
                .phone(request.getPhone())
                .build();

        tenant = tenantRepository.save(tenant);

        // 3. Create Root Admin User
        String tempPassword = "Admin@123"; // Default password for tenant admins

        User rootAdmin = User.builder()
                .email(request.getAdminEmail())
                .firstName(request.getAdminFirstName() != null ? request.getAdminFirstName() : "Admin")
                .lastName(request.getAdminLastName() != null ? request.getAdminLastName() : "User")
                .passwordHash(
                        new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(tempPassword))
                .role(com.placementos.domain.entity.enums.UserRole.ADMIN) // Tenant Admin
                .tenantId(tenant.getId())
                .isVerified(true) // Trust super admin
                .isActive(true)
                .build();

        rootAdmin = userRepository.save(rootAdmin);

        // 4. Create Association
        TenantAdminAssociation association = TenantAdminAssociation.builder()
                .tenantId(tenant.getId())
                .adminId(rootAdmin.getId())
                .isPrimary(true)
                .isActive(true)
                .build();
        tenantAdminAssociationRepository.save(association);

        log.info("Provisioning complete. Tenant ID: {}, Admin ID: {}", tenant.getId(), rootAdmin.getId());
        // Mock email service for now
        log.info("📧 Email Service (Mock): Sending invite to admin {} with temp password: {}", request.getAdminEmail(),
                tempPassword);

        return tenant;
    }

    /**
     * Get a specific college by ID
     */
    public Tenant getCollege(UUID collegeId) {
        log.debug("Fetching college with ID: {}", collegeId);
        return tenantRepository.findById(collegeId)
                .orElseThrow(() -> new RuntimeException("College not found with ID: " + collegeId));
    }

    /**
     * Get all colleges (paginated)
     */
    public Page<Tenant> getAllColleges(Pageable pageable) {
        log.debug("Fetching all colleges with pagination");
        return tenantRepository.findAll(pageable);
    }

    /**
     * Search colleges by name or domain
     */
    public Page<Tenant> searchColleges(String searchTerm, Pageable pageable) {
        log.debug("Searching colleges with term: {}", searchTerm);
        return tenantRepository.searchTenants(searchTerm, pageable);
    }

    /**
     * Get colleges by status
     */
    public Page<Tenant> getCollegesByStatus(Tenant.TenantStatus status, Pageable pageable) {
        log.debug("Fetching colleges by status: {}", status);
        return tenantRepository.findByTenantStatus(status, pageable);
    }

    /**
     * Get colleges by subscription type
     */
    public Page<Tenant> getCollegesBySubscription(Tenant.SubscriptionType subscriptionType, Pageable pageable) {
        log.debug("Fetching colleges by subscription type: {}", subscriptionType);
        return tenantRepository.findBySubscriptionType(subscriptionType, pageable);
    }

    /**
     * Update college details
     */
    @Transactional
    public Tenant updateCollege(UUID collegeId, Tenant collegeUpdate) {
        log.info("Updating college with ID: {}", collegeId);

        Tenant college = getCollege(collegeId);

        // Update college details
        if (collegeUpdate.getName() != null) {
            college.setName(collegeUpdate.getName());
        }
        if (collegeUpdate.getAddress() != null) {
            college.setAddress(collegeUpdate.getAddress());
        }
        if (collegeUpdate.getPhone() != null) {
            college.setPhone(collegeUpdate.getPhone());
        }
        if (collegeUpdate.getLogoUrl() != null) {
            college.setLogoUrl(collegeUpdate.getLogoUrl());
        }
        if (collegeUpdate.getWebsite() != null) {
            college.setWebsite(collegeUpdate.getWebsite());
        }
        if (collegeUpdate.getCity() != null) {
            college.setCity(collegeUpdate.getCity());
        }
        if (collegeUpdate.getState() != null) {
            college.setState(collegeUpdate.getState());
        }
        if (collegeUpdate.getCountry() != null) {
            college.setCountry(collegeUpdate.getCountry());
        }
        if (collegeUpdate.getSubscriptionType() != null) {
            college.setSubscriptionType(collegeUpdate.getSubscriptionType());
        }
        if (collegeUpdate.getTenantStatus() != null) {
            college.setTenantStatus(collegeUpdate.getTenantStatus());
        }
        if (collegeUpdate.getIsActive() != null) {
            college.setIsActive(collegeUpdate.getIsActive());
        }

        Tenant updated = tenantRepository.save(college);
        log.info("College updated successfully");
        return updated;
    }

    /**
     * Delete a college (soft delete by marking inactive)
     */
    @Transactional
    public void deleteCollege(UUID collegeId) {
        log.info("Deleting college with ID: {}", collegeId);

        Tenant college = getCollege(collegeId);
        college.setIsActive(false);
        college.setTenantStatus(Tenant.TenantStatus.INACTIVE);
        tenantRepository.save(college);

        // Deactivate all admin associations for this college
        List<TenantAdminAssociation> associations = tenantAdminAssociationRepository.findByTenantId(collegeId);
        associations.forEach(assoc -> assoc.setIsActive(false));
        tenantAdminAssociationRepository.saveAll(associations);

        log.info("College deleted successfully");
    }

    /**
     * Assign an admin to a college
     */
    @Transactional
    public TenantAdminAssociation assignAdminToCollege(UUID collegeId, UUID adminId, boolean isPrimary) {
        log.info("Assigning admin {} to college {}", adminId, collegeId);

        // Verify college exists
        getCollege(collegeId);

        // Verify admin exists
        userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found with ID: " + adminId));

        // Check if admin is already assigned
        TenantAdminAssociation existing = tenantAdminAssociationRepository
                .findByAdminIdAndTenantId(adminId, collegeId)
                .orElse(null);

        if (existing != null) {
            if (!existing.getIsActive()) {
                existing.setIsActive(true);
                return tenantAdminAssociationRepository.save(existing);
            }
            return existing;
        }

        // If this is primary, deactivate other primary assignments for this admin
        if (isPrimary) {
            tenantAdminAssociationRepository.findByAdminId(adminId)
                    .stream()
                    .filter(TenantAdminAssociation::getIsPrimary)
                    .forEach(assoc -> assoc.setIsPrimary(false));
        }

        // Create new association
        TenantAdminAssociation association = TenantAdminAssociation.builder()
                .tenantId(collegeId)
                .adminId(adminId)
                .isPrimary(isPrimary)
                .isActive(true)
                .build();

        TenantAdminAssociation saved = tenantAdminAssociationRepository.save(association);
        log.info("Admin assigned to college successfully");
        return saved;
    }

    /**
     * Get all admins for a college
     */
    public List<TenantAdminAssociation> getCollegeAdmins(UUID collegeId) {
        log.debug("Fetching admins for college: {}", collegeId);
        getCollege(collegeId); // Verify college exists
        return tenantAdminAssociationRepository.findActiveAdminsByTenant(collegeId);
    }

    /**
     * Remove admin from college
     */
    @Transactional
    public void removeAdminFromCollege(UUID collegeId, UUID adminId) {
        log.info("Removing admin {} from college {}", adminId, collegeId);

        TenantAdminAssociation association = tenantAdminAssociationRepository
                .findByAdminIdAndTenantId(adminId, collegeId)
                .orElseThrow(() -> new RuntimeException("Admin is not assigned to this college"));

        association.setIsActive(false);
        tenantAdminAssociationRepository.save(association);

        log.info("Admin removed from college successfully");
    }

    /**
     * Get college statistics
     */
    public CollegeStatistics getCollegeStats(UUID collegeId) {
        log.debug("Fetching statistics for college: {}", collegeId);

        Tenant college = getCollege(collegeId);

        // Get admin count
        long adminCount = tenantAdminAssociationRepository.countByTenantIdAndIsActiveTrue(collegeId);

        // Get job counts
        long totalJobs = jobRepository.countByTenant_Id(collegeId);
        long activeJobs = jobRepository.countByTenant_IdAndIsActive(collegeId, true);

        // Get application counts
        long totalApplications = applicationRepository.countByTenant_Id(collegeId);

        // Calculate placed students (ACCEPTED + OFFERED)
        long accepted = applicationRepository.countByTenantIdAndStatus(collegeId, ApplicationStatus.ACCEPTED);
        long offered = applicationRepository.countByTenantIdAndStatus(collegeId, ApplicationStatus.OFFERED);
        long placedStudents = accepted + offered;

        return CollegeStatistics.builder()
                .collegeId(collegeId)
                .collegeName(college.getName())
                .city(college.getCity())
                .state(college.getState())
                .phone(college.getPhone())
                .website(college.getWebsite())
                .logoUrl(college.getLogoUrl())
                .address(college.getAddress())
                .subscriptionType(college.getSubscriptionType())
                .tenantStatus(college.getTenantStatus())
                .adminCount(adminCount)
                .totalJobs(totalJobs)
                .activeJobs(activeJobs)
                .totalApplications(totalApplications)
                .placedStudents(placedStudents)
                .createdAt(college.getCreatedAt())
                .lastUpdated(college.getUpdatedAt())
                .isActive(college.getIsActive())
                .build();
    }

    /**
     * Get total count of active colleges
     */
    public long getActiveTenantCount() {
        return tenantRepository.countByTenantStatus(Tenant.TenantStatus.ACTIVE);
    }

    /**
     * Get count of colleges by subscription type
     */
    public long getCountBySubscription(Tenant.SubscriptionType subscriptionType) {
        return tenantRepository.countBySubscriptionType(subscriptionType);
    }

    /**
     * Reset password for a tenant's admin user
     */
    @Transactional
    public void resetTenantAdminPassword(UUID tenantId, String newPassword) {
        log.info("Resetting admin password for tenant: {}", tenantId);

        // 1. Get stats to find the admin
        // For MVP, we'll find the PRIMARY admin or the first ADMIN user in the tenant
        List<com.placementos.domain.entity.User> admins = userRepository.findByTenantIdAndRole(tenantId,
                com.placementos.domain.entity.enums.UserRole.ADMIN);

        if (admins.isEmpty()) {
            throw new RuntimeException("No admin user found for this tenant");
        }

        // Ideally we pick the "root" admin, but for now take the first active one
        com.placementos.domain.entity.User admin = admins.stream()
                .filter(com.placementos.domain.entity.User::getIsActive)
                .findFirst()
                .orElse(admins.get(0));

        admin.setPasswordHash(
                new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(newPassword));
        userRepository.save(admin);

        log.info("Password reset successfully for admin: {}", admin.getEmail());
    }

    /**
     * Get Global Platform Statistics for Super Admin
     */
    public java.util.Map<String, Object> getGlobalPlatformStats() {
        long totalTenants = tenantRepository.count();
        long activeTenants = tenantRepository.countByTenantStatus(Tenant.TenantStatus.ACTIVE);
        long totalUsers = userRepository.count(); // Global count
        long totalStudents = userRepository.countByRole(UserRole.STUDENT); // Global count

        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalTenants", totalTenants);
        stats.put("activeTenants", activeTenants);
        stats.put("totalUsers", totalUsers);
        stats.put("totalStudents", totalStudents);
        stats.put("systemStatus", "OPERATIONAL");

        return stats;
    }
}
