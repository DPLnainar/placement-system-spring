package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.JobCreateRequestDTO;
import com.placementos.api.dto.JobDTO;
import com.placementos.api.dto.JobUpdateRequestDTO;
import com.placementos.api.dto.StudentJobEligibilityDTO;
import com.placementos.service.IJobService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private static final Logger log = LoggerFactory.getLogger(JobController.class);

    private final IJobService jobService;

    public JobController(IJobService jobService) {
        this.jobService = jobService;
    }

    /**
     * Create a new job (ADMIN or MODERATOR)
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<JobDTO>> createJob(@Valid @RequestBody JobCreateRequestDTO request) {
        log.info("Request to create job: {}", request.getRole());
        return ResponseEntity.status(201)
                .body(ApiResponseDTO.success(jobService.createJob(request), "Job created successfully"));
    }

    /**
     * Get all jobs with pagination (All roles)
     */
    @GetMapping
    public ResponseEntity<ApiResponseDTO<Page<JobDTO>>> getAllJobs(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        log.info("Request to get all jobs");
        return ResponseEntity.ok(ApiResponseDTO.success(jobService.getAllJobs(pageable)));
    }

    /**
     * Get active jobs (All roles)
     */
    @GetMapping("/active")
    public ResponseEntity<ApiResponseDTO<Page<JobDTO>>> getActiveJobs(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        log.info("Request to get active jobs");
        return ResponseEntity.ok(ApiResponseDTO.success(jobService.getActiveJobs(pageable)));
    }

    /**
     * Get job by ID
     */
    @GetMapping("/{jobId}")
    public ResponseEntity<ApiResponseDTO<JobDTO>> getJob(@PathVariable UUID jobId) {
        log.info("Request to get job details: {}", jobId);
        return ResponseEntity.ok(ApiResponseDTO.success(jobService.getJobById(jobId)));
    }

    /**
     * Update job details (ADMIN or MODERATOR)
     */
    @PutMapping("/{jobId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<JobDTO>> updateJob(
            @PathVariable UUID jobId,
            @Valid @RequestBody JobUpdateRequestDTO request) {
        log.info("Request to update job: {}", jobId);
        return ResponseEntity
                .ok(ApiResponseDTO.success(jobService.updateJob(jobId, request), "Job updated successfully"));
    }

    /**
     * Delete job / mark inactive (ADMIN only)
     */
    @DeleteMapping("/{jobId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<Void>> deleteJob(@PathVariable UUID jobId) {
        log.info("Request to delete job: {}", jobId);
        jobService.deleteJob(jobId);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Job deleted successfully"));
    }

    /**
     * Check eligibility for a student (STUDENT or MODERATOR)
     */
    @GetMapping("/{jobId}/check-eligibility/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'MODERATOR', 'ADMIN')")
    public ResponseEntity<ApiResponseDTO<Boolean>> checkEligibility(
            @PathVariable UUID jobId,
            @PathVariable UUID studentId) {
        log.info("Checking eligibility for student {} for job {}", studentId, jobId);
        return ResponseEntity.ok(ApiResponseDTO.success(jobService.checkEligibility(studentId, jobId)));
    }

    /**
     * Get detailed eligibility reasons for a student
     */
    @GetMapping("/{jobId}/eligibility-detail/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'MODERATOR', 'ADMIN')")
    public ResponseEntity<ApiResponseDTO<StudentJobEligibilityDTO>> getEligibilityDetail(
            @PathVariable UUID jobId,
            @PathVariable UUID studentId) {
        log.info("Fetching detailed eligibility for student {} for job {}", studentId, jobId);
        return ResponseEntity.ok(ApiResponseDTO.success(jobService.checkEligibilityDetailed(studentId, jobId)));
    }

    /**
     * Get eligible jobs for a student (STUDENT or MODERATOR)
     */
    @GetMapping("/eligible/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'MODERATOR', 'ADMIN')")
    public ResponseEntity<ApiResponseDTO<List<JobDTO>>> getEligibleJobs(@PathVariable UUID studentId) {
        log.info("Fetching eligible jobs for student {}", studentId);
        return ResponseEntity.ok(ApiResponseDTO.success(jobService.getEligibleJobsForStudent(studentId)));
    }

    /**
     * Dry-run to count eligible students for a potential job posting (ADMIN or
     * MODERATOR)
     */
    @PostMapping("/calculate-eligible")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Map<String, Long>>> countEligible(
            @Valid @RequestBody JobCreateRequestDTO request) {
        log.info("Calculating eligible students for potential job creation");
        long count = jobService.countEligibleStudents(request);
        return ResponseEntity.ok(ApiResponseDTO.success(Map.of("count", count)));
    }
}
