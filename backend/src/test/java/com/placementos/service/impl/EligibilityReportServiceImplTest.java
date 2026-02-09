package com.placementos.service.impl;

import com.placementos.api.dto.EligibilityStatistics;

import com.placementos.domain.entity.StudentEligibility;
import com.placementos.domain.entity.enums.AppealStatus;
import com.placementos.domain.repository.EligibilityAppealRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.domain.repository.StudentEligibilityRepository;
import com.placementos.domain.entity.Company;
import com.placementos.domain.entity.Job;
import com.placementos.domain.entity.User;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.security.service.SecurityContextService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;

import static org.mockito.Mockito.when;
import static org.mockito.Mockito.lenient;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class EligibilityReportServiceImplTest {

    @Mock
    private StudentEligibilityRepository studentEligibilityRepository;
    @Mock
    private EligibilityAppealRepository eligibilityAppealRepository;
    @Mock
    private StudentProfileRepository studentProfileRepository;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private SecurityContextService securityContextService;

    @InjectMocks
    private EligibilityReportServiceImpl eligibilityReportService;

    private UUID tenantId;

    @BeforeEach
    void setUp() {
        tenantId = UUID.randomUUID();
    }

    @Test
    void getEligibilityStatistics_ShouldReturnCorrectStats() {
        // Arrange
        when(securityContextService.getCurrentUserTenantId()).thenReturn(tenantId);

        when(studentProfileRepository.countByTenantId(tenantId)).thenReturn(100L);
        when(jobRepository.countByTenant_Id(tenantId)).thenReturn(10L);
        when(studentEligibilityRepository.countByTenantId(tenantId)).thenReturn(50L);
        when(studentEligibilityRepository.countByTenantAndStatus(tenantId,
                StudentEligibility.EligibilityStatus.ELIGIBLE)).thenReturn(30L);
        when(studentEligibilityRepository.countByTenantAndStatus(tenantId,
                StudentEligibility.EligibilityStatus.INELIGIBLE)).thenReturn(20L);

        lenient().when(studentEligibilityRepository.findByTenantId(any(), any()))
                .thenReturn(org.springframework.data.domain.Page.empty());

        when(eligibilityAppealRepository.count()).thenReturn(5L);
        when(eligibilityAppealRepository.countByTenantId(tenantId)).thenReturn(5L); // Used in AppealStatistics, but
                                                                                    // statistics method uses count()
                                                                                    // for totalAppeals locally?
        // Wait, line 58 of service: Long totalAppeals =
        // eligibilityAppealRepository.count();
        // Line 215 uses countByTenantId.
        // Let's verify getEligibilityStatistics implementation.

        when(eligibilityAppealRepository.countByTenantIdAndStatus(tenantId, AppealStatus.PENDING)).thenReturn(2L);
        when(eligibilityAppealRepository.countByTenantIdAndStatus(tenantId, AppealStatus.APPROVED)).thenReturn(2L);
        when(eligibilityAppealRepository.countByTenantIdAndStatus(tenantId, AppealStatus.REJECTED)).thenReturn(1L);

        // Act
        EligibilityStatistics stats = eligibilityReportService.getEligibilityStatistics();

        // Assert
        assertNotNull(stats);
        assertEquals(100L, stats.getTotalStudents());
        assertEquals(10L, stats.getTotalJobs());
        assertEquals(50L, stats.getTotalEligibilityChecks());
        assertEquals(30L, stats.getTotalEligible());
        assertEquals(20L, stats.getTotalIneligible());
        // Approval rate: 2 approved / (2 approved + 1 rejected) = 2/3 = 66.67%
        assertEquals(66.67, stats.getApprovalRate());
    }

    @Test
    void exportEligibilityDataAsCSV_ShouldReturnValidCSV() throws IOException {
        // Arrange
        when(securityContextService.getCurrentUserTenantId()).thenReturn(tenantId);

        User user = new User();
        user.setFirstName("John");
        user.setLastName("Doe");
        user.setEmail("john.doe@example.com");

        Company company = new Company();
        company.setName("Acme Corp");

        Job job = new Job();
        job.setTitle("Software Engineer");
        job.setCompany(company);

        StudentEligibility eligibility = new StudentEligibility();
        eligibility.setStudent(user);
        eligibility.setJob(job);
        eligibility.setEligible(true);
        eligibility.setEligibilityScore(85);
        eligibility.setStatus(StudentEligibility.EligibilityStatus.ELIGIBLE);

        when(studentEligibilityRepository.findByTenantId(tenantId)).thenReturn(Collections.singletonList(eligibility));

        // Act
        ByteArrayInputStream reportStream = eligibilityReportService.exportEligibilityDataAsCSV();

        // Assert
        assertNotNull(reportStream);
        byte[] content = reportStream.readAllBytes();
        String csvContent = new String(content);

        // Verify Header
        // "Student Name,Student Email,Job Title,Company,Eligible,Eligibility
        // Score,Status,Failed Criteria,Checked At"
        assert (csvContent.contains("Student Name"));

        // Verify Data
        assert (csvContent.contains("John Doe"));
        assert (csvContent.contains("john.doe@example.com"));
        assert (csvContent.contains("Software Engineer"));
        assert (csvContent.contains("Acme Corp"));
        assert (csvContent.contains("Yes")); // Eligible
        assert (csvContent.contains("85"));
    }
}
