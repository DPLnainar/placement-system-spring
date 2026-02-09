package com.placementos.domain.entity;

import jakarta.persistence.*;
import com.placementos.domain.entity.enums.VerificationStatus;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import com.placementos.domain.entity.enums.AcademicEntryType;
import com.placementos.domain.entity.enums.AccommodationType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "student_profiles", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "tenant_id", "roll_number" })
})
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(nullable = false)
    private String rollNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    private BigDecimal cgpa;

    @Column(nullable = false)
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

    private String primaryPhoneNumber;
    private String secondaryPhoneNumber; // Optional
    private String institutionEmail; // Optional
    private String primaryEmail;
    private String secondaryEmail;

    private String residentialAddress;

    @Enumerated(EnumType.STRING)
    private AccommodationType accommodationType;

    private String resumeS3Url;
    private String photoUrl; // For profile picture

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String internships;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String extracurricularActivities;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String projects;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String semesterSGPA; // Stores semester wise SGPA e.g. {"1": 8.5, "2": 9.0}

    private Integer currentSemester;
    private String collegeName;

    // Diploma Details
    private String diplomaCollege;
    private String diplomaBranch;
    private Integer diplomaYear;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private VerificationStatus verificationStatus;

    @Column(nullable = false)
    private Boolean isPlaced;

    private UUID placedCompanyId;

    @Column(nullable = false)
    private Integer profileCompletionPercentage;

    private Integer graduationYear;

    @Enumerated(EnumType.STRING)
    private AcademicEntryType academicEntryType;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "student_skills", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "skill")
    private java.util.List<String> skills = new java.util.ArrayList<>();

    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public StudentProfile() {
    }

    public StudentProfile(UUID id, User user, UUID tenantId, String rollNumber, Department department, BigDecimal cgpa,
            Integer activeBacklogs, BigDecimal tenthPercentage, String tenthSchool, String tenthBoard,
            Integer tenthPassingYear,
            BigDecimal twelfthPercentage, String twelfthSchool, String twelfthBoard, Integer twelfthPassingYear,
            BigDecimal diplomaPercentage, String primaryPhoneNumber, String secondaryPhoneNumber,
            String institutionEmail, String primaryEmail, String secondaryEmail, String residentialAddress,
            AccommodationType accommodationType, String resumeS3Url, String photoUrl, String internships,
            String extracurricularActivities, String projects, String semesterSGPA, Integer currentSemester,
            String collegeName,
            String diplomaCollege, String diplomaBranch, Integer diplomaYear,
            VerificationStatus verificationStatus, Boolean isPlaced,
            UUID placedCompanyId, Integer profileCompletionPercentage, Integer graduationYear,
            AcademicEntryType academicEntryType,
            java.util.List<String> skills, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.user = user;
        this.tenantId = tenantId;
        this.rollNumber = rollNumber;
        this.department = department;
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
        this.academicEntryType = academicEntryType;
        this.skills = skills;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (activeBacklogs == null) {
            activeBacklogs = 0;
        }
        if (isPlaced == null) {
            isPlaced = false;
        }
        if (profileCompletionPercentage == null) {
            profileCompletionPercentage = 0;
        }
        if (verificationStatus == null) {
            verificationStatus = VerificationStatus.PENDING;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public UUID getTenantId() {
        return tenantId;
    }

    public void setTenantId(UUID tenantId) {
        this.tenantId = tenantId;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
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

    public BigDecimal getDiplomaPercentage() {
        return diplomaPercentage;
    }

    public void setDiplomaPercentage(BigDecimal diplomaPercentage) {
        this.diplomaPercentage = diplomaPercentage;
    }

    public String getTenthSchool() {
        return tenthSchool;
    }

    public void setTenthSchool(String tenthSchool) {
        this.tenthSchool = tenthSchool;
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

    public String getTwelfthSchool() {
        return twelfthSchool;
    }

    public void setTwelfthSchool(String twelfthSchool) {
        this.twelfthSchool = twelfthSchool;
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

    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(VerificationStatus verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public Boolean getIsPlaced() {
        return isPlaced;
    }

    public void setIsPlaced(Boolean isPlaced) {
        this.isPlaced = isPlaced;
    }

    public UUID getPlacedCompanyId() {
        return placedCompanyId;
    }

    public void setPlacedCompanyId(UUID placedCompanyId) {
        this.placedCompanyId = placedCompanyId;
    }

    public Integer getProfileCompletionPercentage() {
        return profileCompletionPercentage;
    }

    public void setProfileCompletionPercentage(Integer profileCompletionPercentage) {
        this.profileCompletionPercentage = profileCompletionPercentage;
    }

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

    public com.placementos.domain.entity.enums.AcademicEntryType getAcademicEntryType() {
        return academicEntryType;
    }

    public void setAcademicEntryType(com.placementos.domain.entity.enums.AcademicEntryType academicEntryType) {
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

    public AccommodationType getAccommodationType() {
        return accommodationType;
    }

    public void setAccommodationType(AccommodationType accommodationType) {
        this.accommodationType = accommodationType;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public String getSemesterSGPA() {
        return semesterSGPA;
    }

    public void setSemesterSGPA(String semesterSGPA) {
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

    public static StudentProfileBuilder builder() {
        return new StudentProfileBuilder();
    }

    public static class StudentProfileBuilder {
        private UUID id;
        private User user;
        private UUID tenantId;
        private String rollNumber;
        private Department department;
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
        private String primaryPhoneNumber;
        private String secondaryPhoneNumber;
        private String institutionEmail;
        private String primaryEmail;
        private String secondaryEmail;
        private String residentialAddress;
        private AccommodationType accommodationType;
        private String resumeS3Url;
        private String photoUrl;
        private String internships;
        private String extracurricularActivities;
        private String projects;
        private String semesterSGPA;
        private Integer currentSemester;
        private String collegeName;
        private String diplomaCollege;
        private String diplomaBranch;
        private Integer diplomaYear;
        private VerificationStatus verificationStatus;
        private Boolean isPlaced;
        private UUID placedCompanyId;
        private Integer profileCompletionPercentage;
        private Integer graduationYear;
        private AcademicEntryType academicEntryType;
        private java.util.List<String> skills;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        StudentProfileBuilder() {
        }

        public StudentProfileBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public StudentProfileBuilder user(User user) {
            this.user = user;
            return this;
        }

        public StudentProfileBuilder tenantId(UUID tenantId) {
            this.tenantId = tenantId;
            return this;
        }

        public StudentProfileBuilder rollNumber(String rollNumber) {
            this.rollNumber = rollNumber;
            return this;
        }

        public StudentProfileBuilder department(Department department) {
            this.department = department;
            return this;
        }

        public StudentProfileBuilder cgpa(BigDecimal cgpa) {
            this.cgpa = cgpa;
            return this;
        }

        public StudentProfileBuilder activeBacklogs(Integer activeBacklogs) {
            this.activeBacklogs = activeBacklogs;
            return this;
        }

        public StudentProfileBuilder tenthPercentage(BigDecimal tenthPercentage) {
            this.tenthPercentage = tenthPercentage;
            return this;
        }

        public StudentProfileBuilder tenthSchool(String tenthSchool) {
            this.tenthSchool = tenthSchool;
            return this;
        }

        public StudentProfileBuilder tenthBoard(String tenthBoard) {
            this.tenthBoard = tenthBoard;
            return this;
        }

        public StudentProfileBuilder tenthPassingYear(Integer tenthPassingYear) {
            this.tenthPassingYear = tenthPassingYear;
            return this;
        }

        public StudentProfileBuilder twelfthPercentage(BigDecimal twelfthPercentage) {
            this.twelfthPercentage = twelfthPercentage;
            return this;
        }

        public StudentProfileBuilder twelfthSchool(String twelfthSchool) {
            this.twelfthSchool = twelfthSchool;
            return this;
        }

        public StudentProfileBuilder twelfthBoard(String twelfthBoard) {
            this.twelfthBoard = twelfthBoard;
            return this;
        }

        public StudentProfileBuilder twelfthPassingYear(Integer twelfthPassingYear) {
            this.twelfthPassingYear = twelfthPassingYear;
            return this;
        }

        public StudentProfileBuilder diplomaPercentage(BigDecimal diplomaPercentage) {
            this.diplomaPercentage = diplomaPercentage;
            return this;
        }

        public StudentProfileBuilder primaryPhoneNumber(String primaryPhoneNumber) {
            this.primaryPhoneNumber = primaryPhoneNumber;
            return this;
        }

        public StudentProfileBuilder secondaryPhoneNumber(String secondaryPhoneNumber) {
            this.secondaryPhoneNumber = secondaryPhoneNumber;
            return this;
        }

        public StudentProfileBuilder institutionEmail(String institutionEmail) {
            this.institutionEmail = institutionEmail;
            return this;
        }

        public StudentProfileBuilder primaryEmail(String primaryEmail) {
            this.primaryEmail = primaryEmail;
            return this;
        }

        public StudentProfileBuilder secondaryEmail(String secondaryEmail) {
            this.secondaryEmail = secondaryEmail;
            return this;
        }

        public StudentProfileBuilder residentialAddress(String residentialAddress) {
            this.residentialAddress = residentialAddress;
            return this;
        }

        public StudentProfileBuilder accommodationType(AccommodationType accommodationType) {
            this.accommodationType = accommodationType;
            return this;
        }

        public StudentProfileBuilder resumeS3Url(String resumeS3Url) {
            this.resumeS3Url = resumeS3Url;
            return this;
        }

        public StudentProfileBuilder photoUrl(String photoUrl) {
            this.photoUrl = photoUrl;
            return this;
        }

        public StudentProfileBuilder internships(String internships) {
            this.internships = internships;
            return this;
        }

        public StudentProfileBuilder extracurricularActivities(String extracurricularActivities) {
            this.extracurricularActivities = extracurricularActivities;
            return this;
        }

        public StudentProfileBuilder projects(String projects) {
            this.projects = projects;
            return this;
        }

        public StudentProfileBuilder semesterSGPA(String semesterSGPA) {
            this.semesterSGPA = semesterSGPA;
            return this;
        }

        public StudentProfileBuilder currentSemester(Integer currentSemester) {
            this.currentSemester = currentSemester;
            return this;
        }

        public StudentProfileBuilder collegeName(String collegeName) {
            this.collegeName = collegeName;
            return this;
        }

        public StudentProfileBuilder diplomaCollege(String diplomaCollege) {
            this.diplomaCollege = diplomaCollege;
            return this;
        }

        public StudentProfileBuilder diplomaBranch(String diplomaBranch) {
            this.diplomaBranch = diplomaBranch;
            return this;
        }

        public StudentProfileBuilder diplomaYear(Integer diplomaYear) {
            this.diplomaYear = diplomaYear;
            return this;
        }

        public StudentProfileBuilder verificationStatus(VerificationStatus verificationStatus) {
            this.verificationStatus = verificationStatus;
            return this;
        }

        public StudentProfileBuilder isPlaced(Boolean isPlaced) {
            this.isPlaced = isPlaced;
            return this;
        }

        public StudentProfileBuilder placedCompanyId(UUID placedCompanyId) {
            this.placedCompanyId = placedCompanyId;
            return this;
        }

        public StudentProfileBuilder profileCompletionPercentage(Integer profileCompletionPercentage) {
            this.profileCompletionPercentage = profileCompletionPercentage;
            return this;
        }

        public StudentProfileBuilder graduationYear(Integer graduationYear) {
            this.graduationYear = graduationYear;
            return this;
        }

        public StudentProfileBuilder skills(java.util.List<String> skills) {
            this.skills = skills;
            return this;
        }

        public StudentProfileBuilder academicEntryType(AcademicEntryType academicEntryType) {
            this.academicEntryType = academicEntryType;
            return this;
        }

        public StudentProfileBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public StudentProfileBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public StudentProfile build() {
            return new StudentProfile(id, user, tenantId, rollNumber, department, cgpa, activeBacklogs, tenthPercentage,
                    tenthSchool, tenthBoard, tenthPassingYear,
                    twelfthPercentage, twelfthSchool, twelfthBoard, twelfthPassingYear,
                    diplomaPercentage, primaryPhoneNumber,
                    secondaryPhoneNumber, institutionEmail, primaryEmail, secondaryEmail,
                    residentialAddress, accommodationType, resumeS3Url, photoUrl, internships,
                    extracurricularActivities, projects, semesterSGPA, currentSemester, collegeName, diplomaCollege,
                    diplomaBranch, diplomaYear,
                    verificationStatus, isPlaced, placedCompanyId,
                    profileCompletionPercentage, graduationYear,
                    academicEntryType,
                    skills, createdAt, updatedAt);
        }
    }
}
