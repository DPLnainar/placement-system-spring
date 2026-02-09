package com.placementos.api.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public class AuthResponseDTO {
    private UUID userId;
    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private Long expiresIn;
    private UserDTO user;
    private LocalDateTime issuedAt;
    private UUID tenantId;

    public AuthResponseDTO() {
    }

    public AuthResponseDTO(UUID userId, String accessToken, String refreshToken, String tokenType, Long expiresIn,
            UserDTO user, LocalDateTime issuedAt, UUID tenantId) {
        this.userId = userId;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.tokenType = tokenType;
        this.expiresIn = expiresIn;
        this.user = user;
        this.issuedAt = issuedAt;
        this.tenantId = tenantId;
    }

    // Getters and Setters
    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public Long getExpiresIn() {
        return expiresIn;
    }

    public void setExpiresIn(Long expiresIn) {
        this.expiresIn = expiresIn;
    }

    public UserDTO getUser() {
        return user;
    }

    public void setUser(UserDTO user) {
        this.user = user;
    }

    public LocalDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(LocalDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

    public UUID getTenantId() {
        return tenantId;
    }

    public void setTenantId(UUID tenantId) {
        this.tenantId = tenantId;
    }

    public static AuthResponseDTOBuilder builder() {
        return new AuthResponseDTOBuilder();
    }

    public static class AuthResponseDTOBuilder {
        private UUID userId;
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private Long expiresIn;
        private UserDTO user;
        private LocalDateTime issuedAt;
        private UUID tenantId;

        AuthResponseDTOBuilder() {
        }

        public AuthResponseDTOBuilder userId(UUID userId) {
            this.userId = userId;
            return this;
        }

        public AuthResponseDTOBuilder accessToken(String accessToken) {
            this.accessToken = accessToken;
            return this;
        }

        public AuthResponseDTOBuilder refreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
            return this;
        }

        public AuthResponseDTOBuilder tokenType(String tokenType) {
            this.tokenType = tokenType;
            return this;
        }

        public AuthResponseDTOBuilder expiresIn(Long expiresIn) {
            this.expiresIn = expiresIn;
            return this;
        }

        public AuthResponseDTOBuilder user(UserDTO user) {
            this.user = user;
            return this;
        }

        public AuthResponseDTOBuilder issuedAt(LocalDateTime issuedAt) {
            this.issuedAt = issuedAt;
            return this;
        }

        public AuthResponseDTOBuilder tenantId(UUID tenantId) {
            this.tenantId = tenantId;
            return this;
        }

        public AuthResponseDTO build() {
            return new AuthResponseDTO(userId, accessToken, refreshToken, tokenType, expiresIn, user, issuedAt,
                    tenantId);
        }
    }
}
