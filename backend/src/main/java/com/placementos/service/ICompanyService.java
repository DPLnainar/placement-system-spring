package com.placementos.service;

import com.placementos.api.dto.CompanyCreateRequestDTO;
import com.placementos.api.dto.CompanyDTO;
import com.placementos.api.dto.CompanyUpdateRequestDTO;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

/**
 * Service interface for Company management operations
 */
public interface ICompanyService {

    /**
     * Get all companies for the current tenant
     */
    List<CompanyDTO> getAllCompanies();

    /**
     * Get paginated companies for the current tenant
     */
    Page<CompanyDTO> getAllCompaniesPaginated(Pageable pageable);

    /**
     * Get company by ID with tenant isolation
     */
    CompanyDTO getCompanyById(UUID companyId);

    /**
     * Get company by code and tenant
     */
    CompanyDTO getCompanyByCode(String code);

    /**
     * Create a new company
     */
    CompanyDTO createCompany(CompanyCreateRequestDTO request);

    /**
     * Update existing company
     */
    CompanyDTO updateCompany(UUID companyId, CompanyUpdateRequestDTO request);

    /**
     * Delete company (only if no active jobs)
     */
    void deleteCompany(UUID companyId);

    /**
     * Verify a company
     */
    CompanyDTO verifyCompany(UUID companyId);

    /**
     * Get all verified and active companies
     */
    List<CompanyDTO> getVerifiedCompanies();

    /**
     * Search companies by name
     */
    List<CompanyDTO> searchCompaniesByName(String name);

    /**
     * Get companies by industry
     */
    List<CompanyDTO> getCompaniesByIndustry(String industry);

    /**
     * Get company with job statistics
     */
    CompanyDTO getCompanyWithStats(UUID companyId);

    /**
     * Get companies awaiting verification
     */
    List<CompanyDTO> getPendingVerificationCompanies();

    /**
     * Update company status
     */
    CompanyDTO updateCompanyStatus(UUID companyId, String status);
}
