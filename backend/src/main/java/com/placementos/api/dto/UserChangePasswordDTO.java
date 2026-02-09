package com.placementos.api.dto;

import jakarta.validation.constraints.NotBlank;

public class UserChangePasswordDTO {

    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    private String newPassword;

    @NotBlank(message = "Password confirmation is required")
    private String confirmPassword;

    public UserChangePasswordDTO() {
    }

    public UserChangePasswordDTO(String currentPassword, String newPassword, String confirmPassword) {
        this.currentPassword = currentPassword;
        this.newPassword = newPassword;
        this.confirmPassword = confirmPassword;
    }

    public boolean isPasswordMatching() {
        return newPassword != null && newPassword.equals(confirmPassword);
    }

    // Getters and Setters
    public String getCurrentPassword() {
        return currentPassword;
    }

    public void setCurrentPassword(String currentPassword) {
        this.currentPassword = currentPassword;
    }

    public String getNewPassword() {
        return newPassword;
    }

    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }

    public String getConfirmPassword() {
        return confirmPassword;
    }

    public void setConfirmPassword(String confirmPassword) {
        this.confirmPassword = confirmPassword;
    }

    public static UserChangePasswordDTOBuilder builder() {
        return new UserChangePasswordDTOBuilder();
    }

    public static class UserChangePasswordDTOBuilder {
        private String currentPassword;
        private String newPassword;
        private String confirmPassword;

        UserChangePasswordDTOBuilder() {
        }

        public UserChangePasswordDTOBuilder currentPassword(String currentPassword) {
            this.currentPassword = currentPassword;
            return this;
        }

        public UserChangePasswordDTOBuilder newPassword(String newPassword) {
            this.newPassword = newPassword;
            return this;
        }

        public UserChangePasswordDTOBuilder confirmPassword(String confirmPassword) {
            this.confirmPassword = confirmPassword;
            return this;
        }

        public UserChangePasswordDTO build() {
            return new UserChangePasswordDTO(currentPassword, newPassword, confirmPassword);
        }
    }
}
