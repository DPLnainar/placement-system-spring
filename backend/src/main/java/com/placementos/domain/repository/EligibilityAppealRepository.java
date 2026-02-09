package com.placementos.domain.repository;

import com.placementos.domain.entity.EligibilityAppeal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface EligibilityAppealRepository extends JpaRepository<EligibilityAppeal, UUID> {

        @Query("SELECT ea FROM EligibilityAppeal ea WHERE ea.tenantId = :tenantId AND ea.studentId = :studentId")
        List<EligibilityAppeal> findByStudentAndTenant(@Param("tenantId") UUID tenantId,
                        @Param("studentId") UUID studentId);

        @Query("SELECT ea FROM EligibilityAppeal ea WHERE ea.tenantId = :tenantId AND ea.status = 'PENDING' ORDER BY ea.createdAt ASC")
        List<EligibilityAppeal> findPendingAppeals(@Param("tenantId") UUID tenantId);

        @Query("SELECT ea FROM EligibilityAppeal ea WHERE ea.tenantId = :tenantId AND ea.createdAt BETWEEN :startDate AND :endDate")
        Page<EligibilityAppeal> findByTenantAndDateRange(@Param("tenantId") UUID tenantId,
                        @Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate,
                        Pageable pageable);

        @Query("SELECT ea FROM EligibilityAppeal ea WHERE ea.tenantId = :tenantId AND ea.jobId = :jobId")
        List<EligibilityAppeal> findByJobIdAndTenant(@Param("tenantId") UUID tenantId,
                        @Param("jobId") UUID jobId);

        @Query("SELECT ea FROM EligibilityAppeal ea WHERE ea.tenantId = :tenantId AND ea.status = :status")
        Page<EligibilityAppeal> findByTenantAndStatus(@Param("tenantId") UUID tenantId,
                        @Param("status") com.placementos.domain.entity.enums.AppealStatus status,
                        Pageable pageable);

        Page<EligibilityAppeal> findByTenantId(UUID tenantId, Pageable pageable);

        List<EligibilityAppeal> findByTenantId(UUID tenantId);

        long countByTenantId(UUID tenantId);

        long countByTenantIdAndStatus(UUID tenantId, com.placementos.domain.entity.enums.AppealStatus status);
}
