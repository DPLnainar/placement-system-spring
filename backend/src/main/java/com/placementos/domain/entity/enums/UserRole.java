package com.placementos.domain.entity.enums;

/**
 * User role enumeration for role-based access control
 * Defines all available user roles in the placement system
 */
public enum UserRole {
    /**
     * Super admin with full system access
     */
    SUPER_ADMIN,
    
    /**
     * Admin with tenant-level access
     */
    ADMIN,
    
    /**
     * Moderator with department-level access
     */
    MODERATOR,
    
    /**
     * Student with limited access
     */
    STUDENT
}
