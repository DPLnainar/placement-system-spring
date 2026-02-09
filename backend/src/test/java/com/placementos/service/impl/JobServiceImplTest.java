package com.placementos.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Company; // Added
import com.placementos.domain.entity.Department;
import com.placementos.domain.entity.Job;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.entity.User; // Import User
import com.placementos.domain.repository.CompanyRepository;
import com.placementos.domain.repository.DepartmentRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.TenantRepository;
// import com.placementos.security.service.SecurityContextService; // Unused
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals; // Added
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any; // Added
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@SuppressWarnings("null") // Fix UUID null safety warnings
class JobServiceImplTest {

    @Mock
    private JobRepository jobRepository;
    @Mock
    private CompanyRepository companyRepository;
    @Mock
    private TenantRepository tenantRepository;
    @Mock
    private StudentProfileRepository studentProfileRepository;
    @Mock
    private DepartmentRepository departmentRepository;
    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private JobServiceImpl jobService;

    private UUID studentId;
    private UUID jobId;
    private UUID deptId;
    private UUID tenantId;
    private StudentProfile student;
    private Job job;

    @BeforeEach
    void setUp() {
        studentId = UUID.randomUUID();
        jobId = UUID.randomUUID();
        deptId = UUID.randomUUID();
        tenantId = UUID.randomUUID();

        Department dept = new Department();
        dept.setId(deptId);
        dept.setName("Computer Science");

        User user = new User();
        user.setDepartment(dept);

        student = new StudentProfile();
        student.setUser(user);
        student.setDepartment(dept); // Fix: Set department directly on StudentProfile
        student.setCgpa(new BigDecimal("8.5"));
        student.setActiveBacklogs(0);
        student.setTenthPercentage(new BigDecimal("90.0"));
        student.setTwelfthPercentage(new BigDecimal("90.0"));
        student.setResumeS3Url("http://s3.aws.com/resume.pdf");

        job = new Job();
        job.setId(jobId);
        job.setMinCgpa(new BigDecimal("7.0"));
        job.setMaxBacklogs(0);
        job.setMinTenthPercentage(new BigDecimal("60.0"));
        job.setMinTwelfthPercentage(new BigDecimal("60.0"));
        job.setAllowedDeptIds(new UUID[] { deptId });

        TenantContext.setTenantId(tenantId); // Set context
    }

    @AfterEach
    void tearDown() {
        TenantContext.clear();
    }

    @Test
    void checkEligibility_WhenStudentMeetsAllCriteria_ShouldReturnTrue() {
        // Arrange
        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));

        // Act
        boolean result = jobService.checkEligibility(studentId, jobId);

        // Assert
        assertTrue(result);
    }

    @Test
    void checkEligibility_WhenStudentDepartmentNotAllowed_ShouldReturnFalse() {
        // Arrange
        Department otherDept = new Department();
        otherDept.setId(UUID.randomUUID());
        student.getUser().setDepartment(otherDept);
        student.setDepartment(otherDept); // Fix: Set department on StudentProfile too

        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));

        // Act
        boolean result = jobService.checkEligibility(studentId, jobId);

        // Assert
        assertFalse(result);
    }

    @Test
    void checkEligibility_WhenCgpaTooLow_ShouldReturnFalse() {
        // Arrange
        student.setCgpa(new BigDecimal("6.0")); // Job requires 7.0

        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));

        // Act
        boolean result = jobService.checkEligibility(studentId, jobId);

        // Assert
        assertFalse(result);
    }

    @Test
    void checkEligibility_WhenTooManyBacklogs_ShouldReturnFalse() {
        // Arrange
        student.setActiveBacklogs(1); // Job requires 0

        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));

        // Act
        boolean result = jobService.checkEligibility(studentId, jobId);

        // Assert
        assertFalse(result);
    }

    @Test
    void checkEligibility_WhenNoResume_ShouldReturnFalse() {
        // Arrange
        student.setResumeS3Url(null);

        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));

        // Act
        boolean result = jobService.checkEligibility(studentId, jobId);

        // Assert
        assertFalse(result);
    }

    @Test
    void checkEligibilityDetailed_ShouldReturnReasons_WhenIneligible() {
        // Arrange
        student.setCgpa(new BigDecimal("6.0")); // Job requires 7.0
        // student.setActiveBacklogs(1); // Job requires 0

        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));

        // Act
        var result = jobService.checkEligibilityDetailed(studentId, jobId);

        // Assert
        assertFalse(result.isEligible());
        assertFalse(result.getReasons().isEmpty());
        assertTrue(result.getReasons().get(0).contains("CGPA"));
    }

    @Test
    void getEligibleJobsForStudent_ShouldReturnOnlyEligibleJobs() {
        // Arrange
        Job eligibleJob = job; // Meets criteria (from setUp)

        Job ineligibleJob = new Job();
        ineligibleJob.setId(UUID.randomUUID());
        ineligibleJob.setMinCgpa(new BigDecimal("9.0")); // Student has 8.5
        ineligibleJob.setAllowedDeptIds(new UUID[] { deptId });
        ineligibleJob.setCompany(job.getCompany()); // Reuse company mock or null?
        // JobDTO mapping requires Company.
        Company company = new Company();
        company.setId(UUID.randomUUID());
        company.setName("Test Company");
        eligibleJob.setCompany(company);
        ineligibleJob.setCompany(company);

        // Fix ineligible job fields to avoid NPEs in mapToDTO if it gets there (it
        // shouldn't)
        ineligibleJob.setStatus(Job.JobStatus.ACTIVE);
        eligibleJob.setStatus(Job.JobStatus.ACTIVE);

        when(jobRepository.findByTenantIdAndIsActive(any(), any()))
                .thenReturn(java.util.Arrays.asList(eligibleJob, ineligibleJob));
        when(studentProfileRepository.findById(studentId)).thenReturn(Optional.of(student));
        when(jobRepository.findById(eligibleJob.getId())).thenReturn(Optional.of(eligibleJob));
        when(jobRepository.findById(ineligibleJob.getId())).thenReturn(Optional.of(ineligibleJob));

        // Act
        var result = jobService.getEligibleJobsForStudent(studentId);

        // Assert
        assertEquals(1, result.size());
        assertEquals(eligibleJob.getId(), result.get(0).getId());
    }
}
