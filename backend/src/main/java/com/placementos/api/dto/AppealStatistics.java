package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppealStatistics {
    private long totalAppeals;
    private long pending;
    private long approved;
    private long rejected;
    private double approvalRate;
    private double avgReviewDays;
}
