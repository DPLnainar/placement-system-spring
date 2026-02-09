package com.placementos.domain.repository;

import com.placementos.domain.entity.FileStorage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FileStorageRepository extends JpaRepository<FileStorage, UUID> {
    
    /**
     * Find all files for a student
     */
    List<FileStorage> findByStudentIdAndTenantId(UUID studentId, UUID tenantId);
    
    /**
     * Find resume file for a student
     */
    Optional<FileStorage> findByStudentIdAndTenantIdAndFileCategory(
        UUID studentId, 
        UUID tenantId, 
        FileStorage.FileCategory category
    );
    
    /**
     * Find all unverified files for a tenant
     */
    Page<FileStorage> findByTenantIdAndIsVerifiedFalse(UUID tenantId, Pageable pageable);
    
    /**
     * Find all verified files for a tenant
     */
    Page<FileStorage> findByTenantIdAndIsVerifiedTrue(UUID tenantId, Pageable pageable);
    
    /**
     * Find files by file category
     */
    List<FileStorage> findByStudentIdAndFileCategory(UUID studentId, FileStorage.FileCategory category);
    
    /**
     * Count files for a student
     */
    long countByStudentIdAndTenantId(UUID studentId, UUID tenantId);
}
