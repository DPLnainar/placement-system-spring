package com.placementos.domain.repository;

import com.placementos.domain.entity.StudentProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.List;
import java.util.UUID;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, UUID> {

        // Basic queries
        Optional<StudentProfile> findByUserId(UUID userId);

        Optional<StudentProfile> findByUser_Id(UUID userId);

        boolean existsByUserId(UUID userId);

        Optional<StudentProfile> findByRollNumber(String rollNumber);

        // Tenant-aware basic queries
        Optional<StudentProfile> findByRollNumberAndTenantId(String rollNumber, UUID tenantId);

        Optional<StudentProfile> findByIdAndTenantId(UUID id, UUID tenantId);

        Optional<StudentProfile> findByUserIdAndTenantId(UUID userId, UUID tenantId);

        List<StudentProfile> findByTenantId(UUID tenantId);

        // Department queries
        Page<StudentProfile> findByDepartment_IdOrderByCgpaDesc(UUID departmentId, Pageable pageable);

        Page<StudentProfile> findByDepartment_IdAndIsPlacedTrue(UUID departmentId, Pageable pageable);

        // Department + Tenant queries with @Query
        @org.springframework.data.jpa.repository.EntityGraph(attributePaths = { "skills", "user", "department" })
        @Query("SELECT sp FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.tenantId = :tenantId ORDER BY sp.cgpa DESC")
        Page<StudentProfile> findByDepartmentIdAndTenantIdOrderByCgpaDesc(@Param("departmentId") UUID departmentId,
                        @Param("tenantId") UUID tenantId, Pageable pageable);

        @Query("SELECT sp FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.tenantId = :tenantId AND sp.isPlaced = true")
        Page<StudentProfile> findByDepartmentIdAndTenantIdAndIsPlacedTrue(@Param("departmentId") UUID departmentId,
                        @Param("tenantId") UUID tenantId, Pageable pageable);

        @Query("SELECT sp FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.tenantId = :tenantId AND sp.cgpa BETWEEN :minCGPA AND :maxCGPA")
        Page<StudentProfile> findByDepartmentIdAndTenantIdAndCgpaBetween(@Param("departmentId") UUID departmentId,
                        @Param("tenantId") UUID tenantId, @Param("minCGPA") BigDecimal minCGPA,
                        @Param("maxCGPA") BigDecimal maxCGPA, Pageable pageable);

        // Count queries
        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.department.id = :departmentId")
        Long countByDepartmentId(@Param("departmentId") UUID departmentId);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.isPlaced = true")
        Long countByDepartmentIdAndIsPlacedTrue(@Param("departmentId") UUID departmentId);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.tenantId = :tenantId")
        Long countByDepartmentIdAndTenantId(@Param("departmentId") UUID departmentId, @Param("tenantId") UUID tenantId);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.tenantId = :tenantId AND sp.isPlaced = true")
        Long countByDepartmentIdAndTenantIdAndIsPlacedTrue(@Param("departmentId") UUID departmentId,
                        @Param("tenantId") UUID tenantId);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.tenantId = :tenantId AND sp.activeBacklogs > :backlogs")
        Long countByDepartmentIdAndTenantIdAndActiveBacklogsGreaterThan(@Param("departmentId") UUID departmentId,
                        @Param("tenantId") UUID tenantId, @Param("backlogs") Integer backlogs);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.department.id = :departmentId AND sp.verificationStatus = :status")
        Long countByDepartmentIdAndVerificationStatus(@Param("departmentId") UUID departmentId,
                        @Param("status") com.placementos.domain.entity.enums.VerificationStatus status);

        // Search query
        @Query("SELECT sp FROM StudentProfile sp WHERE sp.tenantId = :tenantId AND (sp.rollNumber LIKE %:query% OR sp.user.firstName LIKE %:query% OR sp.user.email LIKE %:query%)")
        Page<StudentProfile> searchStudents(@Param("tenantId") UUID tenantId, @Param("query") String query,
                        Pageable pageable);

        @org.springframework.data.jpa.repository.EntityGraph(attributePaths = { "skills", "user", "department" })
        @Query("SELECT sp FROM StudentProfile sp WHERE sp.tenantId = :tenantId AND sp.department.id = :departmentId AND (sp.rollNumber LIKE %:query% OR sp.user.firstName LIKE %:query% OR sp.user.email LIKE %:query%)")
        Page<StudentProfile> searchStudentsByDepartment(@Param("tenantId") UUID tenantId,
                        @Param("departmentId") UUID departmentId, @Param("query") String query,
                        Pageable pageable);

        // Analytics count queries
        Long countByTenantId(UUID tenantId);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.tenantId = :tenantId AND sp.isPlaced = true")
        Long countByTenantIdAndIsPlaced(@Param("tenantId") UUID tenantId);

        @Query("SELECT COUNT(sp) FROM StudentProfile sp WHERE sp.tenantId = :tenantId AND sp.verificationStatus = 'PENDING'")
        Long countByTenantIdAndVerificationStatus(@Param("tenantId") UUID tenantId);

        @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
        @org.springframework.data.jpa.repository.QueryHints({
                        @jakarta.persistence.QueryHint(name = "jakarta.persistence.lock.timeout", value = "-2")
        })
        @Query("SELECT sp FROM StudentProfile sp WHERE sp.verificationStatus = 'PENDING' AND sp.tenantId = :tenantId")
        List<StudentProfile> findPendingVerificationsForUpdate(@Param("tenantId") UUID tenantId,
                        org.springframework.data.domain.Pageable pageable);
}