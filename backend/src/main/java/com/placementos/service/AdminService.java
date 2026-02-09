package com.placementos.service;

import com.placementos.api.dto.UserDTO;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.ApplicationRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.domain.repository.StudentProfileRepository;
// import com.placementos.core.multitenant.TenantContext; // REMOVED
// import com.placementos.domain.entity.ApplicationStatus; // REMOVED
// import lombok.RequiredArgsConstructor; // REMOVED
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.core.security.SecurityUtil;

@Service
// @RequiredArgsConstructor // REMOVED
// @Slf4j // REMOVED
@SuppressWarnings("null")
public class AdminService {
    private static final Logger log = LoggerFactory.getLogger(AdminService.class);

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final StudentProfileRepository studentProfileRepository;

    public AdminService(UserRepository userRepository, JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            StudentProfileRepository studentProfileRepository) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.studentProfileRepository = studentProfileRepository;
    }

    @Transactional(readOnly = true)
    public Object getPlatformStats() {
        UUID tenantId = TenantContext.getTenantId();
        Map<String, Object> stats = new HashMap<>();

        long totalUsers = userRepository.countByTenantId(tenantId);
        long totalJobs = jobRepository.countByTenant_Id(tenantId);
        long totalApplications = applicationRepository.countByTenant_Id(tenantId);

        stats.put("totalUsers", totalUsers);
        stats.put("totalJobs", totalJobs);
        stats.put("totalApplications", totalApplications);
        stats.put("totalStudents", userRepository.countByRoleAndTenantId(UserRole.STUDENT, tenantId));
        stats.put("totalModerators", userRepository.countByRoleAndTenantId(UserRole.MODERATOR, tenantId));
        stats.put("totalAdmins", userRepository.countByRoleAndTenantId(UserRole.ADMIN, tenantId));
        stats.put("activeJobs", jobRepository.countByTenant_IdAndIsActive(tenantId, true));
        stats.put("placedStudents", applicationRepository.countByTenantIdAndStatus(tenantId,
                com.placementos.domain.entity.ApplicationStatus.ACCEPTED));

        return stats;
    }

    @Transactional(readOnly = true)
    public Page<UserDTO> getAllUsers(String role, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();

        Page<User> users;
        if (role != null) {
            try {
                UserRole userRole = UserRole.valueOf(role);
                users = userRepository.findByRoleAndTenantId(userRole, tenantId, pageable);
            } catch (IllegalArgumentException e) {
                // If invalid role passed, return empty or all users? Better to handle error or
                // return empty
                return Page.empty(pageable);
            }
        } else {
            users = userRepository.findByTenantId(tenantId, pageable);
        }

        return users.map(this::mapToDTO);
    }

    @Transactional(readOnly = true)
    public UserDTO getUserById(UUID userId) {
        UUID tenantId = TenantContext.getTenantId();
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToDTO(user);
    }

    @Transactional
    public UserDTO updateUserRole(UUID userId, String newRole) {
        UUID tenantId = TenantContext.getTenantId();
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Validate role
        if (!isValidRole(newRole)) {
            throw new RuntimeException("Invalid role: " + newRole);
        }

        UserRole oldRole = user.getRole();
        user.setRole(UserRole.valueOf(newRole));

        User updated = userRepository.save(user);
        log.info("User role updated - UserId: {}, Old Role: {}, New Role: {}", userId, oldRole, newRole);

        return mapToDTO(updated);
    }

    @Transactional
    public UserDTO updateUserStatus(UUID userId, String status) {
        UUID tenantId = TenantContext.getTenantId();
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Validate status
        if (!isValidStatus(status)) {
            throw new RuntimeException("Invalid status: " + status);
        }

        if ("ACTIVE".equals(status)) {
            user.setIsActive(true);
        } else if ("SUSPENDED".equals(status) || "DELETED".equals(status)) {
            user.setIsActive(false);
        }
        User updated = userRepository.save(user);

        log.info("User status updated - UserId: {}, Status: {}", userId, status);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteUser(UUID userId) {
        UUID tenantId = TenantContext.getTenantId();
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Soft delete - mark as inactive instead of hard delete
        user.setIsActive(false);
        userRepository.save(user);

        log.info("User deleted (soft): {}", userId);
    }

    @Transactional(readOnly = true)
    public Object getPlacementStatistics() {
        UUID tenantId = TenantContext.getTenantId();
        UUID deptId = null;

        if (SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            deptId = SecurityUtil.getCurrentUserDepartmentId();
        }

        Map<String, Object> stats = new HashMap<>();
        long totalApplications, placedCount, rejectedCount, pendingCount, totalStudents;

        if (deptId != null) {
            totalApplications = applicationRepository.countByDepartmentId(deptId);
            placedCount = applicationRepository.countByDepartmentIdAndStatus(deptId,
                    com.placementos.domain.entity.ApplicationStatus.ACCEPTED);
            rejectedCount = applicationRepository.countByDepartmentIdAndStatus(deptId,
                    com.placementos.domain.entity.ApplicationStatus.REJECTED);
            pendingCount = applicationRepository.countByDepartmentIdAndStatus(deptId,
                    com.placementos.domain.entity.ApplicationStatus.APPLIED);
            totalStudents = studentProfileRepository.countByDepartmentId(deptId);
        } else {
            totalApplications = applicationRepository.countByTenant_Id(tenantId);
            placedCount = applicationRepository.countByTenantIdAndStatus(tenantId,
                    com.placementos.domain.entity.ApplicationStatus.ACCEPTED);
            rejectedCount = applicationRepository.countByTenantIdAndStatus(tenantId,
                    com.placementos.domain.entity.ApplicationStatus.REJECTED);
            pendingCount = applicationRepository.countByTenantIdAndStatus(tenantId,
                    com.placementos.domain.entity.ApplicationStatus.APPLIED);
            totalStudents = studentProfileRepository.countByTenantId(tenantId);
        }

        stats.put("totalApplications", totalApplications);
        stats.put("placedStudents", placedCount);
        stats.put("rejectedApplications", rejectedCount);
        stats.put("pendingApplications", pendingCount);
        stats.put("totalStudents", totalStudents);
        stats.put("placementRate", totalApplications > 0 ? (double) placedCount / totalApplications * 100 : 0);
        stats.put("rejectionRate", totalApplications > 0 ? (double) rejectedCount / totalApplications * 100 : 0);

        return stats;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getJobStatistics() {
        UUID tenantId = com.placementos.core.multitenant.TenantContext.getTenantId();
        Map<String, Object> stats = new HashMap<>();

        long totalJobs = jobRepository.countByTenant_Id(tenantId);
        long activeJobs = jobRepository.countByTenant_IdAndIsActive(tenantId, true);
        java.math.BigDecimal averageCTC = jobRepository.getAverageCTCByTenant(tenantId);
        java.math.BigDecimal highestCTC = jobRepository.getHighestCTCByTenant(tenantId);

        stats.put("totalJobs", totalJobs);
        stats.put("activeJobs", activeJobs);
        stats.put("average", averageCTC != null ? averageCTC : java.math.BigDecimal.ZERO);
        stats.put("highest", highestCTC != null ? highestCTC : java.math.BigDecimal.ZERO);
        stats.put("companiesParticipated", jobRepository.countCompaniesParticipated(tenantId));

        return stats;
    }

    @Transactional(readOnly = true)
    public Page<Object> getAuditLogs(Pageable pageable) {
        // This would require an AuditLog entity and AuditLogRepository
        return new PageImpl<>(new ArrayList<>(), pageable, 0);
    }

    @Transactional
    public void updatePlatformSettings(Map<String, Object> settings) {
        // This could use a Settings entity or properties file
        log.info("Platform settings updated: {}", settings.keySet());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getPlatformSettings() {
        Map<String, Object> settings = new HashMap<>();

        settings.put("maintenanceMode", false);
        settings.put("registrationOpen", true);
        settings.put("jobApplicationDeadline", "2024-12-31");
        settings.put("maxOffersPerStudent", 2);
        settings.put("suspensionDays", 30);

        return settings;
    }

    @Transactional
    public int bulkSuspendUsers(java.util.List<UUID> userIds) {
        int count = 0;
        for (UUID userId : userIds) {
            try {
                User user = userRepository.findById(userId).orElse(null);
                if (user != null) {
                    user.setIsActive(false);
                    userRepository.save(user);
                    count++;
                }
            } catch (Exception e) {
                log.error("Error suspending user: {}", userId, e);
            }
        }

        log.info("Bulk suspended {} users", count);
        return count;
    }

    @Transactional
    public int bulkActivateUsers(java.util.List<UUID> userIds) {
        int count = 0;
        for (UUID userId : userIds) {
            try {
                User user = userRepository.findById(userId).orElse(null);
                if (user != null) {
                    user.setIsActive(true);
                    userRepository.save(user);
                    count++;
                }
            } catch (Exception e) {
                log.error("Error activating user: {}", userId, e);
            }
        }

        log.info("Bulk activated {} users", count);
        return count;
    }

    private UserDTO mapToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole() != null ? user.getRole().toString() : null)
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private boolean isValidRole(String role) {
        return role != null && (role.equals("STUDENT") || role.equals("MODERATOR") || role.equals("ADMIN"));
    }

    private boolean isValidStatus(String status) {
        return status != null && (status.equals("ACTIVE") || status.equals("SUSPENDED") || status.equals("DELETED"));
    }
}
