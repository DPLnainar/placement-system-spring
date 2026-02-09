package com.placementos.domain.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "jobs", indexes = {
        @Index(name = "idx_job_tenant", columnList = "tenant_id"),
        @Index(name = "idx_job_company", columnList = "company_id"),
        @Index(name = "idx_job_status", columnList = "status"),
        @Index(name = "idx_job_deadline", columnList = "application_deadline")
})
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false)
    private String role;

    @Column(nullable = false)
    private String title;

    private BigDecimal ctc;
    private BigDecimal stipend;
    private String internshipDuration;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "uuid[]")
    private UUID[] allowedDeptIds;

    private BigDecimal minCgpa;

    @Column(nullable = false)
    private Integer maxBacklogs;

    private BigDecimal minTenthPercentage;
    private BigDecimal minTwelfthPercentage;
    private BigDecimal minDiplomaPercentage;

    @Column(columnDefinition = "TEXT")
    private String jobDescription;

    private String location;
    private String jobCategory;

    @Column(columnDefinition = "TEXT")
    private String hiringWorkflow;

    @Column(columnDefinition = "TEXT")
    private String departmentWiseCriteria;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private JobStatus status;

    @Column(nullable = false)
    private String salaryUnit;

    @Column(nullable = false)
    private Integer openings;

    @ElementCollection
    @CollectionTable(name = "job_required_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    private Set<String> requiredSkills = new HashSet<>();

    private LocalDateTime applicationDeadline;
    private LocalDateTime interviewDate;

    @Column(nullable = false)
    private Boolean isActive;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "eligible_graduation_year")
    private Integer eligibleGraduationYear;

    public Job() {
    }

    public Job(UUID id, Tenant tenant, Company company, String role, String title, BigDecimal ctc, BigDecimal stipend,
            String internshipDuration, UUID[] allowedDeptIds, BigDecimal minCgpa, Integer maxBacklogs,
            BigDecimal minTenthPercentage, BigDecimal minTwelfthPercentage, BigDecimal minDiplomaPercentage,
            String jobDescription, String location, String jobCategory, String hiringWorkflow,
            String departmentWiseCriteria, JobStatus status, String salaryUnit, Integer openings,
            Set<String> requiredSkills, LocalDateTime applicationDeadline, LocalDateTime interviewDate,
            Boolean isActive, User createdBy, LocalDateTime createdAt, LocalDateTime updatedAt,
            Integer eligibleGraduationYear) {
        this.id = id;
        this.tenant = tenant;
        this.company = company;
        this.role = role;
        this.title = title;
        this.ctc = ctc;
        this.stipend = stipend;
        this.internshipDuration = internshipDuration;
        this.allowedDeptIds = allowedDeptIds;
        this.minCgpa = minCgpa;
        this.maxBacklogs = maxBacklogs;
        this.minTenthPercentage = minTenthPercentage;
        this.minTwelfthPercentage = minTwelfthPercentage;
        this.minDiplomaPercentage = minDiplomaPercentage;
        this.jobDescription = jobDescription;
        this.location = location;
        this.jobCategory = jobCategory;
        this.hiringWorkflow = hiringWorkflow;
        this.departmentWiseCriteria = departmentWiseCriteria;
        this.status = status;
        this.salaryUnit = salaryUnit;
        this.openings = openings;
        this.requiredSkills = requiredSkills != null ? requiredSkills : new HashSet<>();
        this.applicationDeadline = applicationDeadline;
        this.interviewDate = interviewDate;
        this.isActive = isActive;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.eligibleGraduationYear = eligibleGraduationYear;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (isActive == null) {
            isActive = true;
        }
        if (maxBacklogs == null) {
            maxBacklogs = 999;
        }
        if (status == null) {
            status = JobStatus.DRAFT;
        }
        if (requiredSkills == null) {
            requiredSkills = new HashSet<>();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    /**
     * Job Status Enumeration
     */
    public enum JobStatus {
        DRAFT("Draft"),
        ACTIVE("Active"),
        CLOSED("Closed"),
        ON_HOLD("On Hold");

        private final String label;

        JobStatus(String label) {
            this.label = label;
        }

        public String getLabel() {
            return label;
        }
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getTitle() {
        return title != null ? title : role;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public BigDecimal getCtc() {
        return ctc;
    }

    public void setCtc(BigDecimal ctc) {
        this.ctc = ctc;
    }

    public UUID[] getAllowedDeptIds() {
        return allowedDeptIds;
    }

    public void setAllowedDeptIds(UUID[] allowedDeptIds) {
        this.allowedDeptIds = allowedDeptIds;
    }

    public BigDecimal getMinCgpa() {
        return minCgpa;
    }

    public void setMinCgpa(BigDecimal minCgpa) {
        this.minCgpa = minCgpa;
    }

    public Integer getMaxBacklogs() {
        return maxBacklogs;
    }

    public void setMaxBacklogs(Integer maxBacklogs) {
        this.maxBacklogs = maxBacklogs;
    }

    public BigDecimal getMinTenthPercentage() {
        return minTenthPercentage;
    }

    public void setMinTenthPercentage(BigDecimal minTenthPercentage) {
        this.minTenthPercentage = minTenthPercentage;
    }

    public BigDecimal getMinTwelfthPercentage() {
        return minTwelfthPercentage;
    }

    public void setMinTwelfthPercentage(BigDecimal minTwelfthPercentage) {
        this.minTwelfthPercentage = minTwelfthPercentage;
    }

    public BigDecimal getMinDiplomaPercentage() {
        return minDiplomaPercentage;
    }

    public void setMinDiplomaPercentage(BigDecimal minDiplomaPercentage) {
        this.minDiplomaPercentage = minDiplomaPercentage;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getJobCategory() {
        return jobCategory;
    }

    public void setJobCategory(String jobCategory) {
        this.jobCategory = jobCategory;
    }

    public BigDecimal getStipend() {
        return stipend;
    }

    public void setStipend(BigDecimal stipend) {
        this.stipend = stipend;
    }

    public String getInternshipDuration() {
        return internshipDuration;
    }

    public void setInternshipDuration(String internshipDuration) {
        this.internshipDuration = internshipDuration;
    }

    public String getHiringWorkflow() {
        return hiringWorkflow;
    }

    public void setHiringWorkflow(String hiringWorkflow) {
        this.hiringWorkflow = hiringWorkflow;
    }

    public String getDepartmentWiseCriteria() {
        return departmentWiseCriteria;
    }

    public void setDepartmentWiseCriteria(String departmentWiseCriteria) {
        this.departmentWiseCriteria = departmentWiseCriteria;
    }

    public JobStatus getStatus() {
        return status;
    }

    public void setStatus(JobStatus status) {
        this.status = status;
    }

    public String getSalaryUnit() {
        return salaryUnit;
    }

    public void setSalaryUnit(String salaryUnit) {
        this.salaryUnit = salaryUnit;
    }

    public Integer getOpenings() {
        return openings;
    }

    public void setOpenings(Integer openings) {
        this.openings = openings;
    }

    public Set<String> getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(Set<String> requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public LocalDateTime getApplicationDeadline() {
        return applicationDeadline;
    }

    public void setApplicationDeadline(LocalDateTime applicationDeadline) {
        this.applicationDeadline = applicationDeadline;
    }

    public LocalDateTime getInterviewDate() {
        return interviewDate;
    }

    public void setInterviewDate(LocalDateTime interviewDate) {
        this.interviewDate = interviewDate;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public User getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(User createdBy) {
        this.createdBy = createdBy;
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

    public Integer getEligibleGraduationYear() {
        return eligibleGraduationYear;
    }

    public void setEligibleGraduationYear(Integer eligibleGraduationYear) {
        this.eligibleGraduationYear = eligibleGraduationYear;
    }

    public static JobBuilder builder() {
        return new JobBuilder();
    }

    public static class JobBuilder {
        private UUID id;
        private Tenant tenant;
        private Company company;
        private String role;
        private String title;
        private BigDecimal ctc;
        private BigDecimal stipend;
        private String internshipDuration;
        private UUID[] allowedDeptIds;
        private BigDecimal minCgpa;
        private Integer maxBacklogs;
        private BigDecimal minTenthPercentage;
        private BigDecimal minTwelfthPercentage;
        private BigDecimal minDiplomaPercentage;
        private String jobDescription;
        private String location;
        private String jobCategory;
        private String hiringWorkflow;
        private String departmentWiseCriteria;
        private JobStatus status;
        private String salaryUnit;
        private Integer openings;
        private Set<String> requiredSkills;
        private LocalDateTime applicationDeadline;
        private LocalDateTime interviewDate;
        private Boolean isActive;
        private User createdBy;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Integer eligibleGraduationYear;

        JobBuilder() {
        }

        public JobBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public JobBuilder tenant(Tenant tenant) {
            this.tenant = tenant;
            return this;
        }

        public JobBuilder company(Company company) {
            this.company = company;
            return this;
        }

        public JobBuilder role(String role) {
            this.role = role;
            return this;
        }

        public JobBuilder title(String title) {
            this.title = title;
            return this;
        }

        public JobBuilder ctc(BigDecimal ctc) {
            this.ctc = ctc;
            return this;
        }

        public JobBuilder stipend(BigDecimal stipend) {
            this.stipend = stipend;
            return this;
        }

        public JobBuilder internshipDuration(String internshipDuration) {
            this.internshipDuration = internshipDuration;
            return this;
        }

        public JobBuilder allowedDeptIds(UUID[] allowedDeptIds) {
            this.allowedDeptIds = allowedDeptIds;
            return this;
        }

        public JobBuilder minCgpa(BigDecimal minCgpa) {
            this.minCgpa = minCgpa;
            return this;
        }

        public JobBuilder maxBacklogs(Integer maxBacklogs) {
            this.maxBacklogs = maxBacklogs;
            return this;
        }

        public JobBuilder minTenthPercentage(BigDecimal minTenthPercentage) {
            this.minTenthPercentage = minTenthPercentage;
            return this;
        }

        public JobBuilder minTwelfthPercentage(BigDecimal minTwelfthPercentage) {
            this.minTwelfthPercentage = minTwelfthPercentage;
            return this;
        }

        public JobBuilder minDiplomaPercentage(BigDecimal minDiplomaPercentage) {
            this.minDiplomaPercentage = minDiplomaPercentage;
            return this;
        }

        public JobBuilder jobDescription(String jobDescription) {
            this.jobDescription = jobDescription;
            return this;
        }

        public JobBuilder location(String location) {
            this.location = location;
            return this;
        }

        public JobBuilder jobCategory(String jobCategory) {
            this.jobCategory = jobCategory;
            return this;
        }

        public JobBuilder hiringWorkflow(String hiringWorkflow) {
            this.hiringWorkflow = hiringWorkflow;
            return this;
        }

        public JobBuilder departmentWiseCriteria(String departmentWiseCriteria) {
            this.departmentWiseCriteria = departmentWiseCriteria;
            return this;
        }

        public JobBuilder status(JobStatus status) {
            this.status = status;
            return this;
        }

        public JobBuilder salaryUnit(String salaryUnit) {
            this.salaryUnit = salaryUnit;
            return this;
        }

        public JobBuilder openings(Integer openings) {
            this.openings = openings;
            return this;
        }

        public JobBuilder requiredSkills(Set<String> requiredSkills) {
            this.requiredSkills = requiredSkills;
            return this;
        }

        public JobBuilder applicationDeadline(LocalDateTime applicationDeadline) {
            this.applicationDeadline = applicationDeadline;
            return this;
        }

        public JobBuilder interviewDate(LocalDateTime interviewDate) {
            this.interviewDate = interviewDate;
            return this;
        }

        public JobBuilder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public JobBuilder createdBy(User createdBy) {
            this.createdBy = createdBy;
            return this;
        }

        public JobBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public JobBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public JobBuilder eligibleGraduationYear(Integer eligibleGraduationYear) {
            this.eligibleGraduationYear = eligibleGraduationYear;
            return this;
        }

        public Job build() {
            return new Job(id, tenant, company, role, title, ctc, stipend, internshipDuration, allowedDeptIds, minCgpa,
                    maxBacklogs, minTenthPercentage, minTwelfthPercentage, minDiplomaPercentage, jobDescription,
                    location, jobCategory, hiringWorkflow, departmentWiseCriteria, status, salaryUnit, openings,
                    requiredSkills, applicationDeadline, interviewDate, isActive, createdBy, createdAt, updatedAt,
                    eligibleGraduationYear);
        }
    }
}
