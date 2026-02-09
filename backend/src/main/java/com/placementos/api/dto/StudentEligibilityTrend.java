package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentEligibilityTrend {
    private LocalDate date;
    private long newlyEligible;
    private long becameIneligible;
    private long netChange;
}
