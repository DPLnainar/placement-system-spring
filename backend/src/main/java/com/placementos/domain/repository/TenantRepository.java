package com.placementos.domain.repository;

import com.placementos.domain.entity.Tenant;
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
public interface TenantRepository extends JpaRepository<Tenant, UUID> {

    /**
     * Find tenant by domain URL
     */
    Optional<Tenant> findByDomainUrl(String domainUrl);

    /**
     * Check if tenant exists by domain URL
     */
    boolean existsByDomainUrl(String domainUrl);

    /**
     * Find tenant by custom domain
     */
    Optional<Tenant> findByCustomDomain(String customDomain);

    /**
     * Find all active colleges/tenants
     */
    @Query("SELECT t FROM Tenant t WHERE t.tenantStatus = com.placementos.domain.entity.Tenant$TenantStatus.ACTIVE AND t.isActive = true")
    List<Tenant> findAllActiveTenants();

    /**
     * Get paginated list of all tenants for SuperAdmin
     */
    @org.springframework.lang.NonNull
    Page<Tenant> findAll(@org.springframework.lang.NonNull Pageable pageable);

    /**
     * Find tenants by status
     */
    @Query("SELECT t FROM Tenant t WHERE t.tenantStatus = :status ORDER BY t.createdAt DESC")
    Page<Tenant> findByTenantStatus(@Param("status") Tenant.TenantStatus status, Pageable pageable);

    /**
     * Find tenants by subscription type
     */
    @Query("SELECT t FROM Tenant t WHERE t.subscriptionType = :subscriptionType ORDER BY t.createdAt DESC")
    Page<Tenant> findBySubscriptionType(@Param("subscriptionType") Tenant.SubscriptionType subscriptionType,
            Pageable pageable);

    /**
     * Count active colleges
     */
    @Query("SELECT COUNT(t) FROM Tenant t WHERE t.tenantStatus = com.placementos.domain.entity.Tenant$TenantStatus.ACTIVE AND t.isActive = true")
    long countActiveTenants();

    /**
     * Count tenants by status
     */
    long countByTenantStatus(Tenant.TenantStatus status);

    /**
     * Count tenants by subscription type
     */
    long countBySubscriptionType(Tenant.SubscriptionType subscriptionType);

    /**
     * Search tenants by name or domain
     */
    @Query("SELECT t FROM Tenant t WHERE LOWER(t.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR LOWER(t.domainUrl) LIKE LOWER(CONCAT('%', :searchTerm, '%')) ORDER BY t.createdAt DESC")
    Page<Tenant> searchTenants(@Param("searchTerm") String searchTerm, Pageable pageable);

    /**
     * Find tenants in a specific city
     */
    @Query("SELECT t FROM Tenant t WHERE LOWER(t.city) = LOWER(:city) ORDER BY t.createdAt DESC")
    List<Tenant> findByCity(@Param("city") String city);

    /**
     * Find tenants in a specific state
     */
    @Query("SELECT t FROM Tenant t WHERE LOWER(t.state) = LOWER(:state) ORDER BY t.createdAt DESC")
    Page<Tenant> findByState(@Param("state") String state, Pageable pageable);

    /**
     * Find tenants by country
     */
    @Query("SELECT t FROM Tenant t WHERE LOWER(t.country) = LOWER(:country) ORDER BY t.createdAt DESC")
    Page<Tenant> findByCountry(@Param("country") String country, Pageable pageable);
}
