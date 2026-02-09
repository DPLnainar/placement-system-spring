package com.placementos.domain.repository;

import com.placementos.domain.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {

        Page<Application> findByStudentId(UUID studentId, Pageable pageable);

        Page<Application> findByStatus(String status, Pageable pageable);

        Page<Application> findByJobId(UUID jobId, Pageable pageable);

        Page<Application> findByTenant_IdOrderByAppliedAtDesc(UUID tenantId, Pageable pageable);

        Page<Application> findByJob_IdAndTenant_IdOrderByAppliedAtDesc(UUID jobId, UUID tenantId, Pageable pageable);

        Page<Application> findByJob_IdAndTenant_Id(UUID jobId, UUID tenantId,
                        org.springframework.data.domain.Pageable pageable);

        java.util.Optional<Application> findByIdAndTenant_Id(UUID id, UUID tenantId);

        boolean existsByStudentIdAndJobId(UUID studentId, UUID jobId);

        boolean existsByStudentIdAndStatusIn(UUID studentId,
                        java.util.Collection<com.placementos.domain.entity.ApplicationStatus> statuses);

        long countByJobId(UUID jobId);

        long countByJobIdAndStatus(UUID jobId, String status);

        long countByStatus(String status);

        Long countByTenant_Id(UUID tenantId);

        Long countByTenant_IdAndStatus(UUID tenantId, com.placementos.domain.entity.ApplicationStatus status);

        @Modifying
        @Query("UPDATE Application a SET a.status = :status WHERE a.id IN (SELECT j.id FROM Job j WHERE j.id = :jobId)")
        int updateStatusByJobId(UUID jobId, String status);

        // Analytics count queries
        @Query("SELECT COUNT(a) FROM Application a WHERE a.tenant.id = :tenantId")
        Long countByTenantId(@Param("tenantId") UUID tenantId);

        @Query("SELECT COUNT(a) FROM Application a WHERE a.tenant.id = :tenantId AND a.status = :status")
        Long countByTenantIdAndStatus(@Param("tenantId") UUID tenantId,
                        @Param("status") com.placementos.domain.entity.ApplicationStatus status);

        @Query("SELECT COUNT(a) FROM Application a WHERE a.student.department.id = :departmentId")
        Long countByDepartmentId(@Param("departmentId") UUID departmentId);

        @Query("SELECT COUNT(a) FROM Application a WHERE a.student.department.id = :departmentId AND a.status = :status")
        Long countByDepartmentIdAndStatus(@Param("departmentId") UUID departmentId,
                        @Param("status") com.placementos.domain.entity.ApplicationStatus status);

        @Query("SELECT COUNT(a) FROM Application a WHERE a.job.company.id = :companyId")
        Long countByCompanyId(@Param("companyId") UUID companyId);

        @Query("SELECT COUNT(a) FROM Application a WHERE a.job.company.id = :companyId AND a.status = :status")
        Long countByCompanyIdAndStatus(@Param("companyId") UUID companyId,
                        @Param("status") com.placementos.domain.entity.ApplicationStatus status);
}
