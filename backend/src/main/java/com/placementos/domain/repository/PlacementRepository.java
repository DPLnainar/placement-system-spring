package com.placementos.domain.repository;

import com.placementos.domain.entity.Placement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository interface for Placement entity
 * Provides CRUD operations and analytics queries for placements
 */
@Repository
public interface PlacementRepository extends JpaRepository<Placement, UUID> {

    // Count queries for analytics
    Long countByTenantId(UUID tenantId);

    Long countByTenantIdAndIsPlaced(UUID tenantId, Boolean isPlaced);

    Long countByCompanyId(UUID companyId);

    Long countByCompanyIdAndTenantId(UUID companyId, UUID tenantId);

    // Salary related queries - Raw values
    @Query("SELECT MAX(p.salary) FROM Placement p WHERE p.tenantId = :tenantId AND p.salary IS NOT NULL")
    Double findHighestSalaryByTenantId(@Param("tenantId") UUID tenantId);

    @Query("SELECT MIN(p.salary) FROM Placement p WHERE p.tenantId = :tenantId AND p.salary IS NOT NULL")
    Double findLowestSalaryByTenantId(@Param("tenantId") UUID tenantId);

    @Query("SELECT AVG(p.salary) FROM Placement p WHERE p.tenantId = :tenantId AND p.salary IS NOT NULL")
    Double findAverageSalaryByTenantId(@Param("tenantId") UUID tenantId);

    // Find placements by student
    List<Placement> findByStudentIdAndTenantId(UUID studentId, UUID tenantId);

    Optional<Placement> findByStudentIdAndTenantIdAndIsPlacedTrue(UUID studentId, UUID tenantId);

    List<Placement> findByTenantIdAndIsPlaced(UUID tenantId, Boolean isPlaced);

    // Find placements by company
    List<Placement> findByCompanyIdAndTenantId(UUID companyId, UUID tenantId);

    // Find placements by placement type
    @Query("SELECT COUNT(p) FROM Placement p WHERE p.tenantId = :tenantId AND p.placementType = :type")
    Long countByTenantIdAndPlacementType(@Param("tenantId") UUID tenantId, @Param("type") String type);

    // Department salary queries
    @Query("SELECT AVG(p.salary) FROM Placement p INNER JOIN p.student s WHERE s.department.id = :departmentId AND p.salary IS NOT NULL")
    Double findAverageSalaryByDepartmentId(@Param("departmentId") UUID departmentId);

    // Find by student
    List<Placement> findByStudent_Id(UUID studentId);

    Optional<Placement> findByStudent_IdAndIsPlaced(UUID studentId, Boolean isPlaced);

    // Find by company
    List<Placement> findByCompany_Id(UUID companyId);
}
