package com.placementos.api.dto;

import jakarta.validation.constraints.NotBlank;

public class LogoutRequestDTO {

    @NotBlank(message = "Refresh token is required for logout")
    private String refreshToken;

    public LogoutRequestDTO() {
    }

    public LogoutRequestDTO(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public static LogoutRequestDTOBuilder builder() {
        return new LogoutRequestDTOBuilder();
    }

    public static class LogoutRequestDTOBuilder {
        private String refreshToken;

        LogoutRequestDTOBuilder() {
        }

        public LogoutRequestDTOBuilder refreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
            return this;
        }

        public LogoutRequestDTO build() {
            return new LogoutRequestDTO(refreshToken);
        }
    }
}
