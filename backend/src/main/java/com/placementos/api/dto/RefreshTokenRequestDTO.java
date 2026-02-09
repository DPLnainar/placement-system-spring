package com.placementos.api.dto;

import jakarta.validation.constraints.NotBlank;

public class RefreshTokenRequestDTO {

    @NotBlank(message = "Refresh token is required")
    private String refreshToken;

    public RefreshTokenRequestDTO() {
    }

    public RefreshTokenRequestDTO(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public static RefreshTokenRequestDTOBuilder builder() {
        return new RefreshTokenRequestDTOBuilder();
    }

    public static class RefreshTokenRequestDTOBuilder {
        private String refreshToken;

        RefreshTokenRequestDTOBuilder() {
        }

        public RefreshTokenRequestDTOBuilder refreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
            return this;
        }

        public RefreshTokenRequestDTO build() {
            return new RefreshTokenRequestDTO(refreshToken);
        }
    }
}
