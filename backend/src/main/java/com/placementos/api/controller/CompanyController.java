package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.CompanyCreateRequestDTO;
import com.placementos.api.dto.CompanyDTO;
import com.placementos.api.dto.CompanyUpdateRequestDTO;
import com.placementos.service.ICompanyService;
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
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/companies")
public class CompanyController {

    private static final Logger log = LoggerFactory.getLogger(CompanyController.class);

    private final ICompanyService companyService;

    public CompanyController(ICompanyService companyService) {
        this.companyService = companyService;
    }

    /**
     * Get all companies (All roles)
     */
    @GetMapping
    public ResponseEntity<ApiResponseDTO<List<CompanyDTO>>> getAllCompanies() {
        log.info("Request to get all companies");
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.getAllCompanies()));
    }

    /**
     * Get paginated companies
     */
    @GetMapping("/paginated")
    public ResponseEntity<ApiResponseDTO<Page<CompanyDTO>>> getAllCompaniesPaginated(
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        log.info("Request to get paginated companies");
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.getAllCompaniesPaginated(pageable)));
    }

    /**
     * Get company by ID
     */
    @GetMapping("/{companyId}")
    public ResponseEntity<ApiResponseDTO<CompanyDTO>> getCompany(@PathVariable UUID companyId) {
        log.info("Request to get company: {}", companyId);
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.getCompanyById(companyId)));
    }

    /**
     * Create new company (ADMIN and MODERATOR)
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<CompanyDTO>> createCompany(
            @Valid @RequestBody CompanyCreateRequestDTO request) {
        log.info("Request to create company: {}", request.getName());
        return ResponseEntity.status(201)
                .body(ApiResponseDTO.success(companyService.createCompany(request), "Company created successfully"));
    }

    /**
     * Update company (ADMIN and MODERATOR)
     */
    @PutMapping("/{companyId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<CompanyDTO>> updateCompany(
            @PathVariable UUID companyId,
            @Valid @RequestBody CompanyUpdateRequestDTO request) {
        log.info("Request to update company: {}", companyId);
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.updateCompany(companyId, request),
                "Company updated successfully"));
    }

    /**
     * Delete company (ADMIN only)
     */
    @DeleteMapping("/{companyId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<Void>> deleteCompany(@PathVariable UUID companyId) {
        log.info("Request to delete company: {}", companyId);
        companyService.deleteCompany(companyId);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Company deleted successfully"));
    }

    /**
     * Search companies by name
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponseDTO<List<CompanyDTO>>> searchCompanies(@RequestParam String name) {
        log.info("Searching companies matching: {}", name);
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.searchCompaniesByName(name)));
    }

    /**
     * Get verified companies
     */
    @GetMapping("/verified")
    public ResponseEntity<ApiResponseDTO<List<CompanyDTO>>> getVerifiedCompanies() {
        log.info("Request to get verified companies");
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.getVerifiedCompanies()));
    }

    /**
     * Verify a company (ADMIN only)
     */
    @PatchMapping("/{companyId}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<CompanyDTO>> verifyCompany(@PathVariable UUID companyId) {
        log.info("Request to verify company: {}", companyId);
        return ResponseEntity.ok(ApiResponseDTO.success(companyService.verifyCompany(companyId),
                "Company verified successfully"));
    }
}
