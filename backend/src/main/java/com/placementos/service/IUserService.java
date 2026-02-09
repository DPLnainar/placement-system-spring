package com.placementos.service;

import com.placementos.api.dto.*;
import com.placementos.domain.dto.CollegeStatsDTO;
import com.placementos.domain.entity.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

/**
 * Service interface for user-related operations
 */
public interface IUserService {

    /**
     * Get user by ID with tenant context
     */
    UserDTO getUserById(UUID userId);

    /**
     * Get user by email and tenant ID
     */
    UserDTO getUserByEmail(String email);

    /**
     * Create new user
     */
    UserDTO createUser(UserCreateRequestDTO request);

    /**
     * Update user profile information
     */
    UserDTO updateUser(UUID userId, UserUpdateRequestDTO request);

    /**
     * Change user password with current password verification
     */
    void changePassword(UUID userId, UserChangePasswordDTO request);

    /**
     * Soft delete user (isActive = false)
     */
    void deleteUser(UUID userId);

    /**
     * Get users by role and tenant
     */
    Page<UserDTO> getUsersByRole(UserRole role, Pageable pageable);

    /**
     * Get complete user profile with student details if applicable
     */
    UserProfileResponseDTO getUserProfile(UUID userId);

    /**
     * List all active users by department
     */
    Page<UserDTO> getUsersByDepartment(UUID departmentId, Pageable pageable);

    /**
     * Count users by role in current tenant
     */
    Long countUsersByRole(UserRole role);

    /**
     * Get all users in the current tenant (paginated)
     */
    Page<UserDTO> getUsersByTenant(Pageable pageable);

    /**
     * Get all users globally (SUPER_ADMIN only)
     * Ignores tenant isolation
     */
    Page<UserDTO> getAllGlobalUsers(String search, Pageable pageable);

    /**
     * Get college statistics with admin details and user counts (SUPER_ADMIN only)
     * Returns aggregated data for each college/tenant
     */
    List<CollegeStatsDTO> getCollegesWithStats();
}
