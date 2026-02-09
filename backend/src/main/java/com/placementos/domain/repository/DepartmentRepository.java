package com.placementos.domain.repository;

import com.placementos.domain.entity.Department;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;
import java.util.UUID;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    Optional<Department> findByIdAndTenantId(@Param("id") UUID id, @Param("tenantId") UUID tenantId);

    Optional<Department> findByCodeAndTenantId(@Param("code") String code, @Param("tenantId") UUID tenantId);

    List<Department> findByTenantId(@Param("tenantId") UUID tenantId);

    List<Department> findByTenantIdOrderByNameAsc(@Param("tenantId") UUID tenantId);

    Page<Department> findByTenantId(@Param("tenantId") UUID tenantId, Pageable pageable);

    boolean existsByCodeAndTenantId(@Param("code") String code, @Param("tenantId") UUID tenantId);

    Optional<Department> findByNameAndTenantId(@Param("name") String name, @Param("tenantId") UUID tenantId);

    // Analytics count queries (NEW)
    Long countByTenantId(UUID tenantId);
}
