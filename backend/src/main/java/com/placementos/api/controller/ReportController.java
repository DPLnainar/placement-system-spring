package com.placementos.api.controller;

import com.placementos.core.multitenant.TenantContext;
import com.placementos.service.IReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayInputStream;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reports")
@Slf4j
@Tag(name = "Reports", description = "Endpoints for generating placement reports")
public class ReportController {

    private final IReportService reportService;

    public ReportController(IReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/placements/download")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @SuppressWarnings("null") // Fix IDE warning
    @Operation(summary = "Generate and download the Placement Report PDF")
    public ResponseEntity<InputStreamResource> downloadPlacementReport() {
        UUID tenantId = TenantContext.getTenantId();
        log.info("REST request to generate Placement Report PDF for tenant: {}", tenantId);

        // Assuming a similar service call for placement reports
        ByteArrayInputStream bis = reportService.generatePlacementReportPDF(tenantId);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=placement_report.pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }

    @GetMapping("/yearbook")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Generate and download the Placement Year Book PDF")
    @SuppressWarnings("null") // Fix IDE warning
    public ResponseEntity<InputStreamResource> downloadYearBook() {
        UUID tenantId = TenantContext.getTenantId();
        log.info("REST request to generate Year Book PDF for tenant: {}", tenantId);

        ByteArrayInputStream bis = reportService.generateYearBookPDF(tenantId);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=yearbook.pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }
}
