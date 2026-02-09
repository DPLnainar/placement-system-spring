package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class JobDTO {
    private UUID id;
    private UUID companyId;
    private String title;
    private String company;
    private String role;
    private String description;
    private java.math.BigDecimal ctc;
    private BigDecimal minCgpa;
    private Integer maxBacklogs;
    private BigDecimal minTenthPercentage;
    private BigDecimal minTwelfthPercentage;
    private BigDecimal minDiplomaPercentage;
    private Set<UUID> allowedDeptIds;
    private LocalDate applicationDeadline;
    private LocalDateTime applicationDeadlineTime;
    private LocalDateTime interviewDate;
    private String location;
    private String jobCategory;
    private String jobDescription;
    private String salaryUnit;
    private BigDecimal stipend;
    private String internshipDuration;
    private String hiringWorkflow;
    private String departmentWiseCriteria;
    private Integer openings;
    private Set<String> requiredSkills;
    private Integer applicationsCount;
    private Integer selectedCount;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isActive;
    private Integer eligibleGraduationYear;
}
