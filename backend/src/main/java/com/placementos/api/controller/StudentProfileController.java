package com.placementos.api.controller;

import com.placementos.api.dto.*;
import com.placementos.service.*;
import com.placementos.core.security.SecurityUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/students/profiles")
@Tag(name = "Student Profile Management", description = "Endpoints for student profile operations")
public class StudentProfileController {

    private static final Logger log = LoggerFactory.getLogger(StudentProfileController.class);

    private final IStudentProfileService studentProfileService;
    private final IStudentImportService studentImportService;

    public StudentProfileController(IStudentProfileService studentProfileService,
            IStudentImportService studentImportService) {
        this.studentProfileService = studentProfileService;
        this.studentImportService = studentImportService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'STUDENT')")
    @Operation(summary = "Create a new student profile")
    public ResponseEntity<ApiResponseDTO<StudentProfileDTO>> createProfile(
            @Valid @RequestBody StudentProfileCreateRequestDTO request) {
        log.info("REST request to create student profile for user: {}", request.getUserId());

        // Security check: Students can only create their own profile
        if (SecurityUtil.hasAuthority("ROLE_STUDENT")) {
            UUID currentUserId = SecurityUtil.getCurrentUserId();
            if (!currentUserId.equals(request.getUserId())) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "You can only create your own profile");
            }
        }

        StudentProfileDTO profile = studentProfileService.createStudentProfile(request);
        return ResponseEntity.ok(ApiResponseDTO.success(profile, "Student profile created successfully"));
    }

    @GetMapping("/{profileId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Get student profile by ID")
    public ResponseEntity<ApiResponseDTO<StudentProfileDTO>> getProfile(@PathVariable UUID profileId) {
        StudentProfileDTO profile = studentProfileService.getStudentProfileById(profileId);
        return ResponseEntity.ok(ApiResponseDTO.success(profile));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Get student profile by User ID")
    public ResponseEntity<ApiResponseDTO<StudentProfileDTO>> getProfileByUserId(@PathVariable UUID userId) {
        StudentProfileDTO profile = studentProfileService.getStudentProfileByUserId(userId);
        return ResponseEntity.ok(ApiResponseDTO.success(profile));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get current student's profile")
    public ResponseEntity<ApiResponseDTO<StudentProfileDTO>> getMyProfile() {
        UUID userId = SecurityUtil.getCurrentUserId();
        StudentProfileDTO profile = studentProfileService.getStudentProfileByUserId(userId);
        return ResponseEntity.ok(ApiResponseDTO.success(profile));
    }

    @PatchMapping("/{profileId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Update student profile")
    public ResponseEntity<ApiResponseDTO<StudentProfileDTO>> updateProfile(
            @PathVariable UUID profileId,
            @Valid @RequestBody StudentProfileUpdateRequestDTO request) {
        log.info("REST request to update student profile: {}", profileId);
        StudentProfileDTO profile = studentProfileService.updateStudentProfile(profileId, request);
        return ResponseEntity.ok(ApiResponseDTO.success(profile, "Student profile updated successfully"));
    }

    @GetMapping("/department/{deptId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Get students by department")
    public ResponseEntity<ApiResponseDTO<Page<StudentProfileDTO>>> getByDepartment(
            @PathVariable UUID deptId,
            Pageable pageable) {
        Page<StudentProfileDTO> students = studentProfileService.getStudentsByDepartment(deptId, pageable);
        return ResponseEntity.ok(ApiResponseDTO.success(students));
    }

    @GetMapping("/my-department")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    @Operation(summary = "Get students for the current user's department")
    public ResponseEntity<ApiResponseDTO<Page<StudentProfileDTO>>> getByMyDepartment(Pageable pageable) {
        UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
        if (modDeptId == null) {
            log.warn("Attempted to fetch students by department, but user has no department associated");
            return ResponseEntity.ok(ApiResponseDTO.success(Page.empty()));
        }
        Page<StudentProfileDTO> students = studentProfileService.getStudentsByDepartment(modDeptId, pageable);
        return ResponseEntity.ok(ApiResponseDTO.success(students));
    }

    @GetMapping("/my-department/placed")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Get placed students for the current user's department")
    public ResponseEntity<ApiResponseDTO<Page<StudentProfileDTO>>> getPlacedByMyDepartment(Pageable pageable) {
        UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
        if (modDeptId == null) {
            log.warn("Attempted to fetch placed students by department, but user has no department associated");
            return ResponseEntity.ok(ApiResponseDTO.success(Page.empty()));
        }
        Page<StudentProfileDTO> students = studentProfileService.getPlacedStudentsByDepartment(modDeptId, pageable);
        return ResponseEntity.ok(ApiResponseDTO.success(students));
    }

    @PostMapping("/{userId}/resume")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Upload student resume")
    public ResponseEntity<ApiResponseDTO<String>> uploadResume(
            @PathVariable UUID userId,
            @RequestParam("file") MultipartFile file) {
        log.info("REST request to upload resume for user: {}", userId);
        String url = studentProfileService.uploadResume(userId, file);
        return ResponseEntity.ok(ApiResponseDTO.success(url, "Resume uploaded successfully"));
    }

    @PostMapping("/{userId}/photo")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Upload student profile photo")
    public ResponseEntity<ApiResponseDTO<String>> uploadPhoto(
            @PathVariable UUID userId,
            @RequestParam("file") MultipartFile file) {
        log.info("REST request to upload photo for user: {}", userId);
        String url = studentProfileService.uploadPhoto(userId, file);
        return ResponseEntity.ok(ApiResponseDTO.success(url, "Profile photo uploaded successfully"));
    }

    @PatchMapping("/{userId}/toggle-status")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Toggle student active status (Block/Unblock)")
    public ResponseEntity<ApiResponseDTO<Void>> toggleStatus(
            @PathVariable UUID userId,
            @RequestParam boolean isActive) {
        log.info("REST request to toggle status for user: {} to {}", userId, isActive);
        studentProfileService.toggleStudentStatus(userId, isActive);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Student status updated successfully"));
    }

    @PostMapping("/bulk-invite/upload")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Upload and parse student list for invitation preview")
    public ResponseEntity<ApiResponseDTO<java.util.List<StudentInvitationDTO>>> uploadBulkInvite(
            @RequestParam("file") MultipartFile file) {
        log.info("REST request to parse bulk invitation file: {}", file.getOriginalFilename());
        java.util.List<StudentInvitationDTO> students = studentImportService.parseStudents(file);
        return ResponseEntity.ok(ApiResponseDTO.success(students, "File parsed successfully"));
    }

    @PostMapping("/bulk-invite/process")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Process bulk student invitations")
    public ResponseEntity<ApiResponseDTO<Void>> processBulkInvite(
            @Valid @RequestBody BulkInvitationRequestDTO request) {
        log.info("REST request to process {} bulk invitations", request.getStudents().size());
        studentProfileService.bulkInviteStudents(request);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Student invitations sent successfully"));
    }
}
