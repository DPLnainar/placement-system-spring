package com.placementos.service;

import com.placementos.api.dto.JobDTO;
import com.placementos.api.dto.JobCreateRequestDTO;
import com.placementos.api.dto.JobUpdateRequestDTO;
import com.placementos.api.dto.StudentJobEligibilityDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface IJobService {

    JobDTO createJob(JobCreateRequestDTO request);

    JobDTO updateJob(UUID jobId, JobUpdateRequestDTO request);

    JobDTO getJobById(UUID jobId);

    Page<JobDTO> getAllJobs(Pageable pageable);

    Page<JobDTO> getJobsByCompany(UUID companyId, Pageable pageable);

    Page<JobDTO> getActiveJobs(Pageable pageable);

    void deleteJob(UUID jobId);

    void updateJobStatus(UUID jobId, String status);

    /**
     * Check if a student is eligible for a job
     */
    boolean checkEligibility(UUID studentId, UUID jobId);

    /**
     * Check if a student is eligible for a job and provide detailed reasons
     */
    StudentJobEligibilityDTO checkEligibilityDetailed(UUID studentId, UUID jobId);

    /**
     * Get a list of jobs the student is eligible for
     */
    List<JobDTO> getEligibleJobsForStudent(UUID studentId);

    /**
     * Dry-run to count eligible students for a potential job posting
     */
    long countEligibleStudents(JobCreateRequestDTO request);
}
