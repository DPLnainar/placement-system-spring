package com.placementos.domain.repository;

import com.placementos.domain.entity.TenantAdminAssociation;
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
public interface TenantAdminAssociationRepository extends JpaRepository<TenantAdminAssociation, UUID> {
    
    /**
     * Find all active admins for a given college/tenant
     */
    @Query("SELECT taa FROM TenantAdminAssociation taa WHERE taa.tenantId = :tenantId AND taa.isActive = true")
    List<TenantAdminAssociation> findActiveAdminsByTenant(@Param("tenantId") UUID tenantId);
    
    /**
     * Find all colleges/tenants where an admin has access
     */
    @Query("SELECT taa FROM TenantAdminAssociation taa WHERE taa.adminId = :adminId AND taa.isActive = true")
    List<TenantAdminAssociation> findActiveTenantsForAdmin(@Param("adminId") UUID adminId);
    
    /**
     * Find the primary college for an admin (used for default tenant context)
     */
    @Query("SELECT taa FROM TenantAdminAssociation taa WHERE taa.adminId = :adminId AND taa.isPrimary = true")
    Optional<TenantAdminAssociation> findPrimaryTenantForAdmin(@Param("adminId") UUID adminId);
    
    /**
     * Check if an admin is assigned to a specific college
     */
    @Query("SELECT COUNT(taa) > 0 FROM TenantAdminAssociation taa WHERE taa.adminId = :adminId AND taa.tenantId = :tenantId")
    boolean isAdminAssignedToTenant(@Param("adminId") UUID adminId, @Param("tenantId") UUID tenantId);
    
    /**
     * Find specific admin-tenant association
     */
    Optional<TenantAdminAssociation> findByAdminIdAndTenantId(UUID adminId, UUID tenantId);
    
    /**
     * Get paginated list of admins for a tenant
     */
    Page<TenantAdminAssociation> findByTenantIdAndIsActiveTrue(UUID tenantId, Pageable pageable);
    
    /**
     * Count active admins for a tenant
     */
    long countByTenantIdAndIsActiveTrue(UUID tenantId);
    
    /**
     * Find all associations for a tenant (including inactive)
     */
    List<TenantAdminAssociation> findByTenantId(UUID tenantId);
    
    /**
     * Find all associations for an admin (including inactive)
     */
    List<TenantAdminAssociation> findByAdminId(UUID adminId);
}
