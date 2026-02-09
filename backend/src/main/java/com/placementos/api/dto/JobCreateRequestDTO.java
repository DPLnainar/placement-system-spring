package com.placementos.api.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobCreateRequestDTO {

    private UUID companyId;

    private String companyName;

    @NotBlank(message = "Job role is required")
    private String role;

    private BigDecimal ctc;
    private String salaryUnit; // LPA, Month, etc.

    private String jobDescription;
    private String location;
    private String jobCategory; // Tier 1, Dream, etc.

    private BigDecimal minCgpa;
    private Integer maxBacklogs;

    private BigDecimal minTenthPercentage;
    private BigDecimal minTwelfthPercentage;
    private BigDecimal minDiplomaPercentage;

    private List<UUID> allowedDeptIds;
    private Set<String> requiredSkills;

    private LocalDateTime applicationDeadline;
    private LocalDateTime interviewDate;

    private BigDecimal stipend;
    private String internshipDuration;

    private String hiringWorkflow; // JSON string
    private String departmentWiseCriteria; // JSON string

    private List<String> manualDepartments;

    private Integer openings;
    private Integer eligibleGraduationYear;
}
