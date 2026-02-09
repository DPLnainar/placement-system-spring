package com.placementos.api.controller;

import com.placementos.api.dto.AnalyticsDTO;
import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.core.security.SecurityUtil;
import com.placementos.service.IAnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/analytics")
@Slf4j
@Tag(name = "Analytics", description = "Endpoints for dashboard statistics")
public class AnalyticsController {

    private final IAnalyticsService analyticsService;

    public AnalyticsController(IAnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/college")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Get overall college placement analytics")
    public ResponseEntity<ApiResponseDTO<AnalyticsDTO>> getCollegeStats() {
        UUID tenantId = TenantContext.getTenantId();
        return ResponseEntity.ok(ApiResponseDTO.success(analyticsService.getCollegeAnalytics(tenantId)));
    }

    @GetMapping("/department")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    @Operation(summary = "Get department-specific placement analytics")
    public ResponseEntity<ApiResponseDTO<AnalyticsDTO>> getDepartmentStats(
            @RequestParam(required = false) UUID departmentId) {
        UUID tenantId = TenantContext.getTenantId();
        UUID deptId = departmentId;

        if (deptId == null && SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            // Assuming SecurityUtil.getCurrentUserDepartmentId() now returns UUID or is
            // compatible
            deptId = SecurityUtil.getCurrentUserDepartmentId();
        }

        return ResponseEntity.ok(ApiResponseDTO.success(analyticsService.getDepartmentAnalytics(tenantId, deptId)));
    }
}
