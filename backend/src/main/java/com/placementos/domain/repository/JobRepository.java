package com.placementos.domain.repository;

import com.placementos.domain.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface JobRepository extends JpaRepository<Job, UUID> {

        // Find by Tenant
        Page<Job> findByTenantId(UUID tenantId, Pageable pageable);

        Page<Job> findByTenant_IdOrderByCreatedAtDesc(UUID tenantId, Pageable pageable);

        Optional<Job> findByIdAndTenant_Id(UUID id, UUID tenantId);

        // Find by Company
        List<Job> findByCompanyIdAndTenantId(UUID companyId, UUID tenantId);

        Page<Job> findByCompanyIdAndTenantId(UUID companyId, UUID tenantId, Pageable pageable);

        Long countByCompanyIdAndStatus(UUID companyId, Job.JobStatus status);

        Long countByCompanyIdAndIsActive(UUID companyId, Boolean isActive);

        long countByCompanyIdAndTenantIdAndIsActiveTrue(UUID companyId, UUID tenantId);

        // Find by Status
        List<Job> findByStatusAndTenantIdAndIsActive(Job.JobStatus status, UUID tenantId, Boolean isActive);

        Page<Job> findByStatusAndTenantIdAndIsActive(Job.JobStatus status, UUID tenantId, Boolean isActive,
                        Pageable pageable);

        @Query(value = "SELECT * FROM jobs j WHERE j.tenant_id = :tenantId AND j.is_active = true AND (:deptId = ANY(j.allowed_dept_ids) OR j.allowed_dept_ids IS NULL OR array_length(j.allowed_dept_ids, 1) = 0)", nativeQuery = true)
        Page<Job> findVisibleToDepartment(@Param("tenantId") UUID tenantId, @Param("deptId") UUID deptId,
                        Pageable pageable);

        @Query(value = "SELECT * FROM jobs j WHERE j.tenant_id = :tenantId AND j.status = 'ACTIVE' AND j.is_active = true AND (:deptId = ANY(j.allowed_dept_ids) OR j.allowed_dept_ids IS NULL OR array_length(j.allowed_dept_ids, 1) = 0)", nativeQuery = true)
        Page<Job> findActiveVisibleToDepartment(@Param("tenantId") UUID tenantId, @Param("deptId") UUID deptId,
                        Pageable pageable);

        // Find by Active
        Page<Job> findByTenantIdAndIsActive(UUID tenantId, Boolean isActive, Pageable pageable);

        @Query("SELECT j FROM Job j WHERE j.tenant.id = :tenantId AND j.isActive = :isActive")
        List<Job> findByTenantIdAndIsActive(@Param("tenantId") UUID tenantId, @Param("isActive") Boolean isActive);

        // Search and Filter
        @Query("SELECT j FROM Job j WHERE j.tenant.id = :tenantId AND LOWER(j.role) LIKE LOWER(CONCAT('%', :role, '%'))")
        Page<Job> findByTenantIdAndRoleContainingIgnoreCase(@Param("tenantId") UUID tenantId,
                        @Param("role") String role,
                        Pageable pageable);

        @Query("SELECT j FROM Job j WHERE j.tenant.id = :tenantId AND LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))")
        Page<Job> findByTenantIdAndLocationContainingIgnoreCase(@Param("tenantId") UUID tenantId,
                        @Param("location") String location, Pageable pageable);

        @Query("SELECT j FROM Job j WHERE j.tenant.id = :tenantId AND LOWER(j.jobCategory) LIKE LOWER(CONCAT('%', :category, '%'))")
        Page<Job> findByTenantIdAndJobCategoryContainingIgnoreCase(@Param("tenantId") UUID tenantId,
                        @Param("category") String category, Pageable pageable);

        // Count operations
        long countByIsActiveTrue();

        long countByIsActiveFalse();

        @Query("SELECT COUNT(j) FROM Job j WHERE j.tenant.id = :tenantId")
        Long countByTenant_Id(@Param("tenantId") UUID tenantId);

        @Query("SELECT COUNT(j) FROM Job j WHERE j.tenant.id = :tenantId AND j.isActive = :isActive")
        Long countByTenant_IdAndIsActive(@Param("tenantId") UUID tenantId, @Param("isActive") Boolean isActive);

        // Find by deadline
        List<Job> findByApplicationDeadlineBeforeAndStatus(LocalDateTime deadline, Job.JobStatus status);

        // Count distinct companies
        @Query("SELECT COUNT(DISTINCT j.company.id) FROM Job j WHERE j.tenant.id = ?1")
        Long countDistinctCompaniesByTenant(UUID tenantId);

        // Analytics count queries
        @Query("SELECT COUNT(j) FROM Job j WHERE j.tenant.id = :tenantId AND j.status = :status")
        Long countByTenantIdAndStatus(@Param("tenantId") UUID tenantId, @Param("status") Job.JobStatus status);

        @Query("SELECT COUNT(j) FROM Job j WHERE j.company.id = :companyId AND j.tenant.id = :tenantId")
        Long countByCompanyIdAndTenantId(@Param("companyId") UUID companyId, @Param("tenantId") UUID tenantId);

        @Query("SELECT AVG(j.ctc) FROM Job j WHERE j.tenant.id = :tenantId")
        java.math.BigDecimal getAverageCTCByTenant(@Param("tenantId") java.util.UUID tenantId);

        @Query("SELECT MAX(j.ctc) FROM Job j WHERE j.tenant.id = :tenantId")
        java.math.BigDecimal getHighestCTCByTenant(@Param("tenantId") java.util.UUID tenantId);

        @Query("SELECT COUNT(DISTINCT j.company.id) FROM Job j WHERE j.tenant.id = :tenantId")
        Long countCompaniesParticipated(@Param("tenantId") UUID tenantId);
}
