package com.placementos.service.impl;

import com.placementos.api.dto.AnalyticsDTO;
import com.placementos.domain.entity.ApplicationStatus;
import com.placementos.domain.repository.ApplicationRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.IAnalyticsService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AnalyticsServiceImpl implements IAnalyticsService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public AnalyticsServiceImpl(
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Override
    public AnalyticsDTO getCollegeAnalytics(UUID tenantId) {
        return AnalyticsDTO.builder()
                .totalStudents(userRepository.countStudentsByTenant(tenantId))
                .totalApplications(applicationRepository.countByTenant_Id(tenantId))
                .placedStudents(applicationRepository.countByTenant_IdAndStatus(tenantId, ApplicationStatus.ACCEPTED))
                .pendingApplications(
                        applicationRepository.countByTenant_IdAndStatus(tenantId, ApplicationStatus.APPLIED))
                .totalJobs(jobRepository.countByTenant_Id(tenantId))
                .activeJobs(jobRepository.countByTenant_Id(tenantId)) // Placeholder for active logic
                .companiesParticipated(jobRepository.countCompaniesParticipated(tenantId))
                .averageCTC(jobRepository.getAverageCTCByTenant(tenantId))
                .highestCTC(jobRepository.getHighestCTCByTenant(tenantId))
                .build();
    }

    @Override
    public AnalyticsDTO getDepartmentAnalytics(UUID tenantId, UUID departmentId) {
        // Implementation for department specific analytics
        return getCollegeAnalytics(tenantId); // Fallback for now
    }
}
