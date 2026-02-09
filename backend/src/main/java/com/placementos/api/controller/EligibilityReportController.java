package com.placementos.api.controller;

import com.placementos.api.dto.*;
import com.placementos.service.IEligibilityReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/reports/eligibility")
@RequiredArgsConstructor
@Tag(name = "Eligibility Reports", description = "Analytics and reporting for eligibility system")
@PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
public class EligibilityReportController {

    private final IEligibilityReportService eligibilityReportService;

    @GetMapping("/statistics")
    @Operation(summary = "Get overall eligibility statistics", description = "Returns comprehensive statistics including student counts, eligibility metrics, and appeal data")
    @ApiResponse(responseCode = "200", description = "Statistics retrieved successfully")
    public ResponseEntity<EligibilityStatistics> getStatistics() {
        EligibilityStatistics stats = eligibilityReportService.getEligibilityStatistics();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/jobs")
    @Operation(summary = "Get per-job eligibility analytics", description = "Returns eligibility analytics for each job with pagination support")
    @ApiResponse(responseCode = "200", description = "Job analytics retrieved successfully")
    public ResponseEntity<Page<JobEligibilityAnalytics>> getJobAnalytics(Pageable pageable) {
        Page<JobEligibilityAnalytics> analytics = eligibilityReportService.getJobAnalytics(pageable);
        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/branches")
    @Operation(summary = "Get branch-wise eligibility distribution", description = "Returns eligibility distribution across different branches/departments")
    @ApiResponse(responseCode = "200", description = "Branch distribution retrieved successfully")
    public ResponseEntity<List<BranchEligibilityDistribution>> getBranchDistribution() {
        List<BranchEligibilityDistribution> distribution = eligibilityReportService.getBranchDistribution();
        return ResponseEntity.ok(distribution);
    }

    @GetMapping("/gpa-distribution")
    @Operation(summary = "Get GPA distribution with eligibility scores", description = "Returns distribution of students across GPA ranges with average eligibility scores")
    @ApiResponse(responseCode = "200", description = "GPA distribution retrieved successfully")
    public ResponseEntity<List<GpaDistribution>> getGpaDistribution() {
        List<GpaDistribution> distribution = eligibilityReportService.getGpaDistribution();
        return ResponseEntity.ok(distribution);
    }

    @GetMapping("/appeals")
    @Operation(summary = "Get appeal statistics", description = "Returns statistics about eligibility appeals including approval rates and review times")
    @ApiResponse(responseCode = "200", description = "Appeal statistics retrieved successfully")
    public ResponseEntity<AppealStatistics> getAppealStatistics() {
        AppealStatistics stats = eligibilityReportService.getAppealStatistics();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/trends")
    @Operation(summary = "Get eligibility trends over time", description = "Returns eligibility trends showing daily changes in eligible/ineligible students")
    @ApiResponse(responseCode = "200", description = "Trends retrieved successfully")
    public ResponseEntity<List<StudentEligibilityTrend>> getTrends(
            @RequestParam(defaultValue = "30") int days) {
        List<StudentEligibilityTrend> trends = eligibilityReportService.getEligibilityTrends(days);
        return ResponseEntity.ok(trends);
    }

    @GetMapping("/export/csv")
    @Operation(summary = "Export eligibility data as CSV", description = "Downloads all eligibility data in CSV format")
    @ApiResponse(responseCode = "200", description = "CSV file generated successfully")
    @SuppressWarnings("null") // Fix IDE warning
    public ResponseEntity<InputStreamResource> exportCSV() {
        ByteArrayInputStream csvData = eligibilityReportService.exportEligibilityDataAsCSV();

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=eligibility_report.csv");
        headers.add(HttpHeaders.CONTENT_TYPE, "text/csv");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(new InputStreamResource(csvData));
    }
}
