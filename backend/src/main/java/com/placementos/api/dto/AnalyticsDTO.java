package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsDTO {
    private Long totalStudents;
    private Long totalApplications;
    private Long placedStudents;
    private Long pendingApplications;
    private java.math.BigDecimal averageCTC;
    private java.math.BigDecimal highestCTC;
    private Long totalJobs;
    private Long activeJobs;
    private Long companiesParticipated;
}
