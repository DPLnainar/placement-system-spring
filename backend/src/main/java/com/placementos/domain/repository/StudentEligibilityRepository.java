package com.placementos.domain.repository;

import com.placementos.domain.entity.StudentEligibility;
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
public interface StudentEligibilityRepository extends JpaRepository<StudentEligibility, UUID> {

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.studentId = :studentId AND se.jobId = :jobId")
        StudentEligibility findByTenantStudentAndJob(@Param("tenantId") UUID tenantId,
                        @Param("studentId") UUID studentId,
                        @Param("jobId") UUID jobId);

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.studentId = :studentId AND se.status = 'ELIGIBLE'")
        List<StudentEligibility> findEligibleJobsForStudent(@Param("tenantId") UUID tenantId,
                        @Param("studentId") UUID studentId);

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.studentId = :studentId AND se.status = 'INELIGIBLE'")
        List<StudentEligibility> findIneligibleJobsForStudent(@Param("tenantId") UUID tenantId,
                        @Param("studentId") UUID studentId);

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.jobId = :jobId AND se.status = 'ELIGIBLE'")
        List<StudentEligibility> findEligibleStudentsForJob(@Param("tenantId") UUID tenantId,
                        @Param("jobId") UUID jobId);

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId ORDER BY se.eligibilityScore DESC")
        Page<StudentEligibility> findByTenant(@Param("tenantId") UUID tenantId, Pageable pageable);

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.createdAt BETWEEN :startDate AND :endDate")
        Page<StudentEligibility> findByTenantAndDateRange(@Param("tenantId") UUID tenantId,
                        @Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate,
                        Pageable pageable);

        @Query("SELECT se FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.cacheExpiresAt IS NULL")
        List<StudentEligibility> findExpiredCache(@Param("tenantId") UUID tenantId);

        @Query("SELECT COUNT(se) FROM StudentEligibility se WHERE se.tenantId = :tenantId AND se.status = :status")
        long countByTenantAndStatus(@Param("tenantId") UUID tenantId,
                        @Param("status") StudentEligibility.EligibilityStatus status);

        long countByTenantIdAndStatus(UUID tenantId, StudentEligibility.EligibilityStatus status);

        @Query("SELECT COUNT(se) FROM StudentEligibility se WHERE se.jobId = :jobId AND se.status = :status")
        long countByJobIdAndStatus(@Param("jobId") UUID jobId,
                        @Param("status") StudentEligibility.EligibilityStatus status);

        long countByTenantId(UUID tenantId);

        List<StudentEligibility> findByTenantId(UUID tenantId);

        Page<StudentEligibility> findByTenantId(UUID tenantId, Pageable pageable);

        List<StudentEligibility> findByStudentId(UUID studentId);

        List<StudentEligibility> findByJobId(UUID jobId);
}
