package com.placementos.api.dto;

import jakarta.validation.constraints.*;

public class SignupRequestDTO {

    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 100)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank(message = "Confirm password is required")
    private String confirmPassword;

    private String phoneNumber;

    public SignupRequestDTO() {
    }

    public SignupRequestDTO(String firstName, String lastName, String email, String password, String confirmPassword,
            String phoneNumber) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.password = password;
        this.confirmPassword = confirmPassword;
        this.phoneNumber = phoneNumber;
    }

    public boolean isPasswordMatching() {
        return password != null && password.equals(confirmPassword);
    }

    // Getters and Setters
    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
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

    public String getConfirmPassword() {
        return confirmPassword;
    }

    public void setConfirmPassword(String confirmPassword) {
        this.confirmPassword = confirmPassword;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public static SignupRequestDTOBuilder builder() {
        return new SignupRequestDTOBuilder();
    }

    public static class SignupRequestDTOBuilder {
        private String firstName;
        private String lastName;
        private String email;
        private String password;
        private String confirmPassword;
        private String phoneNumber;

        SignupRequestDTOBuilder() {
        }

        public SignupRequestDTOBuilder firstName(String firstName) {
            this.firstName = firstName;
            return this;
        }

        public SignupRequestDTOBuilder lastName(String lastName) {
            this.lastName = lastName;
            return this;
        }

        public SignupRequestDTOBuilder email(String email) {
            this.email = email;
            return this;
        }

        public SignupRequestDTOBuilder password(String password) {
            this.password = password;
            return this;
        }

        public SignupRequestDTOBuilder confirmPassword(String confirmPassword) {
            this.confirmPassword = confirmPassword;
            return this;
        }

        public SignupRequestDTOBuilder phoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
            return this;
        }

        public SignupRequestDTO build() {
            return new SignupRequestDTO(firstName, lastName, email, password, confirmPassword, phoneNumber);
        }
    }
}
