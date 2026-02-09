package com.placementos.api.dto;

import java.util.UUID;

/**
 * DTO for updating user profile information
 */
public class UserUpdateRequestDTO {

    private String firstName;

    private String lastName;

    private String phoneNumber;

    private String profilePictureUrl;

    private Boolean isActive;
    private UUID departmentId;
    private String role;

    public UserUpdateRequestDTO() {
    }

    public UserUpdateRequestDTO(String firstName, String lastName, String phoneNumber, String profilePictureUrl,
            Boolean isActive, UUID departmentId, String role) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.phoneNumber = phoneNumber;
        this.profilePictureUrl = profilePictureUrl;
        this.isActive = isActive;
        this.departmentId = departmentId;
        this.role = role;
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

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getProfilePictureUrl() {
        return profilePictureUrl;
    }

    public void setProfilePictureUrl(String profilePictureUrl) {
        this.profilePictureUrl = profilePictureUrl;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public UUID getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(UUID departmentId) {
        this.departmentId = departmentId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public static UserUpdateRequestDTOBuilder builder() {
        return new UserUpdateRequestDTOBuilder();
    }

    public static class UserUpdateRequestDTOBuilder {
        private String firstName;
        private String lastName;
        private String phoneNumber;
        private String profilePictureUrl;
        private Boolean isActive;
        private UUID departmentId;
        private String role;

        UserUpdateRequestDTOBuilder() {
        }

        public UserUpdateRequestDTOBuilder firstName(String firstName) {
            this.firstName = firstName;
            return this;
        }

        public UserUpdateRequestDTOBuilder lastName(String lastName) {
            this.lastName = lastName;
            return this;
        }

        public UserUpdateRequestDTOBuilder phoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
            return this;
        }

        public UserUpdateRequestDTOBuilder profilePictureUrl(String profilePictureUrl) {
            this.profilePictureUrl = profilePictureUrl;
            return this;
        }

        public UserUpdateRequestDTOBuilder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public UserUpdateRequestDTOBuilder departmentId(UUID departmentId) {
            this.departmentId = departmentId;
            return this;
        }

        public UserUpdateRequestDTOBuilder role(String role) {
            this.role = role;
            return this;
        }

        public UserUpdateRequestDTO build() {
            return new UserUpdateRequestDTO(firstName, lastName, phoneNumber, profilePictureUrl, isActive, departmentId,
                    role);
        }
    }
}
