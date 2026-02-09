package com.placementos.domain.repository;

import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
        Optional<User> findByEmail(String email);

        Optional<User> findByEmailAndTenantId(@Param("email") String email, @Param("tenantId") UUID tenantId);

        boolean existsByEmail(String email);

        @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM User u WHERE u.email = ?1 AND u.tenantId = ?2")
        boolean existsByEmailAndTenantId(@Param("email") String email, @Param("tenantId") UUID tenantId);

        Page<User> findByRoleAndTenantId(@Param("role") UserRole role, @Param("tenantId") UUID tenantId,
                        Pageable pageable);

        Optional<User> findByIdAndTenantId(@Param("id") UUID id, @Param("tenantId") UUID tenantId);

        Page<User> findByTenantId(@Param("tenantId") UUID tenantId, Pageable pageable);

        Page<User> findByTenantIdAndRoleNot(@Param("tenantId") UUID tenantId, @Param("role") UserRole role,
                        Pageable pageable);

        Long countByRoleAndTenantId(@Param("role") UserRole role, @Param("tenantId") UUID tenantId);

        @Query("SELECT u FROM User u WHERE u.department.id = ?1 AND u.tenantId = ?2 AND u.isActive = true")
        Page<User> findByDepartmentIdAndTenantIdAndIsActiveTrue(@Param("departmentId") UUID departmentId,
                        @Param("tenantId") UUID tenantId, Pageable pageable);

        List<User> findByTenantIdAndRoleAndIsActiveTrue(@Param("tenantId") UUID tenantId, @Param("role") UserRole role);

        Page<User> findByRole(UserRole role, Pageable pageable);

        long countByRole(UserRole role);

        @Query("SELECT COUNT(u) FROM User u WHERE u.role = 'STUDENT' AND u.tenantId = ?1")
        Long countStudentsByTenant(UUID tenantId);

        long countByTenantId(UUID tenantId);

        // Moderator Management Methods
        /**
         * Find moderators by tenant and role
         */
        Page<User> findByTenantIdAndRole(@Param("tenantId") UUID tenantId, @Param("role") UserRole role,
                        Pageable pageable);

        /**
         * Search moderators by name or email
         */
        @Query("SELECT u FROM User u WHERE u.tenantId = :tenantId AND u.role = :role AND (LOWER(u.firstName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
        Page<User> findByTenantIdAndRoleAndNameOrEmail(@Param("tenantId") UUID tenantId, @Param("role") UserRole role,
                        @Param("searchTerm") String searchTerm, Pageable pageable);

        /**
         * Count active moderators by tenant
         */
        long countByTenantIdAndRoleAndIsActive(@Param("tenantId") UUID tenantId, @Param("role") UserRole role,
                        @Param("isActive") Boolean isActive);

        /**
         * Find moderators by tenant, role, and department
         */
        @Query("SELECT u FROM User u WHERE u.tenantId = :tenantId AND u.role = :role AND u.department.id = :departmentId")
        List<User> findByTenantIdAndRoleAndDepartmentId(@Param("tenantId") UUID tenantId, @Param("role") UserRole role,
                        @Param("departmentId") UUID departmentId);

        /**
         * Find user by username (mapped to email)
         */
        @Query("SELECT u FROM User u WHERE u.email = :username")
        Optional<User> findByUsername(@Param("username") String username);

        /**
         * Find users by tenant ID and role (for password reset)
         */
        List<User> findByTenantIdAndRole(@Param("tenantId") UUID tenantId, @Param("role") UserRole role);

        /**
         * Find first user by tenant ID and role (for finding admin)
         */
        Optional<User> findFirstByTenantIdAndRole(UUID tenantId, UserRole role);
}
