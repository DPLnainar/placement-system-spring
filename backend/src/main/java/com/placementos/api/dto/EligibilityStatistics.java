package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EligibilityStatistics {
    private long totalStudents;
    private long totalJobs;
    private long totalEligibilityChecks;
    private long totalEligible;
    private long totalIneligible;
    private double avgEligibilityScore;
    private long totalAppeals;
    private long pendingAppeals;
    private long approvedAppeals;
    private long rejectedAppeals;
    private double approvalRate;
}
