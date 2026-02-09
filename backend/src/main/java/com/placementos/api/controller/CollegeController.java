package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Tenant;
import com.placementos.service.CollegeManagementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/college")
public class CollegeController {

    private static final Logger log = LoggerFactory.getLogger(CollegeController.class);

    private final CollegeManagementService collegeManagementService;

    public CollegeController(CollegeManagementService collegeManagementService) {
        this.collegeManagementService = collegeManagementService;
    }

    /**
     * Get current college details (All roles in tenant)
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponseDTO<Tenant>> getMyCollege() {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching details for current college: {}", tenantId);
        return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.getCollege(tenantId)));
    }

    /**
     * Update college profile (ADMIN only)
     */
    @PutMapping("/profile")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<Tenant>> updateCollegeProfile(@RequestBody Tenant collegeUpdate) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Request to update college profile for tenant: {}", tenantId);
        return ResponseEntity
                .ok(ApiResponseDTO.success(collegeManagementService.updateCollege(tenantId, collegeUpdate)));
    }

    /**
     * Get college stats (ADMIN and MODERATOR)
     */
    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<?>> getCollegeStats() {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching stats for college: {}", tenantId);
        return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.getCollegeStats(tenantId)));
    }
}
