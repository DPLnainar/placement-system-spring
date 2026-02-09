package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.InterviewCreateRequestDTO;
import com.placementos.api.dto.InterviewScheduleDTO;
import com.placementos.api.dto.InterviewUpdateRequestDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.enums.InterviewStatus;
import com.placementos.security.UserPrincipal;
import com.placementos.service.InterviewScheduleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/interviews")
@RequiredArgsConstructor
@Tag(name = "Interview Management", description = "APIs for scheduling and managing interviews")
public class InterviewScheduleController {

    private final InterviewScheduleService interviewScheduleService;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('INTERVIEW_CREATE', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Schedule a new interview")
    public ResponseEntity<ApiResponseDTO<InterviewScheduleDTO>> scheduleInterview(
            @Valid @RequestBody InterviewCreateRequestDTO request,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        InterviewScheduleDTO interview = interviewScheduleService.scheduleInterview(request, currentUser.getId());
        return ResponseEntity.ok(ApiResponseDTO.success(interview, "Interview scheduled successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_EDIT', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Update interview details")
    public ResponseEntity<ApiResponseDTO<InterviewScheduleDTO>> updateInterview(
            @PathVariable UUID id,
            @Valid @RequestBody InterviewUpdateRequestDTO request) {

        InterviewScheduleDTO interview = interviewScheduleService.updateInterview(id, request);
        return ResponseEntity.ok(ApiResponseDTO.success(interview, "Interview updated successfully"));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_EDIT', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Update interview status")
    public ResponseEntity<ApiResponseDTO<InterviewScheduleDTO>> updateStatus(
            @PathVariable UUID id,
            @RequestParam InterviewStatus status,
            @RequestParam(required = false) String feedback) {

        InterviewScheduleDTO interview = interviewScheduleService.updateStatus(id, status, feedback);
        return ResponseEntity.ok(ApiResponseDTO.success(interview, "Interview status updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_DELETE', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Cancel an interview")
    public ResponseEntity<ApiResponseDTO<Void>> cancelInterview(@PathVariable UUID id) {
        interviewScheduleService.cancelInterview(id);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Interview cancelled successfully"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_VIEW', 'ADMIN', 'RECRUITER', 'STUDENT')")
    @Operation(summary = "Get interview by ID")
    public ResponseEntity<ApiResponseDTO<InterviewScheduleDTO>> getInterviewById(@PathVariable UUID id) {
        return ResponseEntity
                .ok(ApiResponseDTO.success(interviewScheduleService.getInterviewById(id), "Interview details fetched"));
    }

    @GetMapping("/application/{applicationId}")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_VIEW', 'ADMIN', 'RECRUITER', 'STUDENT')")
    @Operation(summary = "Get interviews for an application")
    public ResponseEntity<ApiResponseDTO<List<InterviewScheduleDTO>>> getInterviewsForApplication(
            @PathVariable UUID applicationId) {
        return ResponseEntity.ok(ApiResponseDTO
                .success(interviewScheduleService.getInterviewsForApplication(applicationId), "Interviews fetched"));
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_VIEW', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Get interviews for a job")
    public ResponseEntity<ApiResponseDTO<List<InterviewScheduleDTO>>> getInterviewsForJob(@PathVariable UUID jobId) {
        return ResponseEntity
                .ok(ApiResponseDTO.success(interviewScheduleService.getInterviewsForJob(jobId), "Interviews fetched"));
    }

    @GetMapping("/student/me")
    @PreAuthorize("hasAuthority('STUDENT')")
    @Operation(summary = "Get my interviews (Student only)")
    public ResponseEntity<ApiResponseDTO<List<InterviewScheduleDTO>>> getMyInterviews(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(ApiResponseDTO.success(
                interviewScheduleService.getInterviewsForStudent(currentUser.getId()), "My interviews fetched"));
    }

    @GetMapping("/calendar")
    @PreAuthorize("hasAnyAuthority('INTERVIEW_VIEW', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Get interviews for calendar view")
    public ResponseEntity<ApiResponseDTO<List<InterviewScheduleDTO>>> getCalendarInterviews(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {

        return ResponseEntity.ok(ApiResponseDTO.success(
                interviewScheduleService.getInterviewsInDateRange(TenantContext.getTenantId(), start, end),
                "Calendar interviews fetched"));
    }
}
