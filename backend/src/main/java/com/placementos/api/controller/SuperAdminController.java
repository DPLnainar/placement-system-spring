package com.placementos.api.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.TenantProvisioningRequestDTO;
import com.placementos.domain.entity.Tenant;
import com.placementos.service.CollegeManagementService;
import com.placementos.service.IUserService;
import jakarta.validation.Valid;
// import lombok.RequiredArgsConstructor; // REMOVED
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/super-admin")
// @RequiredArgsConstructor // REMOVED
public class SuperAdminController {
    private static final Logger log = LoggerFactory.getLogger(SuperAdminController.class);

    private final CollegeManagementService collegeManagementService;
    private final IUserService userService;

    public SuperAdminController(CollegeManagementService collegeManagementService, IUserService userService) {
        this.collegeManagementService = collegeManagementService;
        this.userService = userService;
    }

    /**
     * Provision a new college/tenant (Input: Name, Slug, Email, Plan)
     */
    @PostMapping("/tenants")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<Tenant>> provisionTenant(
            @Valid @RequestBody TenantProvisioningRequestDTO request) {
        log.info("SuperAdmin request: Provision tenant '{}'", request.getCollegeName());
        Tenant tenant = collegeManagementService.provisionCollege(request);
        return ResponseEntity.status(201).body(ApiResponseDTO.success(tenant, "Tenant provisioned successfully"));
    }

    /**
     * List all tenants (Paginated, Filterable by status)
     */
    @GetMapping("/tenants")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<Page<Tenant>>> getAllTenants(
            @RequestParam(required = false) Tenant.TenantStatus status,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {

        if (search != null && !search.isEmpty()) {
            return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.searchColleges(search, pageable)));
        }

        if (status != null) {
            return ResponseEntity
                    .ok(ApiResponseDTO.success(collegeManagementService.getCollegesByStatus(status, pageable)));
        }
        return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.getAllColleges(pageable)));
    }

    /**
     * Get Tenant Details by ID
     */
    @GetMapping("/tenants/{tenantId}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<Tenant>> getTenant(@PathVariable UUID tenantId) {
        return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.getCollege(tenantId)));
    }

    /**
     * Update Tenant Status (Suspend/Activate)
     */
    @PatchMapping("/tenants/{tenantId}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<Tenant>> updateTenantStatus(
            @PathVariable UUID tenantId,
            @RequestBody Tenant statusUpdate) {

        // We expect only status update here mostly, but reusing Tenant object for
        // simplicity
        Tenant existing = collegeManagementService.getCollege(tenantId);

        if (statusUpdate.getTenantStatus() != null) {
            existing.setTenantStatus(statusUpdate.getTenantStatus());
        }
        if (statusUpdate.getIsActive() != null) {
            existing.setIsActive(statusUpdate.getIsActive());
        }

        // We reuse the update method
        return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.updateCollege(tenantId, existing)));
    }

    /**
     * Get Global Dashboard KPIs
     */
    @GetMapping("/stats")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<?>> getGlobalStats() {
        // Enhanced Global Stats
        return ResponseEntity.ok(ApiResponseDTO.success(collegeManagementService.getGlobalPlatformStats()));
    }

    /**
     * Reset password for a tenant's admin user
     */
    @PostMapping("/tenants/{tenantId}/reset-admin-password")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<?>> resetTenantAdminPassword(
            @PathVariable UUID tenantId,
            @RequestBody java.util.Map<String, String> request) {

        String newPassword = request.getOrDefault("newPassword", "Admin@123");

        log.info("SuperAdmin request: Reset admin password for tenant ID: {}", tenantId);

        try {
            collegeManagementService.resetTenantAdminPassword(tenantId, newPassword);

            return ResponseEntity.ok(ApiResponseDTO.success(java.util.Map.of(
                    "newPassword", newPassword), "Password reset successfully"));
        } catch (Exception e) {
            log.error("Error resetting password", e);
            throw new RuntimeException("Failed to reset password: " + e.getMessage());
        }
    }

    /**
     * Get All Users Globally (Paginated, Searchable)
     */
    @GetMapping("/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<?>> getAllGlobalUsers(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {

        try {
            // Use a service method that bypasses tenant filters
            return ResponseEntity.ok(ApiResponseDTO.success(userService.getAllGlobalUsers(search, pageable)));
        } catch (Exception e) {
            log.error("Failed to fetch global users", e);
            throw new RuntimeException("Failed to load users: " + e.getMessage());
        }
    }
}
