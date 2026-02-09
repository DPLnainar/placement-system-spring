package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Placement entity
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlacementDTO {
    private UUID id;
    private UUID studentId;
    private String studentName;
    private String studentEmail;
    private UUID companyId;
    private String companyName;
    private UUID jobId;
    private String jobTitle;
    private Double salary;
    private String salaryUnit;
    private LocalDateTime placementDate;
    private Boolean isPlaced;
    private LocalDateTime createdAt;
}
