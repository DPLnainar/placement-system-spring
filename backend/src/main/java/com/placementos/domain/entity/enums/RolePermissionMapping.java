package com.placementos.domain.entity.enums;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

import static com.placementos.domain.entity.enums.Permission.*;
import static com.placementos.domain.entity.enums.UserRole.*;

/**
 * Static utility class for role-permission mapping.
 * Provides easy access to permission checking without service injection.
 * 
 * @author PlacementOS Team
 */
public class RolePermissionMapping {
    
    private static final Map<UserRole, Set<Permission>> ROLE_PERMISSIONS = Map.of(
        
        // =================================================
        // SUPER_ADMIN: Full system access
        // =================================================
        SUPER_ADMIN, EnumSet.allOf(Permission.class), // Super admin gets all permissions
        
        // =================================================
        // ADMIN: Tenant-level administration
        // =================================================
        ADMIN, EnumSet.of(
            // User Management (within tenant)
            USER_CREATE, USER_READ, USER_UPDATE, USER_LIST,
            USER_STATUS_CHANGE, USER_PASSWORD_RESET, USER_PROFILE_UPDATE,
            
            // Department Management (within tenant)
            DEPARTMENT_CREATE, DEPARTMENT_READ, DEPARTMENT_UPDATE, DEPARTMENT_DELETE,
            DEPARTMENT_LIST, DEPARTMENT_STUDENTS_MANAGE,
            
            // Company Management (within tenant)
            COMPANY_CREATE, COMPANY_READ, COMPANY_UPDATE, COMPANY_DELETE,
            COMPANY_LIST, COMPANY_PROFILE_MANAGE, COMPANY_STATUS_CHANGE,
            
            // Job Management (within tenant)
            JOB_CREATE, JOB_READ, JOB_UPDATE, JOB_DELETE, JOB_LIST,
            JOB_PUBLISH, JOB_UNPUBLISH, JOB_APPROVE, JOB_REJECT,
            
            // Application Management (within tenant)
            APPLICATION_READ, APPLICATION_UPDATE, APPLICATION_LIST,
            APPLICATION_STATUS_CHANGE, APPLICATION_REVIEW,
            APPLICATION_APPROVE, APPLICATION_REJECT,
            
            // Placement Management (within tenant)
            PLACEMENT_CREATE, PLACEMENT_READ, PLACEMENT_UPDATE, PLACEMENT_DELETE,
            PLACEMENT_LIST, PLACEMENT_APPROVE, PLACEMENT_STATISTICS,
            
            // Reports and Analytics
            REPORT_PLACEMENT_STATISTICS, REPORT_DEPARTMENT_ANALYTICS, 
            REPORT_COMPANY_ANALYTICS, REPORT_STUDENT_PERFORMANCE,
            REPORT_EXPORT, REPORT_DASHBOARD,
            
            // Eligibility Management
            ELIGIBILITY_CREATE, ELIGIBILITY_READ, ELIGIBILITY_UPDATE,
            ELIGIBILITY_DELETE, ELIGIBILITY_LIST, ELIGIBILITY_CHECK,
            
            // Notifications
            NOTIFICATION_CREATE, NOTIFICATION_READ, NOTIFICATION_UPDATE,
            NOTIFICATION_DELETE, NOTIFICATION_SEND, NOTIFICATION_BROADCAST
        ),
        
        // =================================================
        // MODERATOR: Department-level management
        // =================================================
        MODERATOR, EnumSet.of(
            // Limited User Management (department only)
            USER_READ, USER_LIST, USER_PROFILE_UPDATE,
            
            // Department Management (own department)
            DEPARTMENT_READ, DEPARTMENT_STUDENTS_MANAGE,
            
            // Company Management (read-only)
            COMPANY_READ, COMPANY_LIST,
            
            // Job Management (department-related)
            JOB_READ, JOB_LIST, JOB_APPROVE, JOB_REJECT,
            
            // Application Management (department students)
            APPLICATION_READ, APPLICATION_LIST, APPLICATION_REVIEW,
            APPLICATION_STATUS_CHANGE,
            
            // Placement Management (department students)
            PLACEMENT_READ, PLACEMENT_LIST, PLACEMENT_STATISTICS,
            
            // Reports (department-specific)
            REPORT_DEPARTMENT_ANALYTICS, REPORT_STUDENT_PERFORMANCE,
            REPORT_DASHBOARD,
            
            // Eligibility Management (department-specific)
            ELIGIBILITY_READ, ELIGIBILITY_LIST, ELIGIBILITY_CHECK,
            
            // Notifications (department-specific)
            NOTIFICATION_CREATE, NOTIFICATION_READ, NOTIFICATION_SEND
        ),
        
        // =================================================
        // STUDENT: Limited self-service access
        // =================================================
        STUDENT, EnumSet.of(
            // Profile Management (self-only)
            USER_PROFILE_UPDATE,
            
            // Job Browsing
            JOB_READ, JOB_LIST,
            
            // Application Management (self-only)
            APPLICATION_CREATE, APPLICATION_READ, APPLICATION_UPDATE,
            APPLICATION_LIST,
            
            // Placement (self-only)
            PLACEMENT_READ,
            
            // Eligibility Checking (self-only)
            ELIGIBILITY_CHECK,
            
            // Notifications (self-only)
            NOTIFICATION_READ
        )
    );
    
    /**
     * Get all permissions for a specific role
     */
    public static Set<Permission> getPermissions(UserRole role) {
        return ROLE_PERMISSIONS.getOrDefault(role, EnumSet.noneOf(Permission.class));
    }
    
    /**
     * Check if a role has a specific permission
     */
    public static boolean hasPermission(UserRole role, Permission permission) {
        return getPermissions(role).contains(permission);
    }
    
    /**
     * Check if a role has any of the specified permissions
     */
    public static boolean hasAnyPermission(UserRole role, Permission... permissions) {
        Set<Permission> rolePermissions = getPermissions(role);
        for (Permission permission : permissions) {
            if (rolePermissions.contains(permission)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * Check if a role has all of the specified permissions
     */
    public static boolean hasAllPermissions(UserRole role, Permission... permissions) {
        Set<Permission> rolePermissions = getPermissions(role);
        for (Permission permission : permissions) {
            if (!rolePermissions.contains(permission)) {
                return false;
            }
        }
        return true;
    }
    
    /**
     * Get all roles that have a specific permission
     */
    public static Set<UserRole> getRolesWithPermission(Permission permission) {
        Set<UserRole> roles = EnumSet.noneOf(UserRole.class);
        for (Map.Entry<UserRole, Set<Permission>> entry : ROLE_PERMISSIONS.entrySet()) {
            if (entry.getValue().contains(permission)) {
                roles.add(entry.getKey());
            }
        }
        return roles;
    }
}