package com.placementos.service;

import com.placementos.api.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.io.ByteArrayInputStream;
import java.util.List;

/**
 * Service for eligibility reports and analytics
 */
public interface IEligibilityReportService {

    /**
     * Get overall eligibility statistics
     */
    EligibilityStatistics getEligibilityStatistics();

    /**
     * Get per-job eligibility analytics with pagination
     */
    Page<JobEligibilityAnalytics> getJobAnalytics(Pageable pageable);

    /**
     * Get branch-wise eligibility distribution
     */
    List<BranchEligibilityDistribution> getBranchDistribution();

    /**
     * Get GPA distribution with eligibility scores
     */
    List<GpaDistribution> getGpaDistribution();

    /**
     * Get appeal statistics
     */
    AppealStatistics getAppealStatistics();

    /**
     * Get eligibility trends over time
     * 
     * @param days Number of days to look back
     */
    List<StudentEligibilityTrend> getEligibilityTrends(int days);

    /**
     * Export eligibility data as CSV
     */
    ByteArrayInputStream exportEligibilityDataAsCSV();
}
