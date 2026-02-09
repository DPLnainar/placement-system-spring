package com.placementos.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

/**
 * DTO for creating a new user (admin-only operation)
 */
public class UserCreateRequestDTO {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    private UUID departmentId;

    private String departmentName;

    private String role; // ADMIN, MODERATOR, STUDENT, SUPER_ADMIN

    private String password;

    public UserCreateRequestDTO() {
    }

    public UserCreateRequestDTO(String firstName, String lastName, String email, String phoneNumber, UUID departmentId,
            String departmentName, String role, String password) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.role = role;
        this.password = password;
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

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public UUID getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(UUID departmentId) {
        this.departmentId = departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public static UserCreateRequestDTOBuilder builder() {
        return new UserCreateRequestDTOBuilder();
    }

    public static class UserCreateRequestDTOBuilder {
        private String firstName;
        private String lastName;
        private String email;
        private String phoneNumber;
        private UUID departmentId;
        private String departmentName;
        private String role;
        private String password;

        UserCreateRequestDTOBuilder() {
        }

        public UserCreateRequestDTOBuilder firstName(String firstName) {
            this.firstName = firstName;
            return this;
        }

        public UserCreateRequestDTOBuilder lastName(String lastName) {
            this.lastName = lastName;
            return this;
        }

        public UserCreateRequestDTOBuilder email(String email) {
            this.email = email;
            return this;
        }

        public UserCreateRequestDTOBuilder phoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
            return this;
        }

        public UserCreateRequestDTOBuilder departmentId(UUID departmentId) {
            this.departmentId = departmentId;
            return this;
        }

        public UserCreateRequestDTOBuilder departmentName(String departmentName) {
            this.departmentName = departmentName;
            return this;
        }

        public UserCreateRequestDTOBuilder role(String role) {
            this.role = role;
            return this;
        }

        public UserCreateRequestDTOBuilder password(String password) {
            this.password = password;
            return this;
        }

        public UserCreateRequestDTO build() {
            return new UserCreateRequestDTO(firstName, lastName, email, phoneNumber, departmentId, departmentName, role,
                    password);
        }
    }
}
