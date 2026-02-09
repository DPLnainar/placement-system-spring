package com.placementos.api.dto;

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
public class JobUpdateRequestDTO {

    private String role;
    private BigDecimal ctc;
    private String salaryUnit;

    private String jobDescription;
    private String location;
    private String jobCategory;
    private BigDecimal stipend;
    private String internshipDuration;
    private String hiringWorkflow;
    private String departmentWiseCriteria;

    private BigDecimal minCgpa;
    private Integer maxBacklogs;

    private BigDecimal minTenthPercentage;
    private BigDecimal minTwelfthPercentage;
    private BigDecimal minDiplomaPercentage;

    private List<UUID> allowedDeptIds;
    private Set<String> requiredSkills;

    private LocalDateTime applicationDeadline;
    private LocalDateTime interviewDate;

    private Integer openings;
    private String status; // ACTIVE, CLOSED, ON_HOLD, etc.
    private Integer eligibleGraduationYear;
}
