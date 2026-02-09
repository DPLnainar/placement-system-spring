package com.placementos.service;

import java.io.ByteArrayInputStream;
import java.util.UUID;

public interface IReportService {
    /**
     * Generates a Year-Book PDF containing all placed students and their details.
     */
    ByteArrayInputStream generateYearBookPDF(UUID tenantId);

    /**
     * Generates a CSV export of all applications for a specific job.
     */
    ByteArrayInputStream exportJobApplicationsCSV(UUID jobId);

    /**
     * Generates a Placement PDF report for the tenant.
     */
    ByteArrayInputStream generatePlacementReportPDF(UUID tenantId); // Added
}
