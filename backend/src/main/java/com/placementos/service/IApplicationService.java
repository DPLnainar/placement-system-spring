package com.placementos.service;

import com.placementos.api.dto.ApplicationDTO;
import com.placementos.domain.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

public interface IApplicationService {

    ApplicationDTO applyForJob(UUID jobId);

    Page<ApplicationDTO> getApplicationsForJob(UUID jobId, Pageable pageable);

    Page<ApplicationDTO> getApplicationsForStudent(UUID studentId, Pageable pageable);

    Page<ApplicationDTO> getAllApplications(Pageable pageable);

    void updateApplicationStatus(UUID applicationId, ApplicationStatus status, String remarks);

    void respondToOffer(UUID applicationId, ApplicationStatus status);

    /**
     * Process bulk results from an Excel/CSV file (Shortlisting students for a job)
     */
    Map<String, Object> processBulkResults(UUID jobId, MultipartFile file, ApplicationStatus status);
}
