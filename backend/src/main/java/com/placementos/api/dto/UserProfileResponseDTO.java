package com.placementos.api.dto;

/**
 * DTO for user profile information including student details
 */
public class UserProfileResponseDTO {
    private UserDTO user;
    private StudentProfileDTO studentProfile;

    public UserProfileResponseDTO() {
    }

    public UserProfileResponseDTO(UserDTO user, StudentProfileDTO studentProfile) {
        this.user = user;
        this.studentProfile = studentProfile;
    }

    public UserDTO getUser() {
        return user;
    }

    public void setUser(UserDTO user) {
        this.user = user;
    }

    public StudentProfileDTO getStudentProfile() {
        return studentProfile;
    }

    public void setStudentProfile(StudentProfileDTO studentProfile) {
        this.studentProfile = studentProfile;
    }

    public static UserProfileResponseDTOBuilder builder() {
        return new UserProfileResponseDTOBuilder();
    }

    public static class UserProfileResponseDTOBuilder {
        private UserDTO user;
        private StudentProfileDTO studentProfile;

        UserProfileResponseDTOBuilder() {
        }

        public UserProfileResponseDTOBuilder user(UserDTO user) {
            this.user = user;
            return this;
        }

        public UserProfileResponseDTOBuilder studentProfile(StudentProfileDTO studentProfile) {
            this.studentProfile = studentProfile;
            return this;
        }

        public UserProfileResponseDTO build() {
            return new UserProfileResponseDTO(user, studentProfile);
        }
    }
}
