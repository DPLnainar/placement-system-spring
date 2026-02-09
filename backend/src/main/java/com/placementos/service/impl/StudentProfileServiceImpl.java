package com.placementos.service.impl;

import com.placementos.api.dto.*;
import com.placementos.api.exception.StudentProfileNotFoundException;
import com.placementos.domain.entity.*;
import com.placementos.domain.entity.enums.*;
import com.placementos.domain.repository.*;
import com.placementos.service.*;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.core.security.SecurityUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.UUID;

import java.util.Map;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
@Transactional
@SuppressWarnings("null")
public class StudentProfileServiceImpl implements IStudentProfileService {

    private static final Logger log = LoggerFactory.getLogger(StudentProfileServiceImpl.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final IFileStorageService fileStorageService;
    private final IEmailService emailService;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentProfileServiceImpl(StudentProfileRepository studentProfileRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            IFileStorageService fileStorageService,
            IEmailService emailService,
            TenantRepository tenantRepository,
            PasswordEncoder passwordEncoder) {
        this.studentProfileRepository = studentProfileRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.fileStorageService = fileStorageService;
        this.emailService = emailService;
        this.tenantRepository = tenantRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public StudentProfileDTO createStudentProfile(StudentProfileCreateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Creating student profile for user {} in tenant {}", request.getUserId(), tenantId);

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        StudentProfile profile = StudentProfile.builder()
                .user(user)
                .tenantId(tenantId)
                .rollNumber(request.getRollNumber())
                .department(department)
                .cgpa(request.getCgpa() != null ? BigDecimal.valueOf(request.getCgpa()) : null)
                .activeBacklogs(request.getActiveBacklogs() != null ? request.getActiveBacklogs() : 0)
                .tenthPercentage(
                        request.getTenthPercentage() != null ? BigDecimal.valueOf(request.getTenthPercentage()) : null)
                .tenthSchool(request.getTenthSchool())
                .tenthBoard(request.getTenthBoard())
                .tenthPassingYear(request.getTenthPassingYear())
                .twelfthPercentage(
                        request.getTwelfthPercentage() != null ? BigDecimal.valueOf(request.getTwelfthPercentage())
                                : null)
                .twelfthSchool(request.getTwelfthSchool())
                .twelfthBoard(request.getTwelfthBoard())
                .twelfthPassingYear(request.getTwelfthPassingYear())
                .diplomaPercentage(
                        request.getDiplomaPercentage() != null ? BigDecimal.valueOf(request.getDiplomaPercentage())
                                : null)
                .diplomaCollege(request.getDiplomaCollege())
                .diplomaBranch(request.getDiplomaBranch())
                .diplomaYear(request.getDiplomaYear())
                .primaryPhoneNumber(request.getPrimaryPhoneNumber())
                .secondaryPhoneNumber(request.getSecondaryPhoneNumber())
                .institutionEmail(request.getInstitutionEmail())
                .primaryEmail(request.getPrimaryEmail())
                .secondaryEmail(request.getSecondaryEmail())
                .residentialAddress(request.getResidentialAddress())
                .currentSemester(request.getCurrentSemester())
                .collegeName(request.getCollegeName())
                .graduationYear(request.getGraduationYear())
                .skills(request.getSkills())
                .internships(request.getInternships())
                .extracurricularActivities(request.getExtracurricularActivities())
                .projects(request.getProjects())
                .semesterSGPA(request.getSemesterSGPA())
                .resumeS3Url(request.getResumeS3Url())
                .verificationStatus(VerificationStatus.PENDING)
                .isPlaced(false)
                .profileCompletionPercentage(10)
                .build();

        // Map Enums
        if (request.getAccommodationType() != null) {
            try {
                profile.setAccommodationType(AccommodationType.valueOf(request.getAccommodationType()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid AccommodationType: {}", request.getAccommodationType());
            }
        }
        if (request.getAcademicEntryType() != null) {
            try {
                profile.setAcademicEntryType(AcademicEntryType.valueOf(request.getAcademicEntryType()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid AcademicEntryType: {}", request.getAcademicEntryType());
            }
        }

        profile = studentProfileRepository.save(profile);
        return mapToDTO(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentProfileDTO getStudentProfileById(UUID profileId) {
        UUID tenantId = TenantContext.getTenantId();
        StudentProfile profile = studentProfileRepository.findByIdAndTenantId(profileId, tenantId)
                .orElseThrow(
                        () -> new StudentProfileNotFoundException("Student profile not found with ID: " + profileId));
        return mapToDTO(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentProfileDTO getStudentProfileByUserId(UUID userId) {
        UUID tenantId = TenantContext.getTenantId();
        return studentProfileRepository.findByUserIdAndTenantId(userId, tenantId)
                .map(this::mapToDTO)
                .orElse(null); // Return null instead of throwing 404
    }

    @Override
    public StudentProfileDTO updateStudentProfile(UUID profileId, StudentProfileUpdateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        StudentProfile profile = studentProfileRepository.findByIdAndTenantId(profileId, tenantId)
                .orElseThrow(
                        () -> new StudentProfileNotFoundException("Student profile not found with ID: " + profileId));

        // Enforce department restriction for Moderators
        if (SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
            if (profile.getDepartment() == null || !profile.getDepartment().getId().equals(modDeptId)) {
                log.warn("Moderator {} attempted to update student {} outside their department {}",
                        SecurityUtil.getCurrentUsername(), profileId, modDeptId);
                throw new RuntimeException("Unauthorized: You can only manage students in your own department");
            }
        }

        // Profile Locking Logic for Students
        boolean isStudent = com.placementos.core.security.SecurityUtil.hasAuthority("ROLE_STUDENT");
        boolean isVerified = profile.getVerificationStatus() == VerificationStatus.VERIFIED;

        // 1. Career/Flexible Fields (Always editable)
        if (request.getResumeS3Url() != null)
            profile.setResumeS3Url(request.getResumeS3Url());
        if (request.getSkills() != null)
            profile.setSkills(request.getSkills());
        if (request.getInternships() != null)
            profile.setInternships(request.getInternships());
        if (request.getExtracurricularActivities() != null)
            profile.setExtracurricularActivities(request.getExtracurricularActivities());
        if (request.getProjects() != null)
            profile.setProjects(request.getProjects());

        // 2. Personal/Academic Fields (Locked if Verified AND updater is a Student)
        if (isStudent && isVerified) {
            log.info("Student {} attempted to update locked academic fields. Skipping restricted fields.", profileId);
        } else {
            // Update User fields if provided
            User user = profile.getUser();
            boolean userUpdated = false;
            if (request.getFirstName() != null) {
                user.setFirstName(request.getFirstName());
                userUpdated = true;
            }
            if (request.getLastName() != null) {
                user.setLastName(request.getLastName());
                userUpdated = true;
            }
            if (request.getPhoneNumber() != null) {
                user.setPhoneNumber(request.getPhoneNumber());
                userUpdated = true;
            }
            if (userUpdated) {
                userRepository.save(user);
            }

            // Update Profile Academic fields
            if (request.getRollNumber() != null)
                profile.setRollNumber(request.getRollNumber());
            if (request.getCgpa() != null)
                profile.setCgpa(BigDecimal.valueOf(request.getCgpa()));
            if (request.getActiveBacklogs() != null)
                profile.setActiveBacklogs(request.getActiveBacklogs());
            if (request.getGraduationYear() != null)
                profile.setGraduationYear(request.getGraduationYear());
            if (request.getTenthPercentage() != null)
                profile.setTenthPercentage(BigDecimal.valueOf(request.getTenthPercentage()));
            if (request.getTenthSchool() != null)
                profile.setTenthSchool(request.getTenthSchool());

            if (request.getTenthBoard() != null)
                profile.setTenthBoard(request.getTenthBoard());
            if (request.getTenthPassingYear() != null)
                profile.setTenthPassingYear(request.getTenthPassingYear());

            if (request.getTwelfthPercentage() != null)
                profile.setTwelfthPercentage(BigDecimal.valueOf(request.getTwelfthPercentage()));
            if (request.getTwelfthSchool() != null)
                profile.setTwelfthSchool(request.getTwelfthSchool());

            if (request.getTwelfthBoard() != null)
                profile.setTwelfthBoard(request.getTwelfthBoard());
            if (request.getTwelfthPassingYear() != null)
                profile.setTwelfthPassingYear(request.getTwelfthPassingYear());

            if (request.getDiplomaPercentage() != null)
                profile.setDiplomaPercentage(BigDecimal.valueOf(request.getDiplomaPercentage()));

            // College & Semester Info
            if (request.getCurrentSemester() != null)
                profile.setCurrentSemester(request.getCurrentSemester());
            if (request.getCollegeName() != null)
                profile.setCollegeName(request.getCollegeName());

            // Diploma Details
            if (request.getDiplomaCollege() != null)
                profile.setDiplomaCollege(request.getDiplomaCollege());
            if (request.getDiplomaBranch() != null)
                profile.setDiplomaBranch(request.getDiplomaBranch());
            if (request.getDiplomaYear() != null)
                profile.setDiplomaYear(request.getDiplomaYear());

            // Semester SGPA Map -> JSON String
            if (request.getSemesterSGPA() != null) {
                try {
                    String sgpaJson = objectMapper.writeValueAsString(request.getSemesterSGPA());
                    profile.setSemesterSGPA(sgpaJson);
                } catch (JsonProcessingException e) {
                    log.error("Error serializing semester SGPA", e);
                    throw new RuntimeException("Invalid SGPA data format", e);
                }
            }

            // Extended Personal Info
            if (request.getPrimaryPhoneNumber() != null)
                profile.setPrimaryPhoneNumber(request.getPrimaryPhoneNumber());
            if (request.getSecondaryPhoneNumber() != null)
                profile.setSecondaryPhoneNumber(request.getSecondaryPhoneNumber());
            if (request.getInstitutionEmail() != null)
                profile.setInstitutionEmail(request.getInstitutionEmail());
            if (request.getPrimaryEmail() != null)
                profile.setPrimaryEmail(request.getPrimaryEmail());
            if (request.getSecondaryEmail() != null)
                profile.setSecondaryEmail(request.getSecondaryEmail());
            if (request.getResidentialAddress() != null)
                profile.setResidentialAddress(request.getResidentialAddress());
            if (request.getAccommodationType() != null) {
                try {
                    profile.setAccommodationType(AccommodationType.valueOf(request.getAccommodationType()));
                } catch (IllegalArgumentException e) {
                    throw new RuntimeException("Invalid Accommodation Type. Allowed: DAY_SCHOLAR, HOSTELLER");
                }
            }
            if (request.getPhotoUrl() != null)
                profile.setPhotoUrl(request.getPhotoUrl());
            if (request.getAcademicEntryType() != null) {
                try {
                    profile.setAcademicEntryType(AcademicEntryType.valueOf(request.getAcademicEntryType()));
                } catch (IllegalArgumentException e) {
                    throw new RuntimeException("Invalid Academic Entry Type. Allowed: REGULAR, LATERAL");
                }
            }
        }

        profile = studentProfileRepository.save(profile);
        log.info("Updated student profile for user {}", profile.getUser().getEmail());
        return mapToDTO(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StudentProfileDTO> getStudentsByDepartment(UUID departmentId, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();

        if (SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
            if (modDeptId != null && !modDeptId.equals(departmentId)) {
                log.warn("Moderator attempted to access department {}, but belongs to {}. Restricted to {}",
                        departmentId, modDeptId, modDeptId);
                departmentId = modDeptId;
            }
        }

        return studentProfileRepository.findByDepartmentIdAndTenantIdOrderByCgpaDesc(departmentId, tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StudentProfileDTO> getPlacedStudentsByDepartment(UUID departmentId, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        return studentProfileRepository.findByDepartmentIdAndTenantIdAndIsPlacedTrue(departmentId, tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StudentProfileDTO> searchStudents(String query, UUID departmentId, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();

        // If departmentId is provided explicitly, use it (typically for Admin).
        // If not, and session is MODERATOR, use moderator's department.
        UUID targetDeptId = departmentId;
        if (targetDeptId == null && SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            targetDeptId = SecurityUtil.getCurrentUserDepartmentId();
        }

        if (targetDeptId != null) {
            return studentProfileRepository.searchStudentsByDepartment(tenantId, targetDeptId, query, pageable)
                    .map(this::mapToDTO);
        }

        return studentProfileRepository.searchStudents(tenantId, query, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StudentProfileDTO> getStudentsByCGPA(UUID departmentId, Double minCGPA, Double maxCGPA,
            Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        return studentProfileRepository.findByDepartmentIdAndTenantIdAndCgpaBetween(
                departmentId, tenantId, BigDecimal.valueOf(minCGPA), BigDecimal.valueOf(maxCGPA), pageable)
                .map(this::mapToDTO);
    }

    @Override
    public void markAsPlaced(UUID profileId, UUID companyId) {
        UUID tenantId = TenantContext.getTenantId();
        StudentProfile profile = studentProfileRepository.findByIdAndTenantId(profileId, tenantId)
                .orElseThrow(
                        () -> new StudentProfileNotFoundException("Student profile not found with ID: " + profileId));

        profile.setIsPlaced(true);
        profile.setPlacedCompanyId(companyId);
        studentProfileRepository.save(profile);
        log.info("Student {} marked as placed with company {}", profileId, companyId);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentPlacementStatsDTO getPlacementStats(UUID departmentId) {
        UUID tenantId = TenantContext.getTenantId();
        long total = studentProfileRepository.countByDepartmentIdAndTenantId(departmentId, tenantId);
        long placed = studentProfileRepository.countByDepartmentIdAndTenantIdAndIsPlacedTrue(departmentId, tenantId);

        return StudentPlacementStatsDTO.builder()
                .departmentId(departmentId)
                .totalStudents(total)
                .placedStudents(placed)
                .unplacedStudents(total - placed)
                .placementPercentage(total > 0 ? (double) placed / total * 100 : 0)
                .build();
    }

    @Override
    public String uploadResume(UUID userId, MultipartFile file) {
        UUID tenantId = TenantContext.getTenantId();
        StudentProfile profile = studentProfileRepository.findByUserIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new StudentProfileNotFoundException(userId));

        com.placementos.domain.entity.FileStorage storage = fileStorageService.uploadFile(profile.getId(), file,
                com.placementos.domain.entity.FileStorage.FileCategory.RESUME);

        profile.setResumeS3Url(storage.getFilePath());
        studentProfileRepository.save(profile);

        log.info("Resume uploaded for user {}. Path: {}", userId, storage.getFilePath());
        return storage.getFilePath();
    }

    @Override
    public String uploadPhoto(UUID userId, MultipartFile file) {
        UUID tenantId = TenantContext.getTenantId();
        StudentProfile profile = studentProfileRepository.findByUserIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new StudentProfileNotFoundException(userId));

        // Validate image
        if (!file.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Only image files are allowed");
        }

        com.placementos.domain.entity.FileStorage storage = fileStorageService.uploadFile(profile.getId(), file,
                com.placementos.domain.entity.FileStorage.FileCategory.OTHER);

        profile.setPhotoUrl(storage.getFilePath());
        studentProfileRepository.save(profile);

        log.info("Profile photo uploaded for user {}. Path: {}", userId, storage.getFilePath());
        return storage.getFilePath();
    }

    @Override
    public int bulkImportStudents(UUID tenantId, MultipartFile file) {
        // Redundant as we have StudentImportService
        log.warn("Calling redundant bulkImportStudents in StudentProfileService");
        return 0;
    }

    @Override
    public void bulkInviteStudents(BulkInvitationRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();

        if (modDeptId == null && SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            throw new RuntimeException("Moderator must have an associated department to invite students");
        }

        Department department = null;
        if (modDeptId != null) {
            department = departmentRepository.findById(modDeptId)
                    .orElseThrow(() -> new RuntimeException("Moderator department not found"));
        }

        com.placementos.domain.entity.Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        for (StudentInvitationDTO invite : request.getStudents()) {
            if (userRepository.existsByEmailAndTenantId(invite.getEmail(), tenantId)) {
                log.warn("Skipping invitation for existing user: {}", invite.getEmail());
                continue;
            }

            // Create User
            String password = UUID.randomUUID().toString().substring(0, 8);
            User user = User.builder()
                    .email(invite.getEmail())
                    .firstName(invite.getFirstName())
                    .lastName(invite.getLastName())
                    .passwordHash(passwordEncoder.encode(password))
                    .role(UserRole.STUDENT)
                    .isActive(true)
                    .isVerified(false)
                    .department(department)
                    .tenantId(tenantId)
                    .build();

            user = userRepository.save(user);

            // Create Student Profile
            StudentProfile profile = StudentProfile.builder()
                    .user(user)
                    .tenantId(tenantId)
                    .rollNumber(invite.getRollNumber())
                    .department(department)
                    .verificationStatus(VerificationStatus.PENDING)
                    .isPlaced(false)
                    .profileCompletionPercentage(10)
                    .build();

            studentProfileRepository.save(profile);

            // Send Email
            String emailBody = String.format(
                    "Hello %s,\n\nYou have been invited to join the Placement Portal for %s.\n\n" +
                            "Your login credentials are:\n" +
                            "Email: %s\n" +
                            "Temporary Password: %s\n\n" +
                            "Please login and complete your profile.\n\nRegards,\nPlacement Cell",
                    invite.getFirstName(), tenant.getName(), invite.getEmail(), password);

            emailService.sendEmail(invite.getEmail(), "Invitation to Placement Portal", emailBody);
            log.info("Sent invitation to student: {}", invite.getEmail());
        }
    }

    @Override
    public boolean checkJobEligibility(UUID profileId, UUID jobId) {
        // Should call JobService or have internal logic
        return true;
    }

    @Override
    public void verifyStudent(UUID profileId, VerificationStatus status) {
        UUID tenantId = TenantContext.getTenantId();
        StudentProfile profile = studentProfileRepository.findByIdAndTenantId(profileId, tenantId)
                .orElseThrow(
                        () -> new StudentProfileNotFoundException("Student profile not found with ID: " + profileId));

        if (SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
            if (profile.getDepartment() == null || !profile.getDepartment().getId().equals(modDeptId)) {
                throw new RuntimeException("Unauthorized: Moderator can only verify students in their own department");
            }
        }

        profile.setVerificationStatus(status);

        // If verified, also update the User's is_verified flag
        if (status == VerificationStatus.VERIFIED) {
            User user = profile.getUser();
            user.setIsVerified(true);
            userRepository.save(user);
        } else if (status == VerificationStatus.REJECTED) {
            User user = profile.getUser();
            user.setIsVerified(false);
            userRepository.save(user);
        }

        studentProfileRepository.save(profile);
        log.info("Student profile {} verification status updated to {} by {}",
                profileId, status, SecurityUtil.getCurrentUsername());
    }

    @Override
    public void toggleStudentStatus(UUID userId, boolean isActive) {
        UUID tenantId = com.placementos.core.multitenant.TenantContext.getTenantId();
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (com.placementos.core.security.SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            UUID modDeptId = com.placementos.core.security.SecurityUtil.getCurrentUserDepartmentId();
            if (user.getDepartment() == null || !user.getDepartment().getId().equals(modDeptId)) {
                throw new RuntimeException("Unauthorized: Moderator can only manage students in their own department");
            }
        }

        user.setIsActive(isActive);
        userRepository.save(user);
        log.info("Student {} status toggled to {} by moderator/admin", userId, isActive);
    }

    @Override
    @Transactional
    public java.util.List<StudentProfileDTO> getVerificationQueue(int limit) {
        UUID tenantId = com.placementos.core.multitenant.TenantContext.getTenantId();
        log.info("Fetching verification queue for tenant: {} with limit: {}", tenantId, limit);
        return studentProfileRepository
                .findPendingVerificationsForUpdate(tenantId, org.springframework.data.domain.PageRequest.of(0, limit))
                .stream()
                .map(this::mapToDTO)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public long getVerificationQueueCount() {
        UUID tenantId = com.placementos.core.multitenant.TenantContext.getTenantId();
        return studentProfileRepository.countByTenantIdAndVerificationStatus(tenantId);
    }

    private StudentProfileDTO mapToDTO(StudentProfile profile) {
        User user = profile.getUser();
        return StudentProfileDTO.builder()
                .id(profile.getId())
                .userId(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .rollNumber(profile.getRollNumber())
                .departmentId(profile.getDepartment() != null ? profile.getDepartment().getId() : null)
                .departmentName(profile.getDepartment() != null ? profile.getDepartment().getName() : "N/A")
                .cgpa(profile.getCgpa())
                .activeBacklogs(profile.getActiveBacklogs())
                .tenthPercentage(profile.getTenthPercentage())
                .tenthSchool(profile.getTenthSchool())
                .tenthBoard(profile.getTenthBoard()) // New
                .tenthPassingYear(profile.getTenthPassingYear()) // New
                .twelfthPercentage(profile.getTwelfthPercentage())
                .twelfthSchool(profile.getTwelfthSchool())
                .twelfthBoard(profile.getTwelfthBoard()) // New
                .twelfthPassingYear(profile.getTwelfthPassingYear()) // New
                .diplomaPercentage(profile.getDiplomaPercentage())
                .semesterSGPA(parseSgpaJson(profile.getSemesterSGPA())) // New
                .currentSemester(profile.getCurrentSemester()) // New
                .collegeName(profile.getCollegeName()) // New
                .diplomaCollege(profile.getDiplomaCollege()) // New
                .diplomaBranch(profile.getDiplomaBranch()) // New
                .diplomaYear(profile.getDiplomaYear()) // New
                .primaryPhoneNumber(profile.getPrimaryPhoneNumber()) // New
                .secondaryPhoneNumber(profile.getSecondaryPhoneNumber()) // New
                .institutionEmail(profile.getInstitutionEmail()) // New
                .primaryEmail(profile.getPrimaryEmail())
                .secondaryEmail(profile.getSecondaryEmail())
                .residentialAddress(profile.getResidentialAddress())
                .accommodationType(
                        profile.getAccommodationType() != null ? profile.getAccommodationType().name() : null)
                .photoUrl(getSafePhotoUrl(profile.getPhotoUrl()))
                .resumeS3Url(profile.getResumeS3Url())
                .internships(profile.getInternships())
                .extracurricularActivities(profile.getExtracurricularActivities())
                .projects(profile.getProjects())
                .verificationStatus(profile.getVerificationStatus().name())
                .isPlaced(profile.getIsPlaced())
                .placedCompanyId(profile.getPlacedCompanyId() != null ? profile.getPlacedCompanyId().toString() : null)
                .profileCompletionPercentage(profile.getProfileCompletionPercentage())
                .graduationYear(profile.getGraduationYear())
                .academicEntryType(
                        profile.getAcademicEntryType() != null ? profile.getAcademicEntryType().name() : null)
                .skills(profile.getSkills() != null ? new java.util.ArrayList<>(profile.getSkills())
                        : java.util.Collections.emptyList())
                .createdAt(profile.getCreatedAt())
                .updatedAt(profile.getUpdatedAt())
                .build();
    }

    private Map<String, Double> parseSgpaJson(String json) {
        if (json == null || json.isEmpty()) {
            return java.util.Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, Double>>() {
            });
        } catch (JsonProcessingException e) {
            log.error("Error parsing SGPA JSON", e);
            return java.util.Collections.emptyMap();
        }

    }

    private String getSafePhotoUrl(String photoKey) {
        if (photoKey == null || photoKey.trim().isEmpty()) {
            return null;
        }
        try {
            return fileStorageService.getPresignedUrl(photoKey);
        } catch (Exception e) {
            log.error("Error generating presigned URL for photo key: {}. Error: {}", photoKey, e.getMessage());
            return null; // Return null if presigning fails, avoids 500
        }
    }
}
