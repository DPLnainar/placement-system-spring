package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BranchEligibilityDistribution {
    private String branch;
    private long total;
    private long eligible;
    private double eligibilityPercentage;
}
