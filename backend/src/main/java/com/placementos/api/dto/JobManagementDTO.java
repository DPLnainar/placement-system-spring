package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobManagementDTO {
    private UUID id;
    private String companyName;
    private String role;
    private String location;
    private BigDecimal ctc;
    private BigDecimal minCgpa;
    private Integer maxBacklogs;
    private Integer totalApplications;
    private Integer acceptedApplications;
    private String status; // ACTIVE, CLOSED, SCHEDULED, DRAFT
    private LocalDateTime applicationDeadline;
    private LocalDateTime interviewDate;
    private LocalDateTime createdAt;
    private Boolean isActive;
    private String createdByName;
}
