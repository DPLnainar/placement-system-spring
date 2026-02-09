package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobEligibilityAnalytics {
    private UUID jobId;
    private String jobTitle;
    private String companyName;
    private Long eligibleCount;
    private Long ineligibleCount;
    private Double avgScore;
    private Double eligibilityRate;
}
