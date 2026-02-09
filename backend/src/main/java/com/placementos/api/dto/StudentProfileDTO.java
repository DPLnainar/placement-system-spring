package com.placementos.api.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

public class StudentProfileDTO {
    private UUID id;
    private UUID userId;
    private String rollNumber;
    private UUID departmentId;
    private String departmentName;
    private String firstName;
    private String lastName;
    private String email;
    private BigDecimal cgpa;
    private Integer activeBacklogs;
    private BigDecimal tenthPercentage;
    private String tenthSchool;
    private String tenthBoard;
    private Integer tenthPassingYear;
    private BigDecimal twelfthPercentage;
    private String twelfthSchool;
    private String twelfthBoard;
    private Integer twelfthPassingYear;
    private BigDecimal diplomaPercentage;
    private Map<String, Double> percentages;
    private String primaryPhoneNumber;
    private String secondaryPhoneNumber;
    private String institutionEmail; // Optional
    private String primaryEmail;
    private String secondaryEmail;
    private String residentialAddress;
    private String accommodationType; // Enum as String
    private String resumeS3Url;
    private String photoUrl;
    private String internships;
    private String extracurricularActivities;
    private String projects;
    private Map<String, Double> semesterSGPA;
    private Integer currentSemester;
    private String collegeName;
    private String diplomaCollege;
    private String diplomaBranch;
    private Integer diplomaYear;
    private String verificationStatus;
    private Boolean isPlaced;
    private String placedCompanyId;
    private Integer profileCompletionPercentage;
    private Integer graduationYear;
    private String academicEntryType;
    private java.util.List<String> skills;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public StudentProfileDTO() {
    }

    public StudentProfileDTO(UUID id, UUID userId, String rollNumber, UUID departmentId, String departmentName,
            String firstName, String lastName, String email,
            BigDecimal cgpa, Integer activeBacklogs, BigDecimal tenthPercentage, String tenthSchool,
            BigDecimal twelfthPercentage, String twelfthSchool,
            BigDecimal diplomaPercentage, Map<String, Double> percentages,
            String primaryPhoneNumber, String secondaryPhoneNumber, String institutionEmail,
            String resumeS3Url, String photoUrl, String internships,
            String extracurricularActivities, String projects, Map<String, Double> semesterSGPA,
            Integer currentSemester,
            String collegeName,
            String diplomaCollege, String diplomaBranch, Integer diplomaYear,
            String verificationStatus, Boolean isPlaced, String placedCompanyId, Integer profileCompletionPercentage,
            Integer graduationYear, String academicEntryType, java.util.List<String> skills, LocalDateTime createdAt,
            LocalDateTime updatedAt) {
        this(id, userId, rollNumber, departmentId, departmentName, firstName, lastName, email, cgpa, activeBacklogs,
                tenthPercentage, tenthSchool, null, null,
                twelfthPercentage, twelfthSchool, null, null,
                diplomaPercentage, percentages, primaryPhoneNumber, secondaryPhoneNumber, institutionEmail,
                null, null, null, null,
                resumeS3Url, photoUrl, internships, extracurricularActivities, projects, semesterSGPA, currentSemester,
                collegeName, diplomaCollege, diplomaBranch, diplomaYear, verificationStatus, isPlaced, placedCompanyId,
                profileCompletionPercentage, graduationYear, academicEntryType, skills, createdAt, updatedAt);
    }

