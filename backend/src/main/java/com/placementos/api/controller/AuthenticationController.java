package com.placementos.api.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.placementos.api.dto.*;
import com.placementos.api.exception.InvalidRequestException;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.service.AuthenticationService;
import jakarta.validation.Valid;
// import lombok.RequiredArgsConstructor; // REMOVED
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin("*")
// @RequiredArgsConstructor // REMOVED
public class AuthenticationController {
    private static final Logger log = LoggerFactory.getLogger(AuthenticationController.class);

    private final AuthenticationService authenticationService;

    // Manual constructor
    public AuthenticationController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponseDTO<AuthResponseDTO>> signup(
            @Valid @RequestBody SignupRequestDTO request,
            @RequestParam(required = false) String tenantId) {

        UUID actualTenantId = tenantId != null ? UUID.fromString(tenantId) : getTenantIdFromContextOptional();

        try {
            AuthResponseDTO response = authenticationService.signup(request, actualTenantId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponseDTO.success(response, "User registered successfully"));
        } catch (Exception e) {
            log.error("Signup error: {}", e.getMessage());
            throw e;
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponseDTO<AuthResponseDTO>> login(
            @Valid @RequestBody AuthRequestDTO request,
            @RequestParam(required = false) String tenantId) {

        UUID actualTenantId = tenantId != null ? UUID.fromString(tenantId) : getTenantIdFromContextOptional();

        try {
            AuthResponseDTO response = authenticationService.login(request, actualTenantId);
            return ResponseEntity.ok(ApiResponseDTO.success(response, "Login successful"));
        } catch (Exception e) {
            log.error("Login error: {}", e.getMessage());
            throw e;
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponseDTO<AuthResponseDTO>> refreshToken(
            @Valid @RequestBody RefreshTokenRequestDTO request) {

        try {
            AuthResponseDTO response = authenticationService.refreshAccessToken(request);
            return ResponseEntity.ok(ApiResponseDTO.success(response, "Token refreshed successfully"));
        } catch (Exception e) {
            log.error("Token refresh error: {}", e.getMessage());
            throw e;
        }
    }

    @PostMapping("/logout")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponseDTO<String>> logout(
            @Valid @RequestBody LogoutRequestDTO request) {

        try {
            UUID userId = getCurrentUserId();
            authenticationService.logout(userId, request.getRefreshToken());
            return ResponseEntity.ok(ApiResponseDTO.success("Logged out successfully"));
        } catch (Exception e) {
            log.error("Logout error: {}", e.getMessage());
            throw e;
        }
    }

    @GetMapping("/validate")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponseDTO<UserDTO>> validateToken() {
        try {
            String authHeader = getAuthorizationHeader();
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new InvalidRequestException("Missing or invalid Authorization header", "INVALID_AUTH_HEADER");
            }

            String token = authHeader.substring(7);
            authenticationService.validateToken(token);

            // Return current user info (will be enhanced in User Service)
            return ResponseEntity.ok(ApiResponseDTO.success(null, "Token is valid"));
        } catch (Exception e) {
            log.error("Token validation error: {}", e.getMessage());
            throw e;
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponseDTO<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDTO request) {
        log.info("Received password reset request for: {}", request.getEmail());
        authenticationService.initiatePasswordReset(request.getEmail());
        return ResponseEntity.ok(
                ApiResponseDTO.success(null, "If your email is registered, you will receive a reset link shortly."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponseDTO<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequestDTO request) {
        log.info("Completing password reset for token");
        authenticationService.completePasswordReset(request.getToken(), request.getNewPassword());
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Password has been reset successfully."));
    }

    private UUID getTenantIdFromContextOptional() {
        try {
            return TenantContext.getTenantId();
        } catch (Exception e) {
            return null;
        }
    }

    private UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new InvalidRequestException("User not authenticated", "NOT_AUTHENTICATED");
        }
        // This would be enhanced with actual user ID extraction
        return UUID.randomUUID(); // Placeholder
    }

    private String getAuthorizationHeader() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getCredentials() != null) {
            return authentication.getCredentials().toString();
        }
        return null;
    }
}
