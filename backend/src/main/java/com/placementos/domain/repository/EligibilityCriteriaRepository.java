package com.placementos.domain.repository;

import com.placementos.domain.entity.EligibilityCriteria;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EligibilityCriteriaRepository extends JpaRepository<EligibilityCriteria, UUID> {
    
    @Query("SELECT ec FROM EligibilityCriteria ec WHERE ec.tenantId = :tenantId AND ec.isActive = true ORDER BY ec.createdAt DESC")
    List<EligibilityCriteria> findActiveByTenant(@Param("tenantId") UUID tenantId);
    
    @Query("SELECT ec FROM EligibilityCriteria ec WHERE ec.tenantId = :tenantId")
    Page<EligibilityCriteria> findByTenant(@Param("tenantId") UUID tenantId, Pageable pageable);
    
    @Query("SELECT ec FROM EligibilityCriteria ec WHERE ec.tenantId = :tenantId AND ec.isActive = true ORDER BY ec.createdAt DESC LIMIT 1")
    EligibilityCriteria findLatestActiveCriteria(@Param("tenantId") UUID tenantId);
    
    long countByTenantId(UUID tenantId);
    
    Page<EligibilityCriteria> findByTenantIdAndIsActiveTrue(UUID tenantId, Pageable pageable);
}
