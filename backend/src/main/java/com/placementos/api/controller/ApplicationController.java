package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.ApplicationDTO;
import com.placementos.domain.entity.ApplicationStatus;
import com.placementos.service.IApplicationService;
import com.placementos.core.security.SecurityUtil;
import com.placementos.domain.entity.User;
import com.placementos.domain.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private static final Logger log = LoggerFactory.getLogger(ApplicationController.class);

    private final IApplicationService applicationService;
    private final UserRepository userRepository;

    public ApplicationController(IApplicationService applicationService, UserRepository userRepository) {
        this.applicationService = applicationService;
        this.userRepository = userRepository;
    }

    /**
     * Apply for a job (STUDENT only)
     */
    @PostMapping("/apply/{jobId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseDTO<ApplicationDTO>> applyForJob(@PathVariable UUID jobId) {
        log.info("Student application request for job: {}", jobId);
        return ResponseEntity.status(201)
                .body(ApiResponseDTO.success(applicationService.applyForJob(jobId), "Applied successfully"));
    }

    /**
     * Get applications for a specific job (ADMIN or MODERATOR)
     */
    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Page<ApplicationDTO>>> getApplicationsForJob(
            @PathVariable UUID jobId,
            @PageableDefault(size = 20, sort = "appliedAt") Pageable pageable) {
        log.info("Fetching applications for job: {}", jobId);
        return ResponseEntity.ok(ApiResponseDTO.success(applicationService.getApplicationsForJob(jobId, pageable)));
    }

    /**
     * Get all applications for the tenant (ADMIN or MODERATOR)
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Page<ApplicationDTO>>> getAllApplications(
            @PageableDefault(size = 20, sort = "appliedAt") Pageable pageable) {
        log.info("Fetching all applications for tenant");
        return ResponseEntity.ok(ApiResponseDTO.success(applicationService.getAllApplications(pageable)));
    }

    /**
     * Get applications for the current student
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseDTO<Page<ApplicationDTO>>> getMyApplications(
            @PageableDefault(size = 20, sort = "appliedAt") Pageable pageable) {
        String email = SecurityUtil.getCurrentUsername();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        log.info("Fetching applications for current student: {}", user.getId());
        return ResponseEntity
                .ok(ApiResponseDTO.success(applicationService.getApplicationsForStudent(user.getId(), pageable)));
    }

    /**
     * Get applications for a student (The student themselves, ADMIN, or MODERATOR)
     */
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Page<ApplicationDTO>>> getApplicationsForStudent(
            @PathVariable UUID studentId,
            @PageableDefault(size = 20, sort = "appliedAt") Pageable pageable) {
        log.info("Fetching applications for student: {}", studentId);
        return ResponseEntity
                .ok(ApiResponseDTO.success(applicationService.getApplicationsForStudent(studentId, pageable)));
    }

    /**
     * Update application status manually (ADMIN or MODERATOR)
     */
    @PatchMapping("/{applicationId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Void>> updateStatus(
            @PathVariable UUID applicationId,
            @RequestParam ApplicationStatus status,
            @RequestParam(required = false) String remarks) {
        log.info("REST request to update application {} status to {}", applicationId, status);
        applicationService.updateApplicationStatus(applicationId, status, remarks);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Application status updated successfully"));
    }

    /**
     * Bulk process results (Shortlisting/Offers) for a job (ADMIN or MODERATOR)
     */
    @PostMapping("/job/{jobId}/bulk-results")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Map<String, Object>>> processBulkResults(
            @PathVariable UUID jobId,
            @RequestParam("file") MultipartFile file,
            @RequestParam ApplicationStatus status) {
        log.info("Bulk processing {} results for job: {}", status, jobId);
        Map<String, Object> result = applicationService.processBulkResults(jobId, file, status);
        return ResponseEntity.ok(ApiResponseDTO.success(result, "Bulk results processed successfully"));
    }

    /**
     * Respond to an offer (STUDENT only)
     */
    @PostMapping("/{applicationId}/respond")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseDTO<Void>> respondToOffer(
            @PathVariable UUID applicationId,
            @RequestParam ApplicationStatus status) {
        log.info("Student responding to offer for application: {} with status: {}", applicationId, status);
        applicationService.respondToOffer(applicationId, status);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Response recorded successfully"));
    }
}
