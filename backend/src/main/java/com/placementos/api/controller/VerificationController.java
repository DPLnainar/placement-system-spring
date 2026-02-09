package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.domain.entity.FileStorage;
import com.placementos.service.IFileStorageService;
import com.placementos.service.IStudentProfileService;
import com.placementos.api.dto.StudentProfileDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/v1/verification")
@Tag(name = "Student Verification", description = "Endpoints for student document verification status")
public class VerificationController {

    private static final Logger log = LoggerFactory.getLogger(VerificationController.class);

    private final IFileStorageService fileStorageService;
    private final IStudentProfileService studentProfileService;

    public VerificationController(IFileStorageService fileStorageService,
            IStudentProfileService studentProfileService) {
        this.fileStorageService = fileStorageService;
        this.studentProfileService = studentProfileService;
    }

    @GetMapping("/students/{studentId}/files")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Get all uploaded files for a student")
    public ResponseEntity<ApiResponseDTO<List<FileStorage>>> getStudentFiles(@PathVariable UUID studentId) {
        log.info("REST request to get files for student: {}", studentId);
        List<FileStorage> files = fileStorageService.getStudentFiles(studentId);
        return ResponseEntity.ok(ApiResponseDTO.success(files));
    }

    @GetMapping("/students/{studentId}/status")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'MODERATOR', 'SUPER_ADMIN')")
    @Operation(summary = "Get verification status for a student")
    public ResponseEntity<ApiResponseDTO<Map<String, String>>> getVerificationStatus(@PathVariable UUID studentId) {
        log.info("REST request to get verification status for student: {}", studentId);

        // This should probably match the profile ID or user ID.
        // The frontend passes studentId which is usually user.id in this project.
        StudentProfileDTO profile = studentProfileService.getStudentProfileByUserId(studentId);

        Map<String, String> status = new HashMap<>();
        status.put("verificationStatus", profile.getVerificationStatus());
        status.put("studentId", studentId.toString());

        return ResponseEntity.ok(ApiResponseDTO.success(status));
    }

    @GetMapping("/queue")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Get verification queue for moderators")
    public ResponseEntity<ApiResponseDTO<java.util.Map<String, Object>>> getVerificationQueue(
            @RequestParam(defaultValue = "10") int limit) {
        log.info("REST request to get verification queue with limit: {}", limit);
        java.util.List<StudentProfileDTO> queue = studentProfileService.getVerificationQueue(limit);
        long count = studentProfileService.getVerificationQueueCount();

        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("data", queue);
        response.put("count", count);

        return ResponseEntity.ok(ApiResponseDTO.success(response));
    }

    @GetMapping("/queue/count")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Get verification queue count")
    public ResponseEntity<ApiResponseDTO<java.util.Map<String, Long>>> getVerificationQueueCount() {
        long count = studentProfileService.getVerificationQueueCount();
        java.util.Map<String, Long> response = new java.util.HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(ApiResponseDTO.success(response));
    }

    @GetMapping("/{studentId}/details")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Get full student details for verification")
    public ResponseEntity<ApiResponseDTO<StudentProfileDTO>> getStudentDetails(@PathVariable UUID studentId) {
        log.info("REST request to get student details for verification: {}", studentId);
        return ResponseEntity.ok(ApiResponseDTO.success(studentProfileService.getStudentProfileByUserId(studentId)));
    }

    @PostMapping("/students/{studentId}/verify")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Verify or Reject a student's profile")
    public ResponseEntity<ApiResponseDTO<Void>> verifyStudent(
            @PathVariable UUID studentId,
            @RequestParam com.placementos.domain.entity.enums.VerificationStatus status) {
        log.info("REST request to verify student {} with status {}", studentId, status);

        // Find profile by user ID as frontend often passes user.id
        StudentProfileDTO profile = studentProfileService.getStudentProfileByUserId(studentId);
        studentProfileService.verifyStudent(profile.getId(), status);

        return ResponseEntity.ok(ApiResponseDTO.success(null, "Student verification status updated successfully"));
    }
}