    public StudentProfileDTO(UUID id, UUID userId, String rollNumber, UUID departmentId, String departmentName,
            String firstName, String lastName, String email,
            BigDecimal cgpa, Integer activeBacklogs, BigDecimal tenthPercentage, String tenthSchool,
            String tenthBoard, Integer tenthPassingYear,
            BigDecimal twelfthPercentage, String twelfthSchool,
            String twelfthBoard, Integer twelfthPassingYear,
            BigDecimal diplomaPercentage, Map<String, Double> percentages,
            String primaryPhoneNumber, String secondaryPhoneNumber, String institutionEmail,
            String primaryEmail, String secondaryEmail, String residentialAddress, String accommodationType,
            String resumeS3Url, String photoUrl, String internships,
            String extracurricularActivities, String projects, Map<String, Double> semesterSGPA,
            Integer currentSemester,
            String collegeName,
            String diplomaCollege, String diplomaBranch, Integer diplomaYear,
            String verificationStatus, Boolean isPlaced, String placedCompanyId, Integer profileCompletionPercentage,
            Integer graduationYear, String academicEntryType, java.util.List<String> skills, LocalDateTime createdAt,
            LocalDateTime updatedAt) {
        this.id = id;
        this.userId = userId;
        this.rollNumber = rollNumber;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.cgpa = cgpa;
        this.activeBacklogs = activeBacklogs;
        this.tenthPercentage = tenthPercentage;
        this.tenthSchool = tenthSchool;
        this.tenthBoard = tenthBoard;
        this.tenthPassingYear = tenthPassingYear;
        this.twelfthPercentage = twelfthPercentage;
        this.twelfthSchool = twelfthSchool;
        this.twelfthBoard = twelfthBoard;
        this.twelfthPassingYear = twelfthPassingYear;
        this.diplomaPercentage = diplomaPercentage;
        this.percentages = percentages;
        this.primaryPhoneNumber = primaryPhoneNumber;
        this.secondaryPhoneNumber = secondaryPhoneNumber;
        this.institutionEmail = institutionEmail;
        this.primaryEmail = primaryEmail;
        this.secondaryEmail = secondaryEmail;
        this.residentialAddress = residentialAddress;
        this.accommodationType = accommodationType;
        this.resumeS3Url = resumeS3Url;
        this.photoUrl = photoUrl;
        this.internships = internships;
        this.extracurricularActivities = extracurricularActivities;
        this.projects = projects;
        this.semesterSGPA = semesterSGPA;
        this.currentSemester = currentSemester;
        this.collegeName = collegeName;
        this.diplomaCollege = diplomaCollege;
        this.diplomaBranch = diplomaBranch;
        this.diplomaYear = diplomaYear;
        this.verificationStatus = verificationStatus;
        this.isPlaced = isPlaced;
        this.placedCompanyId = placedCompanyId;
        this.profileCompletionPercentage = profileCompletionPercentage;
        this.graduationYear = graduationYear;
        this.skills = skills;
        this.academicEntryType = academicEntryType;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getAcademicEntryType() {
        return academicEntryType;
    }

    public void setAcademicEntryType(String academicEntryType) {
        this.academicEntryType = academicEntryType;
    }

    public String getPrimaryPhoneNumber() {
        return primaryPhoneNumber;
    }

    public void setPrimaryPhoneNumber(String primaryPhoneNumber) {
        this.primaryPhoneNumber = primaryPhoneNumber;
    }

    public String getSecondaryPhoneNumber() {
        return secondaryPhoneNumber;
    }

    public void setSecondaryPhoneNumber(String secondaryPhoneNumber) {
        this.secondaryPhoneNumber = secondaryPhoneNumber;
    }

    public String getInstitutionEmail() {
        return institutionEmail;
    }

    public void setInstitutionEmail(String institutionEmail) {
        this.institutionEmail = institutionEmail;
    }

    public String getPrimaryEmail() {
        return primaryEmail;
    }

    public void setPrimaryEmail(String primaryEmail) {
        this.primaryEmail = primaryEmail;
    }

    public String getSecondaryEmail() {
        return secondaryEmail;
    }

    public void setSecondaryEmail(String secondaryEmail) {
        this.secondaryEmail = secondaryEmail;
    }

    public String getResidentialAddress() {
        return residentialAddress;
    }

    public void setResidentialAddress(String residentialAddress) {
        this.residentialAddress = residentialAddress;
    }

    public String getAccommodationType() {
        return accommodationType;
    }

    public void setAccommodationType(String accommodationType) {
        this.accommodationType = accommodationType;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public Map<String, Double> getSemesterSGPA() {
        return semesterSGPA;
    }

    public void setSemesterSGPA(Map<String, Double> semesterSGPA) {
        this.semesterSGPA = semesterSGPA;
    }

    public Integer getCurrentSemester() {
        return currentSemester;
    }

    public void setCurrentSemester(Integer currentSemester) {
        this.currentSemester = currentSemester;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public void setCollegeName(String collegeName) {
        this.collegeName = collegeName;
    }

    public String getDiplomaCollege() {
        return diplomaCollege;
    }

    public void setDiplomaCollege(String diplomaCollege) {
        this.diplomaCollege = diplomaCollege;
    }

    public String getDiplomaBranch() {
        return diplomaBranch;
    }

    public void setDiplomaBranch(String diplomaBranch) {
        this.diplomaBranch = diplomaBranch;
    }

    public Integer getDiplomaYear() {
        return diplomaYear;
    }

    public void setDiplomaYear(Integer diplomaYear) {
        this.diplomaYear = diplomaYear;
    }

    // Getters and Setters
    public Integer getGraduationYear() {
        return graduationYear;
    }

    public void setGraduationYear(Integer graduationYear) {
        this.graduationYear = graduationYear;
    }

    public java.util.List<String> getSkills() {
        return skills;
    }

    public void setSkills(java.util.List<String> skills) {
        this.skills = skills;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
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

    public BigDecimal getCgpa() {
        return cgpa;
    }

    public void setCgpa(BigDecimal cgpa) {
        this.cgpa = cgpa;
    }

    public Integer getActiveBacklogs() {
        return activeBacklogs;
    }

    public void setActiveBacklogs(Integer activeBacklogs) {
        this.activeBacklogs = activeBacklogs;
    }

    public BigDecimal getTenthPercentage() {
        return tenthPercentage;
    }

    public void setTenthPercentage(BigDecimal tenthPercentage) {
        this.tenthPercentage = tenthPercentage;
    }

    public BigDecimal getTwelfthPercentage() {
        return twelfthPercentage;
    }

    public void setTwelfthPercentage(BigDecimal twelfthPercentage) {
        this.twelfthPercentage = twelfthPercentage;
    }

    public String getTenthSchool() {
        return tenthSchool;
    }

    public void setTenthSchool(String tenthSchool) {
        this.tenthSchool = tenthSchool;
    }

    public String getTwelfthSchool() {
        return twelfthSchool;
    }

    public void setTwelfthSchool(String twelfthSchool) {
        this.twelfthSchool = twelfthSchool;
    }

    public BigDecimal getDiplomaPercentage() {
        return diplomaPercentage;
    }

    public void setDiplomaPercentage(BigDecimal diplomaPercentage) {
        this.diplomaPercentage = diplomaPercentage;
    }

    public String getTenthBoard() {
        return tenthBoard;
    }

    public void setTenthBoard(String tenthBoard) {
        this.tenthBoard = tenthBoard;
    }

    public Integer getTenthPassingYear() {
        return tenthPassingYear;
    }

    public void setTenthPassingYear(Integer tenthPassingYear) {
        this.tenthPassingYear = tenthPassingYear;
    }

    public String getTwelfthBoard() {
        return twelfthBoard;
    }

    public void setTwelfthBoard(String twelfthBoard) {
        this.twelfthBoard = twelfthBoard;
    }

    public Integer getTwelfthPassingYear() {
        return twelfthPassingYear;
    }

    public void setTwelfthPassingYear(Integer twelfthPassingYear) {
        this.twelfthPassingYear = twelfthPassingYear;
    }

    public Map<String, Double> getPercentages() {
        return percentages;
    }

    public void setPercentages(Map<String, Double> percentages) {
        this.percentages = percentages;
    }

    public String getResumeS3Url() {
        return resumeS3Url;
    }

    public void setResumeS3Url(String resumeS3Url) {
        this.resumeS3Url = resumeS3Url;
    }

    public String getInternships() {
        return internships;
    }

    public void setInternships(String internships) {
        this.internships = internships;
    }

    public String getExtracurricularActivities() {
        return extracurricularActivities;
    }

    public void setExtracurricularActivities(String extracurricularActivities) {
        this.extracurricularActivities = extracurricularActivities;
    }

    public String getProjects() {
        return projects;
    }

    public void setProjects(String projects) {
        this.projects = projects;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(String verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public Boolean getIsPlaced() {
        return isPlaced;
    }

    public void setIsPlaced(Boolean isPlaced) {
        this.isPlaced = isPlaced;
    }

    public String getPlacedCompanyId() {
        return placedCompanyId;
    }

    public void setPlacedCompanyId(String placedCompanyId) {
        this.placedCompanyId = placedCompanyId;
    }

    public Integer getProfileCompletionPercentage() {
        return profileCompletionPercentage;
    }

    public void setProfileCompletionPercentage(Integer profileCompletionPercentage) {
        this.profileCompletionPercentage = profileCompletionPercentage;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static StudentProfileDTOBuilder builder() {
        return new StudentProfileDTOBuilder();
    }

    public static class StudentProfileDTOBuilder {
        private UUID id;
        private UUID userId;
        private String rollNumber;
        private UUID departmentId;
        private String departmentName;
        private String firstName;
        private String lastName;
        private String email;
        private BigDecimal cgpa;
        private Integer activeBacklogs;
        private BigDecimal tenthPercentage;
        private String tenthSchool;
        private String tenthBoard;
        private Integer tenthPassingYear;
        private BigDecimal twelfthPercentage;
        private String twelfthSchool;
        private String twelfthBoard;
        private Integer twelfthPassingYear;
        private BigDecimal diplomaPercentage;
        private Map<String, Double> percentages;
        private String primaryPhoneNumber;
        private String secondaryPhoneNumber;

        private String institutionEmail;
        private String primaryEmail;
        private String secondaryEmail;
        private String residentialAddress;
        private String accommodationType;
        private String resumeS3Url;
        private String photoUrl;
        private String internships;
        private String extracurricularActivities;
        private String projects;
        private Map<String, Double> semesterSGPA;
        private Integer currentSemester;
        private String collegeName;
        private String diplomaCollege;
        private String diplomaBranch;
        private Integer diplomaYear;
        private String verificationStatus;
        private Boolean isPlaced;
        private String placedCompanyId;
        private Integer profileCompletionPercentage;
        private Integer graduationYear;
        private String academicEntryType;
        private java.util.List<String> skills;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        StudentProfileDTOBuilder() {
        }

        public StudentProfileDTOBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public StudentProfileDTOBuilder userId(UUID userId) {
            this.userId = userId;
            return this;
        }

        public StudentProfileDTOBuilder rollNumber(String rollNumber) {
            this.rollNumber = rollNumber;
            return this;
        }

        public StudentProfileDTOBuilder departmentId(UUID departmentId) {
            this.departmentId = departmentId;
            return this;
        }

        public StudentProfileDTOBuilder departmentName(String departmentName) {
            this.departmentName = departmentName;
            return this;
        }

        public StudentProfileDTOBuilder firstName(String firstName) {
            this.firstName = firstName;
            return this;
        }

        public StudentProfileDTOBuilder lastName(String lastName) {
            this.lastName = lastName;
            return this;
        }

        public StudentProfileDTOBuilder email(String email) {
            this.email = email;
            return this;
        }

        public StudentProfileDTOBuilder cgpa(BigDecimal cgpa) {
            this.cgpa = cgpa;
            return this;
        }

        public StudentProfileDTOBuilder activeBacklogs(Integer activeBacklogs) {
            this.activeBacklogs = activeBacklogs;
            return this;
        }

        public StudentProfileDTOBuilder tenthPercentage(BigDecimal tenthPercentage) {
            this.tenthPercentage = tenthPercentage;
            return this;
        }

        public StudentProfileDTOBuilder tenthSchool(String tenthSchool) {
            this.tenthSchool = tenthSchool;
            return this;
        }

        public StudentProfileDTOBuilder twelfthPercentage(BigDecimal twelfthPercentage) {
            this.twelfthPercentage = twelfthPercentage;
            return this;
        }

        public StudentProfileDTOBuilder twelfthSchool(String twelfthSchool) {
            this.twelfthSchool = twelfthSchool;
            return this;
        }

        public StudentProfileDTOBuilder diplomaPercentage(BigDecimal diplomaPercentage) {
            this.diplomaPercentage = diplomaPercentage;
            return this;
        }

        public StudentProfileDTOBuilder percentages(Map<String, Double> percentages) {
            this.percentages = percentages;
            return this;
        }

        public StudentProfileDTOBuilder primaryPhoneNumber(String primaryPhoneNumber) {
            this.primaryPhoneNumber = primaryPhoneNumber;
            return this;
        }

        public StudentProfileDTOBuilder secondaryPhoneNumber(String secondaryPhoneNumber) {
            this.secondaryPhoneNumber = secondaryPhoneNumber;
            return this;
        }

        public StudentProfileDTOBuilder institutionEmail(String institutionEmail) {
            this.institutionEmail = institutionEmail;
            return this;
        }

        public StudentProfileDTOBuilder primaryEmail(String primaryEmail) {
            this.primaryEmail = primaryEmail;
            return this;
        }

        public StudentProfileDTOBuilder secondaryEmail(String secondaryEmail) {
            this.secondaryEmail = secondaryEmail;
            return this;
        }

        public StudentProfileDTOBuilder residentialAddress(String residentialAddress) {
            this.residentialAddress = residentialAddress;
            return this;
        }

        public StudentProfileDTOBuilder accommodationType(String accommodationType) {
            this.accommodationType = accommodationType;
            return this;
        }

        public StudentProfileDTOBuilder resumeS3Url(String resumeS3Url) {
            this.resumeS3Url = resumeS3Url;
            return this;
        }

        public StudentProfileDTOBuilder photoUrl(String photoUrl) {
            this.photoUrl = photoUrl;
            return this;
        }

        public StudentProfileDTOBuilder internships(String internships) {
            this.internships = internships;
            return this;
        }

        public StudentProfileDTOBuilder extracurricularActivities(String extracurricularActivities) {
            this.extracurricularActivities = extracurricularActivities;
            return this;
        }

        public StudentProfileDTOBuilder projects(String projects) {
            this.projects = projects;
            return this;
        }

        public StudentProfileDTOBuilder semesterSGPA(Map<String, Double> semesterSGPA) {
            this.semesterSGPA = semesterSGPA;
            return this;
        }

        public StudentProfileDTOBuilder currentSemester(Integer currentSemester) {
            this.currentSemester = currentSemester;
            return this;
        }

        public StudentProfileDTOBuilder collegeName(String collegeName) {
            this.collegeName = collegeName;
            return this;
        }

        public StudentProfileDTOBuilder diplomaCollege(String diplomaCollege) {
            this.diplomaCollege = diplomaCollege;
            return this;
        }

        public StudentProfileDTOBuilder diplomaBranch(String diplomaBranch) {
            this.diplomaBranch = diplomaBranch;
            return this;
        }

        public StudentProfileDTOBuilder diplomaYear(Integer diplomaYear) {
            this.diplomaYear = diplomaYear;
            return this;
        }

        public StudentProfileDTOBuilder verificationStatus(String verificationStatus) {
            this.verificationStatus = verificationStatus;
            return this;
        }

        public StudentProfileDTOBuilder isPlaced(Boolean isPlaced) {
            this.isPlaced = isPlaced;
            return this;
        }

        public StudentProfileDTOBuilder placedCompanyId(String placedCompanyId) {
            this.placedCompanyId = placedCompanyId;
            return this;
        }

        public StudentProfileDTOBuilder profileCompletionPercentage(Integer profileCompletionPercentage) {
            this.profileCompletionPercentage = profileCompletionPercentage;
            return this;
        }

        public StudentProfileDTOBuilder graduationYear(Integer graduationYear) {
            this.graduationYear = graduationYear;
            return this;
        }

        public StudentProfileDTOBuilder skills(java.util.List<String> skills) {
            this.skills = skills;
            return this;
        }

        public StudentProfileDTOBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public StudentProfileDTOBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public StudentProfileDTOBuilder tenthBoard(String tenthBoard) {
            this.tenthBoard = tenthBoard;
            return this;
        }

        public StudentProfileDTOBuilder tenthPassingYear(Integer tenthPassingYear) {
            this.tenthPassingYear = tenthPassingYear;
            return this;
        }

        public StudentProfileDTOBuilder twelfthBoard(String twelfthBoard) {
            this.twelfthBoard = twelfthBoard;
            return this;
        }

        public StudentProfileDTOBuilder twelfthPassingYear(Integer twelfthPassingYear) {
            this.twelfthPassingYear = twelfthPassingYear;
            return this;
        }

        public StudentProfileDTOBuilder academicEntryType(String academicEntryType) {
            this.academicEntryType = academicEntryType;
            return this;
        }

        public StudentProfileDTO build() {
            return new StudentProfileDTO(id, userId, rollNumber, departmentId, departmentName,
                    firstName, lastName, email, cgpa, activeBacklogs,
                    tenthPercentage, tenthSchool, tenthBoard, tenthPassingYear,
                    twelfthPercentage, twelfthSchool, twelfthBoard, twelfthPassingYear,
                    diplomaPercentage, percentages,
                    primaryPhoneNumber, secondaryPhoneNumber, institutionEmail,
                    primaryEmail, secondaryEmail, residentialAddress, accommodationType,
                    resumeS3Url, photoUrl, internships,
                    extracurricularActivities, projects, semesterSGPA, currentSemester, collegeName,
                    diplomaCollege, diplomaBranch, diplomaYear, verificationStatus, isPlaced, placedCompanyId,
                    profileCompletionPercentage, graduationYear, academicEntryType, skills, createdAt, updatedAt);
        }
    }
}
