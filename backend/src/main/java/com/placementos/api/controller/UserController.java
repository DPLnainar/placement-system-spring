package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.UserDTO;
import com.placementos.domain.dto.CollegeStatsDTO;
import com.placementos.service.IUserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    private final IUserService userService;

    public UserController(IUserService userService) {
        this.userService = userService;
    }

    /**
     * Get all users in the current tenant (paginated)
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Page<UserDTO>>> getAllUsers(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        log.info("Request to get all users for current tenant");
        return ResponseEntity.ok(ApiResponseDTO.success(userService.getUsersByTenant(pageable)));
    }

    /**
     * Get specific user details by ID
     */
    @GetMapping("/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<UserDTO>> getUserById(@PathVariable UUID userId) {
        log.info("Request to get user by ID: {}", userId);
        return ResponseEntity.ok(ApiResponseDTO.success(userService.getUserById(userId)));
    }

    /**
     * Delete user
     */
    @DeleteMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<Void>> deleteUser(@PathVariable UUID userId) {
        log.info("Request to delete user: {}", userId);
        userService.deleteUser(userId);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "User deleted successfully"));
    }

    /**
     * Create new user manually (ADMIN only)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<UserDTO>> createUser(
            @Valid @RequestBody com.placementos.api.dto.UserCreateRequestDTO request) {
        log.info("Request to create user: {}", request.getEmail());
        return ResponseEntity.status(201)
                .body(ApiResponseDTO.success(userService.createUser(request), "User created successfully"));
    }

    /**
     * Get college statistics with admin details and user counts (SUPER_ADMIN only)
     */
    @GetMapping("/colleges/stats")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<List<CollegeStatsDTO>>> getCollegesWithStats() {
        log.info("Request to get college statistics (Super Admin)");
        return ResponseEntity.ok(ApiResponseDTO.success(userService.getCollegesWithStats()));
    }
}
