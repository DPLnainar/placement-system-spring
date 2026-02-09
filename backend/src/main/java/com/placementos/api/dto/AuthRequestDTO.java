package com.placementos.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthRequestDTO {

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    public AuthRequestDTO() {
    }

    public AuthRequestDTO(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public static AuthRequestDTOBuilder builder() {
        return new AuthRequestDTOBuilder();
    }

    public static class AuthRequestDTOBuilder {
        private String email;
        private String password;

        AuthRequestDTOBuilder() {
        }

        public AuthRequestDTOBuilder email(String email) {
            this.email = email;
            return this;
        }

        public AuthRequestDTOBuilder password(String password) {
            this.password = password;
            return this;
        }

        public AuthRequestDTO build() {
            return new AuthRequestDTO(email, password);
        }
    }
}
