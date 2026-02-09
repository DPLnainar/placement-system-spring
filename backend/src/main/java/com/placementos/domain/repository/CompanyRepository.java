package com.placementos.domain.repository;

import com.placementos.domain.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CompanyRepository extends JpaRepository<Company, UUID> {

    /**
     * Find all companies for a specific tenant
     */
    List<Company> findByTenantId(UUID tenantId);

    /**
     * Find all active companies for a specific tenant
     */
    List<Company> findByTenantIdAndIsActiveTrue(UUID tenantId);

    /**
     * Find all verified companies for a specific tenant
     */
    List<Company> findByTenantIdAndIsVerifiedTrue(UUID tenantId);

    /**
     * Find all companies by status
     */
    List<Company> findByTenantIdAndStatus(UUID tenantId, Company.CompanyStatus status);

    /**
     * Find company by ID and tenant ID with tenant isolation
     */
    Optional<Company> findByIdAndTenantId(UUID id, UUID tenantId);

    /**
     * Find company by code and tenant ID
     */
    Optional<Company> findByCodeAndTenantId(String code, UUID tenantId);

    /**
     * Find company by name and tenant ID
     */
    Optional<Company> findByNameAndTenantId(String name, UUID tenantId);

    /**
     * Check if company code exists for tenant
     */
    boolean existsByCodeAndTenantId(String code, UUID tenantId);

    /**
     * Find paginated companies for tenant
     */
    Page<Company> findByTenantId(UUID tenantId, Pageable pageable);

    /**
     * Find paginated active companies for tenant
     */
    Page<Company> findByTenantIdAndIsActiveTrue(UUID tenantId, Pageable pageable);

    /**
     * Find companies by name containing (case-insensitive)
     */
    @Query("SELECT c FROM Company c WHERE c.tenantId = :tenantId AND LOWER(c.name) LIKE LOWER(CONCAT('%', :name, '%')) ORDER BY c.name ASC")
    List<Company> findByTenantIdAndNameContainingIgnoreCase(@Param("tenantId") UUID tenantId,
            @Param("name") String name);

    /**
     * Find companies by industry
     */
    List<Company> findByTenantIdAndIndustry(UUID tenantId, String industry);

    /**
     * Get all verified and active companies
     */
    @Query("SELECT c FROM Company c WHERE c.tenantId = :tenantId AND c.isVerified = true AND c.isActive = true AND c.status = 'ACTIVE' ORDER BY c.name ASC")
    List<Company> findAllVerifiedAndActiveCompanies(@Param("tenantId") UUID tenantId);

    /**
     * Get paginated verified and active companies
     */
    @Query("SELECT c FROM Company c WHERE c.tenantId = :tenantId AND c.isVerified = true AND c.isActive = true AND c.status = 'ACTIVE' ORDER BY c.name ASC")
    Page<Company> findAllVerifiedAndActiveCompaniesPaginated(@Param("tenantId") UUID tenantId, Pageable pageable);

    /**
     * Count companies by status
     */
    long countByTenantIdAndStatus(UUID tenantId, Company.CompanyStatus status);

    /**
     * Count active companies
     */
    long countByTenantIdAndIsActiveTrue(UUID tenantId);

    /**
     * Find companies awaiting verification
     */
    List<Company> findByTenantIdAndIsVerifiedFalse(UUID tenantId);

    // Analytics count queries (NEW)
    Long countByTenantId(UUID tenantId);

    Long countByTenantIdAndIsVerified(UUID tenantId, Boolean isVerified);
}
