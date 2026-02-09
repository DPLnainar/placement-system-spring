package com.placementos.core.security;

import com.placementos.domain.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * Utility class for security-related operations
 */
public class SecurityUtil {

    /**
     * Get the current authenticated user's ID
     */
    public static java.util.UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof com.placementos.security.UserPrincipal) {
            return ((com.placementos.security.UserPrincipal) principal).getId();
        } else if (principal instanceof User) {
            return ((User) principal).getId();
        }

        return null;
    }

    /**
     * Get the current authenticated user
     */
    public static User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        Object principal = authentication.getPrincipal();

        if (principal instanceof UserDetails) {
            // If using custom UserDetails implementation
            if (principal instanceof User) {
                return (User) principal;
            }

            // If using Spring Security's UserDetails, extract username and find user

            // This would typically involve a repository call to fetch the full User entity
            // For now, we'll return null and handle it in the service layer
            return null;
        }

        return null;
    }

    /**
     * Get the current authenticated user's department ID
     */
    public static java.util.UUID getCurrentUserDepartmentId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof com.placementos.security.UserPrincipal) {
            return ((com.placementos.security.UserPrincipal) principal).getDepartmentId();
        }

        return null;
    }

    /**
     * Get the current authenticated username
     */
    public static String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        return authentication.getName();
    }

    /**
     * Check if a user has a specific authority
     */
    public static boolean hasAuthority(String authority) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        return authentication.getAuthorities().stream()
                .anyMatch(grantedAuthority -> grantedAuthority.getAuthority().equals(authority));
    }

    /**
     * Check if a user has any of the specified authorities
     */
    public static boolean hasAnyAuthority(String... authorities) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        java.util.Set<String> authSet = new java.util.HashSet<>(java.util.Arrays.asList(authorities));
        return authentication.getAuthorities().stream()
                .anyMatch(grantedAuthority -> authSet.contains(grantedAuthority.getAuthority()));
    }
}