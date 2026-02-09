package com.placementos.security.service;

import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.Permission;
import com.placementos.domain.entity.enums.RolePermissionMapping;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.UserRepository;
import com.placementos.core.multitenant.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Service for managing security context and user permissions
 * Provides easy access to current user information and permission checking
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SecurityContextService {

    private final UserRepository userRepository;

    /**
     * Get the currently authenticated user
     * 
     * @return Current user or null if not authenticated
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        String userEmail = authentication.getName();
        UUID tenantId = TenantContext.getTenantIdOptional();

        if (userEmail == null || tenantId == null) {
            return null;
        }

        Optional<User> userOpt = userRepository.findByEmailAndTenantId(userEmail, tenantId);
        return userOpt.orElse(null);
    }

    /**
     * Get the current user's ID
     * 
     * @return Current user ID or null if not authenticated
     */
    public UUID getCurrentUserId() {
        User user = getCurrentUser();
        return user != null ? user.getId() : null;
    }

    /**
     * Get the current user's role
     * 
     * @return Current user role or null if not authenticated
     */
    public UserRole getCurrentUserRole() {
        User user = getCurrentUser();
        return user != null ? user.getRole() : null;
    }

    /**
     * Get the current user's tenant ID
     * 
     * @return Current user's tenant ID or null if not authenticated
     */
    public UUID getCurrentUserTenantId() {
        User user = getCurrentUser();
        return user != null ? user.getTenantId() : null;
    }

    /**
     * Get the current user's department ID
     * 
     * @return Current user's department ID or null if not authenticated or no
     *         department
     */
    public UUID getCurrentUserDepartmentId() {
        User user = getCurrentUser();
        return user != null && user.getDepartment() != null ? user.getDepartment().getId() : null;
    }

    /**
     * Check if current user has a specific permission
     * 
     * @param permission The permission to check
     * @return true if user has the permission
     */
    public boolean hasPermission(Permission permission) {
        UserRole role = getCurrentUserRole();
        return role != null && RolePermissionMapping.hasPermission(role, permission);
    }

    /**
     * Check if current user has any of the specified permissions
     * 
     * @param permissions The permissions to check
     * @return true if user has at least one of the permissions
     */
    public boolean hasAnyPermission(Permission... permissions) {
        UserRole role = getCurrentUserRole();
        return role != null && RolePermissionMapping.hasAnyPermission(role, permissions);
    }

    /**
     * Check if current user has all of the specified permissions
     * 
     * @param permissions The permissions to check
     * @return true if user has all of the permissions
     */
    public boolean hasAllPermissions(Permission... permissions) {
        UserRole role = getCurrentUserRole();
        return role != null && RolePermissionMapping.hasAllPermissions(role, permissions);
    }

    /**
     * Check if current user has a specific role
     * 
     * @param role The role to check
     * @return true if user has the role
     */
    public boolean hasRole(UserRole role) {
        UserRole currentRole = getCurrentUserRole();
        return currentRole == role;
    }

    /**
     * Check if current user has any of the specified roles
     * 
     * @param roles The roles to check
     * @return true if user has one of the roles
     */
    public boolean hasAnyRole(UserRole... roles) {
        UserRole currentRole = getCurrentUserRole();
        if (currentRole == null) {
            return false;
        }

        for (UserRole role : roles) {
            if (currentRole == role) {
                return true;
            }
        }
        return false;
    }

    /**
     * Check if current user can access data belonging to a specific user
     * 
     * @param targetUserId The target user ID
     * @return true if access is allowed
     */
    public boolean canAccessUser(UUID targetUserId) {
        User currentUser = getCurrentUser();
        if (currentUser == null) {
            return false;
        }

        // Self access
        if (currentUser.getId().equals(targetUserId)) {
            return true;
        }

        // Admin or Super Admin can access all users in tenant
        if (hasAnyRole(UserRole.ADMIN, UserRole.SUPER_ADMIN)) {
            return true;
        }

        // Moderators can access users in their department
        if (hasRole(UserRole.MODERATOR) && currentUser.getDepartment() != null) {
            // Would need to check if target user is in same department
            // This requires additional repository query
            return canAccessUserInDepartment(targetUserId, currentUser.getDepartment().getId());
        }

        return false;
    }

    /**
     * Check if current user can access data within a specific department
     * 
     * @param departmentId The department ID
     * @return true if access is allowed
     */
    public boolean canAccessDepartment(UUID departmentId) {
        User currentUser = getCurrentUser();
        if (currentUser == null) {
            return false;
        }

        // Admin or Super Admin can access all departments in tenant
        if (hasAnyRole(UserRole.ADMIN, UserRole.SUPER_ADMIN)) {
            return true;
        }

        // Users can access their own department
        if (currentUser.getDepartment() != null &&
                currentUser.getDepartment().getId().equals(departmentId)) {
            return true;
        }

        return false;
    }

    /**
     * Check if current user can access data within a specific tenant
     * 
     * @param tenantId The tenant ID
     * @return true if access is allowed
     */
    public boolean canAccessTenant(UUID tenantId) {
        User currentUser = getCurrentUser();
        if (currentUser == null) {
            return false;
        }

        // Super Admin can access all tenants
        if (hasRole(UserRole.SUPER_ADMIN)) {
            return true;
        }

        // Users can only access their own tenant
        return currentUser.getTenantId().equals(tenantId);
    }

    /**
     * Get all permissions for the current user
     * 
     * @return Set of permissions for current user
     */
    public Set<Permission> getCurrentUserPermissions() {
        UserRole role = getCurrentUserRole();
        return role != null ? RolePermissionMapping.getPermissions(role) : Set.of();
    }

    /**
     * Check if the current user is authenticated
     * 
     * @return true if user is authenticated
     */
    public boolean isAuthenticated() {
        return getCurrentUser() != null;
    }

    /**
     * Check if a user in a specific department can be accessed
     * Helper method for department-level access control
     */
    private boolean canAccessUserInDepartment(UUID targetUserId, UUID departmentId) {
        // This would require a repository query to check if the target user
        // belongs to the specified department
        // For now, returning false - implement based on actual requirements
        return false;
    }

    /**
     * Check if current user is super admin
     */
    public boolean isSuperAdmin() {
        return hasRole(UserRole.SUPER_ADMIN);
    }

    /**
     * Check if current user is admin or super admin
     */
    public boolean isAdmin() {
        return hasAnyRole(UserRole.SUPER_ADMIN, UserRole.ADMIN);
    }

    /**
     * Check if current user is moderator, admin, or super admin
     */
    public boolean isModerator() {
        return hasAnyRole(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MODERATOR);
    }
}