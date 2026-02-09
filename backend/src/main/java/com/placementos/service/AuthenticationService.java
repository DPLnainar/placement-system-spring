package com.placementos.service;

import com.placementos.api.dto.*;
import com.placementos.api.exception.*;
import com.placementos.domain.entity.RefreshToken;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.PasswordResetTokenRepository;
import com.placementos.domain.repository.RefreshTokenRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.domain.entity.PasswordResetToken;
import com.placementos.security.JwtTokenProvider;
// import lombok.RequiredArgsConstructor; // REMOVED
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
// @RequiredArgsConstructor // REMOVED
// @Slf4j // REMOVED
@SuppressWarnings("null")
public class AuthenticationService {

    private static final Logger log = LoggerFactory.getLogger(AuthenticationService.class);

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final IEmailService emailService;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    public AuthenticationService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            IEmailService emailService,
            JwtTokenProvider jwtTokenProvider,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
        this.jwtTokenProvider = jwtTokenProvider;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponseDTO signup(SignupRequestDTO request, UUID tenantId) {
        // Validate password match
        if (!request.isPasswordMatching()) {
            throw new InvalidRequestException("Passwords do not match", "PASSWORD_MISMATCH");
        }

        // Check if user already exists
        if (userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
            throw new UserAlreadyExistsException(request.getEmail());
        }

        // Create new user
        User user = User.builder()
                .tenantId(tenantId)
                .email(request.getEmail())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phoneNumber(request.getPhoneNumber())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(UserRole.STUDENT)
                .isVerified(false)
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);
        log.info("User registered: {}", savedUser.getEmail());

        // Generate tokens
        String accessToken = jwtTokenProvider.generateAccessToken(savedUser);
        String refreshToken = generateRefreshToken(savedUser);

        return AuthResponseDTO.builder()
                .userId(savedUser.getId())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessTokenExpiration())
                .user(mapUserToDTO(savedUser))
                .issuedAt(LocalDateTime.now())
                .tenantId(savedUser.getTenantId())
                .build();
    }

    @Transactional
    public AuthResponseDTO login(AuthRequestDTO request, UUID tenantId) {
        // Try to find user by email and tenant first (if tenantId is provided)
        Optional<User> userOpt = Optional.empty();
        if (tenantId != null) {
            userOpt = userRepository.findByEmailAndTenantId(request.getEmail(), tenantId);
        }

        // If not found in the provided tenant OR no tenant provided, try to find by
        // email only (for superadmins or admins logging in without specific tenant
        // context)
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(request.getEmail());
        }

        User user = userOpt.orElseThrow(InvalidCredentialsException::new);
        log.info("Login attempt for user: {}", user.getEmail());
        log.info("Is Active: {}", user.getIsActive());

        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPasswordHash());
        log.info("Password match result: {}", passwordMatches);

        if (!passwordMatches) {
            throw new InvalidCredentialsException();
        }

        // Check if user is active
        if (Boolean.FALSE.equals(user.getIsActive())) {
            throw new InvalidCredentialsException("Account is deactivated. Please contact admin.");
        }

        // Update last login
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        log.info("User logged in: {}", user.getEmail());

        // Generate tokens
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = generateRefreshToken(user);

        return AuthResponseDTO.builder()
                .userId(user.getId())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessTokenExpiration())
                .user(mapUserToDTO(user))
                .issuedAt(LocalDateTime.now())
                .tenantId(user.getTenantId())
                .build();
    }

    @Transactional
    public AuthResponseDTO refreshAccessToken(RefreshTokenRequestDTO request) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token"));

        if (!refreshToken.isValid()) {
            throw new InvalidTokenException("Refresh token has expired or been revoked");
        }

        User user = refreshToken.getUser();

        // Check if user is active
        if (!user.getIsActive()) {
            throw new InvalidTokenException("Account is deactivated");
        }

        // Invalidate old refresh token
        refreshToken.setIsRevoked(true);
        refreshTokenRepository.save(refreshToken);

        // Generate tokens
        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        String newRefreshToken = generateRefreshToken(user);

        return AuthResponseDTO.builder()
                .userId(user.getId())
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessTokenExpiration())
                .user(mapUserToDTO(user))
                .issuedAt(LocalDateTime.now())
                .tenantId(user.getTenantId())
                .build();
    }

    @Transactional
    public void logout(UUID userId, String refreshTokenStr) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(refreshTokenStr)
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token"));

        refreshToken.setIsRevoked(true);
        refreshTokenRepository.save(refreshToken);

        log.info("User logged out: {}", userId);
    }

    @Transactional
    public void initiatePasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException(email));

        // Generate a random token
        String token = UUID.randomUUID().toString();

        // Remove existing tokens for this user
        passwordResetTokenRepository.deleteByUser(user);

        PasswordResetToken resetToken = PasswordResetToken.builder()
                .user(user)
                .token(token)
                .build();
        resetToken.setExpiryDate(30); // 30 minutes expiration

        passwordResetTokenRepository.save(resetToken);

        // Send email
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;
        String subject = "Placement OS - Password Reset Request";
        String body = "Dear " + user.getFirstName() + ",\n\n" +
                "You requested a password reset. Click the link below to reset your password:\n" +
                resetUrl + "\n\n" +
                "This link will expire in 30 minutes.\n\n" +
                "If you did not request this, please ignore this email.";

        emailService.sendEmail(user.getEmail(), subject, body);
        log.info("Password reset token generated and sent for: {}", email);
    }

    @Transactional
    public void completePasswordReset(String token, String newPassword) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidTokenException("Invalid or non-existent reset token"));

        if (resetToken.isExpired()) {
            passwordResetTokenRepository.delete(resetToken);
            throw new InvalidTokenException("Password reset token has expired");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Delete the token after successful reset
        passwordResetTokenRepository.delete(resetToken);
        log.info("Password successfully reset for user: {}", user.getEmail());
    }

    public void validateToken(String token) {
        if (!jwtTokenProvider.validateToken(token)) {
            throw new InvalidTokenException("Token validation failed");
        }
    }

    private String generateRefreshToken(User user) {
        String token = jwtTokenProvider.generateRefreshToken(user.getEmail());

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(token)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .isRevoked(false)
                .build();

        refreshTokenRepository.save(refreshToken);
        return token;
    }

    private UserDTO mapUserToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().name())
                .isVerified(user.getIsVerified())
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt())
                .lastLogin(user.getLastLogin())
                .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : null)
                .tenantId(user.getTenantId())
                .build();
    }
}
