package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * DTO for placement statistics of a department
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentPlacementStatsDTO {
    private UUID departmentId;
    private Long totalStudents;
    private Long placedStudents;
    private Long unplacedStudents;
    private Double placementPercentage;
    private Double averageCGPA;
    private Long studentsWithBacklogs;
    private Long studentsWithoutBacklogs;
}
