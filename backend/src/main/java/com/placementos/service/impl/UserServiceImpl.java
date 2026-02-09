package com.placementos.service.impl;

import com.placementos.api.dto.*;
import com.placementos.api.exception.*;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.dto.CollegeStatsDTO;
import com.placementos.domain.entity.*;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.*;
import com.placementos.service.IUserService;
// import lombok.RequiredArgsConstructor; // REMOVED
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
// @RequiredArgsConstructor // REMOVED
// @Slf4j // REMOVED
@Transactional
@SuppressWarnings("null")
public class UserServiceImpl implements IUserService {

    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final TenantRepository tenantRepository;

    public UserServiceImpl(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder,
            TenantRepository tenantRepository) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.tenantRepository = tenantRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserById(UUID userId) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Fetching user {} for tenant {}", userId, tenantId);

        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        return mapUserToDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserByEmail(String email) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Fetching user by email: {} for tenant {}", email, tenantId);

        User user = userRepository.findByEmailAndTenantId(email, tenantId)
                .orElseThrow(() -> new UserNotFoundException("User not found with email: " + email));

        return mapUserToDTO(user);
    }

    @Override
    public UserDTO createUser(UserCreateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Creating new user with email: {} for tenant {}", request.getEmail(), tenantId);

        // Validate email doesn't already exist in tenant
        if (userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
            throw new UserAlreadyExistsException("User already exists with email: " + request.getEmail());
        }

        // Validate department if provided
        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findByIdAndTenantId(request.getDepartmentId(), tenantId)
                    .orElseThrow(() -> new DepartmentNotFoundException(
                            "Department not found with ID: " + request.getDepartmentId()));
        } else if (request.getDepartmentName() != null && !request.getDepartmentName().isBlank()) {
            // Manual department entry
            department = departmentRepository.findByNameAndTenantId(request.getDepartmentName(), tenantId)
                    .orElseGet(() -> {
                        log.info("Creating new department: {} for tenant {}", request.getDepartmentName(), tenantId);
                        Department newDept = Department.builder()
                                .name(request.getDepartmentName())
                                .code(request.getDepartmentName().toUpperCase().replaceAll("\\s+", "_"))
                                .tenantId(tenantId)
                                .isActive(true)
                                .build();
                        return departmentRepository.save(newDept);
                    });
        }

        // Create new user with provided password or random one
        String password = request.getPassword();
        if (password == null || password.isBlank()) {
            password = UUID.randomUUID().toString();
        }

        User user = User.builder()
                .email(request.getEmail())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phoneNumber(request.getPhoneNumber())
                .passwordHash(passwordEncoder.encode(password))
                .role(UserRole.valueOf(request.getRole()))
                .isVerified(false)
                .isActive(true)
                .department(department)
                .tenantId(tenantId)
                .build();

        user = userRepository.save(user);
        log.info("User created successfully with ID: {}", user.getId());

        return mapUserToDTO(user);
    }

    @Override
    public UserDTO updateUser(UUID userId, UserUpdateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Updating user: {} for tenant {}", userId, tenantId);

        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        if (request.getFirstName() != null) {
            user.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            user.setLastName(request.getLastName());
        }
        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber());
        }
        if (request.getProfilePictureUrl() != null) {
            user.setProfilePictureUrl(request.getProfilePictureUrl());
        }
        if (request.getIsActive() != null) {
            user.setIsActive(request.getIsActive());
        }
        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findByIdAndTenantId(request.getDepartmentId(), tenantId)
                    .orElseThrow(() -> new DepartmentNotFoundException(
                            "Department not found with ID: " + request.getDepartmentId()));
            user.setDepartment(dept);
        }
        if (request.getRole() != null) {
            user.setRole(UserRole.valueOf(request.getRole()));
        }

        user = userRepository.save(user);
        log.info("User updated successfully: {}", userId);

        return mapUserToDTO(user);
    }

    @Override
    public void changePassword(UUID userId, UserChangePasswordDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Changing password for user: {}", userId);

        // Validate passwords match
        if (!request.isPasswordMatching()) {
            throw new InvalidRequestException("New password and confirmation do not match", "PASSWORD_MISMATCH");
        }

        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        // Update password
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        log.info("Password changed successfully for user: {}", userId);
    }

    @Override
    public void deleteUser(UUID userId) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Soft deleting user: {} for tenant {}", userId, tenantId);

        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        user.setIsActive(false);
        userRepository.save(user);

        log.info("User soft deleted successfully: {}", userId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDTO> getUsersByRole(UserRole role, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Fetching users by role: {} for tenant {}", role, tenantId);

        return userRepository.findByRoleAndTenantId(role, tenantId, pageable)
                .map(this::mapUserToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponseDTO getUserProfile(UUID userId) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Fetching full profile for user: {}", userId);

        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        UserDTO userDTO = mapUserToDTO(user);

        // Fetch student profile if user is student
        StudentProfileDTO studentProfileDTO = null;
        if (user.getRole() == UserRole.STUDENT) {
            Optional<StudentProfile> studentProfile = studentProfileRepository.findByUserId(userId);
            if (studentProfile.isPresent()) {
                studentProfileDTO = mapStudentProfileToDTO(studentProfile.get());
            }
        }

        // Assumes UserProfileResponseDTO is also DTO. If failing, need to patch.
        return UserProfileResponseDTO.builder()
                .user(userDTO)
                .studentProfile(studentProfileDTO)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDTO> getUsersByDepartment(UUID departmentId, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Fetching users by department: {} for tenant {}", departmentId, tenantId);

        return userRepository.findByDepartmentIdAndTenantIdAndIsActiveTrue(departmentId, tenantId, pageable)
                .map(this::mapUserToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Long countUsersByRole(UserRole role) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Counting users by role: {} for tenant {}", role, tenantId);

        return userRepository.countByRoleAndTenantId(role, tenantId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDTO> getUsersByTenant(Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        log.debug("Fetching all users for tenant: {}", tenantId);
        // Exclude global SUPER_ADMIN from tenant view
        return userRepository.findByTenantIdAndRoleNot(tenantId, UserRole.SUPER_ADMIN, pageable)
                .map(this::mapUserToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDTO> getAllGlobalUsers(String search, Pageable pageable) {
        log.info("Fetching all global users (Super Admin access)");

        try {
            Page<User> usersPage = userRepository.findAll(pageable);
            log.info("Retrieved {} users from DB", usersPage.getNumberOfElements());

            return usersPage.map(user -> {
                try {
                    return mapUserToDTO(user);
                } catch (Exception e) {
                    log.error("Error mapping user {} to DTO: {}", user.getId(), e.getMessage());
                    return null;
                }
            });
        } catch (Exception e) {
            log.error("Critical error fetching global users", e);
            throw e;
        }
    }

    /**
     * Map User entity to UserDTO
     */
    private UserDTO mapUserToDTO(User user) {
        String departmentName = null;
        UUID departmentId = null;

        try {
            if (user.getDepartment() != null) {
                departmentName = user.getDepartment().getName();
                departmentId = user.getDepartment().getId();
            }
        } catch (Exception e) {
            log.warn("Failed to load department for user {}: {}", user.getId(), e.getMessage());
        }

        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole() != null ? user.getRole().toString() : "UNKNOWN")
                .isVerified(user.getIsVerified())
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt())
                .lastLogin(user.getLastLogin())
                .departmentId(departmentId)
                .departmentName(departmentName)
                .tenantId(user.getTenantId())
                .build();
    }

    /**
     * Map StudentProfile entity to StudentProfileDTO
     */
    private StudentProfileDTO mapStudentProfileToDTO(StudentProfile profile) {
        // Need to be careful about recursive department access here too
        UUID deptId = null;
        String deptName = null;
        try {
            if (profile.getDepartment() != null) {
                // deptId = profile.getDepartment().getId();
                // deptName = profile.getDepartment().getName();
            }
        } catch (Exception e) {
        }

        return StudentProfileDTO.builder()
                .id(profile.getId())
                .userId(profile.getUser() != null ? profile.getUser().getId() : null)
                .rollNumber(profile.getRollNumber())
                .departmentId(deptId)
                .departmentName(deptName)
                .cgpa(profile.getCgpa())
                .activeBacklogs(profile.getActiveBacklogs())
                .percentages(new java.util.HashMap<>())
                .resumeS3Url(profile.getResumeS3Url())
                .verificationStatus(
                        profile.getVerificationStatus() != null ? profile.getVerificationStatus().toString() : null)
                .isPlaced(profile.getIsPlaced())
                .placedCompanyId(profile.getPlacedCompanyId() != null ? profile.getPlacedCompanyId().toString() : null)
                .profileCompletionPercentage(calculateProfileCompletion(profile))
                .createdAt(profile.getCreatedAt())
                .updatedAt(profile.getUpdatedAt())
                .build();
    }

    /**
     * Calculate profile completion percentage
     */
    private Integer calculateProfileCompletion(StudentProfile profile) {
        int completion = 0;

        if (profile.getRollNumber() != null)
            completion += 20;
        if (profile.getCgpa() != null)
            completion += 20;
        if (profile.getActiveBacklogs() != null)
            completion += 20;
        if (profile.getResumeS3Url() != null)
            completion += 40;

        return completion;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollegeStatsDTO> getCollegesWithStats() {
        log.info("Fetching college statistics for Super Admin");

        // Get all tenants
        List<Tenant> tenants = tenantRepository.findAll();
        log.info("Found {} tenants", tenants.size());

        return tenants.stream()
                .map(tenant -> {
                    try {
                        // Find admin for this tenant
                        Optional<User> adminUser = userRepository
                                .findFirstByTenantIdAndRole(tenant.getId(), UserRole.ADMIN);

                        // Count students and moderators
                        long studentCount = userRepository.countByTenantIdAndRoleAndIsActive(
                                tenant.getId(), UserRole.STUDENT, true);
                        long moderatorCount = userRepository.countByTenantIdAndRoleAndIsActive(
                                tenant.getId(), UserRole.MODERATOR, true);

                        // Build DTO
                        CollegeStatsDTO.CollegeStatsDTOBuilder builder = CollegeStatsDTO.builder()
                                .tenantId(tenant.getId())
                                .collegeName(tenant.getName())
                                .domainUrl(tenant.getDomainUrl())
                                .customDomain(tenant.getCustomDomain())
                                .address(tenant.getAddress())
                                .city(tenant.getCity())
                                .state(tenant.getState())
                                .country(tenant.getCountry())
                                .phone(tenant.getPhone())
                                .website(tenant.getWebsite())
                                .logoUrl(tenant.getLogoUrl())
                                .subscriptionType(tenant.getSubscriptionType())
                                .tenantStatus(tenant.getTenantStatus())
                                .subscriptionStatus(tenant.getSubscriptionStatus())
                                .isActive(tenant.getIsActive())
                                .studentCount(studentCount)
                                .moderatorCount(moderatorCount)
                                .createdAt(tenant.getCreatedAt())
                                .updatedAt(tenant.getUpdatedAt());

                        // Add admin details if found
                        if (adminUser.isPresent()) {
                            User admin = adminUser.get();
                            builder.adminId(admin.getId())
                                    .adminName(admin.getFirstName() + " " + admin.getLastName())
                                    .adminEmail(admin.getEmail())
                                    .adminPhone(admin.getPhoneNumber())
                                    .adminLastLogin(admin.getLastLogin());
                        }

                        return builder.build();
                    } catch (Exception e) {
                        log.error("Error building stats for tenant {}: {}", tenant.getId(), e.getMessage());
                        return null;
                    }
                })
                .filter(dto -> dto != null)
                .collect(Collectors.toList());
    }
}
