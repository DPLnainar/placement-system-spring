package com.placementos.service.impl;

import com.placementos.api.dto.JobCreateRequestDTO;
import com.placementos.api.dto.JobDTO;
import com.placementos.api.dto.JobUpdateRequestDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.core.security.SecurityUtil;
import com.placementos.domain.entity.Company;
import com.placementos.domain.entity.Department;
import com.placementos.domain.entity.Job;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.entity.Tenant;
import com.placementos.domain.repository.CompanyRepository;
import com.placementos.domain.repository.DepartmentRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.TenantRepository;
import com.placementos.service.IJobService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.placementos.api.dto.StudentJobEligibilityDTO;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class JobServiceImpl implements IJobService {

    private static final Logger log = LoggerFactory.getLogger(JobServiceImpl.class);

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final TenantRepository tenantRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final ObjectMapper objectMapper;

    public JobServiceImpl(
            JobRepository jobRepository,
            CompanyRepository companyRepository,
            TenantRepository tenantRepository,
            StudentProfileRepository studentProfileRepository,
            DepartmentRepository departmentRepository,
            ObjectMapper objectMapper) {
        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
        this.tenantRepository = tenantRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.departmentRepository = departmentRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public JobDTO createJob(JobCreateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Creating job for company {} in tenant {}", request.getCompanyId(), tenantId);

        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Company company = null;
        if (request.getCompanyId() != null) {
            company = companyRepository.findByIdAndTenantId(request.getCompanyId(), tenantId)
                    .orElseThrow(() -> new RuntimeException("Company not found in this tenant"));
        } else if (request.getCompanyName() != null && !request.getCompanyName().trim().isEmpty()) {
            String companyName = request.getCompanyName().trim();
            company = companyRepository.findByNameAndTenantId(companyName, tenantId)
                    .orElseGet(() -> {
                        log.info("Creating new company: {} for tenant {}", companyName, tenantId);
                        Company newCompany = Company.builder()
                                .name(companyName)
                                .tenantId(tenantId)
                                .code(companyName.toUpperCase().replaceAll("\\s+", "_")) // Default code
                                .contactEmail("admin@" + companyName.toLowerCase().replaceAll("\\s+", "") + ".com") // Placeholder
                                .status(Company.CompanyStatus.ACTIVE)
                                .isActive(true)
                                .isVerified(true)
                                .build();
                        return companyRepository.save(newCompany);
                    });
        }

        if (company == null) {
            throw new RuntimeException("Company information is required");
        }

        List<UUID> allowedDeptIds = request.getAllowedDeptIds();
        if (request.getManualDepartments() != null && !request.getManualDepartments().isEmpty()) {
            if (allowedDeptIds == null) {
                allowedDeptIds = new java.util.ArrayList<>();
            } else {
                allowedDeptIds = new java.util.ArrayList<>(allowedDeptIds);
            }
            for (String deptName : request.getManualDepartments()) {
                if (deptName == null || deptName.trim().isEmpty())
                    continue;
                String name = deptName.trim();
                Department dept = departmentRepository.findByNameAndTenantId(name, tenantId)
                        .orElseGet(() -> {
                            log.info("Creating new department: {} for tenant {}", name, tenantId);
                            Department newDept = new Department();
                            newDept.setName(name);
                            newDept.setTenantId(tenantId);
                            newDept.setIsActive(true);
                            return departmentRepository.save(newDept);
                        });
                if (!allowedDeptIds.contains(dept.getId())) {
                    allowedDeptIds.add(dept.getId());
                }
            }
        }

        Job job = Job.builder()
                .tenant(tenant)
                .company(company)
                .role(request.getRole())
                .title(request.getRole())
                .ctc(request.getCtc())
                .salaryUnit(request.getSalaryUnit())
                .jobDescription(request.getJobDescription())
                .location(request.getLocation())
                .jobCategory(request.getJobCategory())
                .minCgpa(request.getMinCgpa())
                .maxBacklogs(request.getMaxBacklogs())
                .minTenthPercentage(request.getMinTenthPercentage())
                .minTwelfthPercentage(request.getMinTwelfthPercentage())
                .minDiplomaPercentage(request.getMinDiplomaPercentage())
                .allowedDeptIds(
                        allowedDeptIds != null ? allowedDeptIds.toArray(new UUID[0]) : null)
                .requiredSkills(request.getRequiredSkills())
                .applicationDeadline(request.getApplicationDeadline())
                .interviewDate(request.getInterviewDate())
                .openings(request.getOpenings())
                .stipend(request.getStipend())
                .internshipDuration(request.getInternshipDuration())
                .hiringWorkflow(request.getHiringWorkflow())
                .departmentWiseCriteria(request.getDepartmentWiseCriteria())
                .eligibleGraduationYear(request.getEligibleGraduationYear())
                .status(Job.JobStatus.ACTIVE)
                .isActive(true)
                .build();

        if (SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
            UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
            if (modDeptId != null) {
                log.info("Moderator job creation: Restricting allowedDeptIds to {}", modDeptId);
                job.setAllowedDeptIds(new UUID[] { modDeptId });
            }
        }

        job = jobRepository.save(job);
        return mapToDTO(job);
    }

    @Override
    public JobDTO updateJob(UUID jobId, JobUpdateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        Job job = jobRepository.findByIdAndTenant_Id(jobId, tenantId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (request.getRole() != null)
            job.setRole(request.getRole());
        if (request.getCtc() != null)
            job.setCtc(request.getCtc());
        if (request.getSalaryUnit() != null)
            job.setSalaryUnit(request.getSalaryUnit());
        if (request.getJobDescription() != null)
            job.setJobDescription(request.getJobDescription());
        if (request.getLocation() != null)
            job.setLocation(request.getLocation());
        if (request.getJobCategory() != null)
            job.setJobCategory(request.getJobCategory());
        if (request.getMinCgpa() != null)
            job.setMinCgpa(request.getMinCgpa());
        if (request.getMaxBacklogs() != null)
            job.setMaxBacklogs(request.getMaxBacklogs());
        if (request.getMinTenthPercentage() != null)
            job.setMinTenthPercentage(request.getMinTenthPercentage());
        if (request.getMinTwelfthPercentage() != null)
            job.setMinTwelfthPercentage(request.getMinTwelfthPercentage());
        if (request.getMinDiplomaPercentage() != null)
            job.setMinDiplomaPercentage(request.getMinDiplomaPercentage());
        if (request.getAllowedDeptIds() != null)
            job.setAllowedDeptIds(request.getAllowedDeptIds().toArray(new UUID[0]));
        if (request.getRequiredSkills() != null)
            job.setRequiredSkills(request.getRequiredSkills());
        if (request.getApplicationDeadline() != null)
            job.setApplicationDeadline(request.getApplicationDeadline());
        if (request.getInterviewDate() != null)
            job.setInterviewDate(request.getInterviewDate());
        if (request.getOpenings() != null)
            job.setOpenings(request.getOpenings());
        if (request.getStatus() != null)
            job.setStatus(Job.JobStatus.valueOf(request.getStatus().toUpperCase()));
        if (request.getStipend() != null)
            job.setStipend(request.getStipend());
        if (request.getInternshipDuration() != null)
            job.setInternshipDuration(request.getInternshipDuration());
        if (request.getHiringWorkflow() != null)
            job.setHiringWorkflow(request.getHiringWorkflow());
        if (request.getDepartmentWiseCriteria() != null)
            job.setDepartmentWiseCriteria(request.getDepartmentWiseCriteria());
        if (request.getEligibleGraduationYear() != null)
            job.setEligibleGraduationYear(request.getEligibleGraduationYear());

        job = jobRepository.save(job);
        return mapToDTO(job);
    }

    @Override
    @Transactional(readOnly = true)
    public JobDTO getJobById(UUID jobId) {
        UUID tenantId = TenantContext.getTenantId();
        Job job = jobRepository.findByIdAndTenant_Id(jobId, tenantId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        return mapToDTO(job);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobDTO> getAllJobs(Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();

        if (SecurityUtil.hasAnyAuthority("ROLE_MODERATOR", "ROLE_STUDENT")) {
            UUID deptId = SecurityUtil.getCurrentUserDepartmentId();
            if (deptId != null) {
                log.info("Filtering all jobs for department: {}", deptId);
                return jobRepository.findVisibleToDepartment(tenantId, deptId, pageable)
                        .map(this::mapToDTO);
            }
        }

        return jobRepository.findByTenant_IdOrderByCreatedAtDesc(tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobDTO> getJobsByCompany(UUID companyId, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        return jobRepository.findByCompanyIdAndTenantId(companyId, tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<JobDTO> getActiveJobs(Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();

        if (SecurityUtil.hasAnyAuthority("ROLE_MODERATOR", "ROLE_STUDENT")) {
            UUID deptId = SecurityUtil.getCurrentUserDepartmentId();
            if (deptId != null) {
                log.info("Filtering active jobs for department: {}", deptId);
                return jobRepository.findActiveVisibleToDepartment(tenantId, deptId, pageable)
                        .map(this::mapToDTO);
            }
        }

        return jobRepository.findByStatusAndTenantIdAndIsActive(Job.JobStatus.ACTIVE, tenantId, true, pageable)
                .map(this::mapToDTO);
    }

    @Override
    public void deleteJob(UUID jobId) {
        UUID tenantId = TenantContext.getTenantId();
        Job job = jobRepository.findByIdAndTenant_Id(jobId, tenantId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        job.setIsActive(false);
        job.setStatus(Job.JobStatus.CLOSED);
        jobRepository.save(job);
    }

    @Override
    public void updateJobStatus(UUID jobId, String status) {
        UUID tenantId = TenantContext.getTenantId();
        Job job = jobRepository.findByIdAndTenant_Id(jobId, tenantId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        job.setStatus(Job.JobStatus.valueOf(status.toUpperCase()));
        jobRepository.save(job);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean checkEligibility(UUID studentId, UUID jobId) {
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // 1. Check Department
        if (job.getAllowedDeptIds() != null && job.getAllowedDeptIds().length > 0) {
            UUID studentDeptId = student.getDepartment().getId();
            boolean deptAllowed = Arrays.stream(job.getAllowedDeptIds())
                    .anyMatch(id -> id.equals(studentDeptId));
            if (!deptAllowed)
                return false;
        }

        // 2. Check CGPA
        if (job.getMinCgpa() != null && student.getCgpa() != null) {
            if (student.getCgpa().compareTo(job.getMinCgpa()) < 0)
                return false;
        }

        // 3. Check Backlogs
        if (job.getMaxBacklogs() != null && student.getActiveBacklogs() != null) {
            if (student.getActiveBacklogs() > job.getMaxBacklogs())
                return false;
        }

        // 4. Check School Percentages
        if (job.getMinTenthPercentage() != null && student.getTenthPercentage() != null) {
            if (student.getTenthPercentage().compareTo(job.getMinTenthPercentage()) < 0)
                return false;
        }
        if (job.getMinTwelfthPercentage() != null && student.getTwelfthPercentage() != null) {
            if (student.getTwelfthPercentage().compareTo(job.getMinTwelfthPercentage()) < 0)
                return false;
        }
        if (job.getMinDiplomaPercentage() != null && student.getDiplomaPercentage() != null) {
            if (student.getDiplomaPercentage().compareTo(job.getMinDiplomaPercentage()) < 0)
                return false;
        }

        // 5. Check Graduation Year
        if (job.getEligibleGraduationYear() != null && student.getGraduationYear() != null) {
            if (!job.getEligibleGraduationYear().equals(student.getGraduationYear()))
                return false;
        }

        // 6. Check Department-wise specific criteria
        if (job.getDepartmentWiseCriteria() != null && !job.getDepartmentWiseCriteria().isEmpty()) {
            try {
                JsonNode root = objectMapper.readTree(job.getDepartmentWiseCriteria());
                String deptId = student.getDepartment().getId().toString();
                if (root.has(deptId)) {
                    JsonNode criteria = root.get(deptId);
                    if (criteria.has("minCgpa") && student.getCgpa() != null) {
                        if (student.getCgpa().compareTo(new java.math.BigDecimal(criteria.get("minCgpa").asText())) < 0)
                            return false;
                    }
                    if (criteria.has("minTenthPercentage") && student.getTenthPercentage() != null) {
                        if (student.getTenthPercentage()
                                .compareTo(new java.math.BigDecimal(criteria.get("minTenthPercentage").asText())) < 0)
                            return false;
                    }
                    if (criteria.has("minTwelfthPercentage") && student.getTwelfthPercentage() != null) {
                        if (student.getTwelfthPercentage()
                                .compareTo(new java.math.BigDecimal(criteria.get("minTwelfthPercentage").asText())) < 0)
                            return false;
                    }
                }
            } catch (Exception e) {
                log.error("Failed to parse department wise criteria for job {}: {}", jobId, e.getMessage());
            }
        }

        // 7. Check if Resume is uploaded
        if (student.getResumeS3Url() == null || student.getResumeS3Url().isEmpty()) {
            return false;
        }

        return true;
    }

    @Override
    @Transactional(readOnly = true)
    public StudentJobEligibilityDTO checkEligibilityDetailed(UUID studentId, UUID jobId) {
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        List<String> reasons = new java.util.ArrayList<>();

        // 1. Check Department
        if (job.getAllowedDeptIds() != null && job.getAllowedDeptIds().length > 0) {
            UUID studentDeptId = student.getDepartment().getId();
            boolean deptAllowed = Arrays.stream(job.getAllowedDeptIds())
                    .anyMatch(id -> id.equals(studentDeptId));
            if (!deptAllowed) {
                reasons.add(
                        "Your department (" + student.getDepartment().getName() + ") is not eligible for this role.");
            }
        }

        // 2. Check CGPA
        if (job.getMinCgpa() != null && student.getCgpa() != null) {
            if (student.getCgpa().compareTo(job.getMinCgpa()) < 0) {
                reasons.add("Your CGPA (" + student.getCgpa() + ") is below the required minimum of " + job.getMinCgpa()
                        + ".");
            }
        }

        // 3. Check Backlogs
        if (job.getMaxBacklogs() != null && student.getActiveBacklogs() != null) {
            if (student.getActiveBacklogs() > job.getMaxBacklogs()) {
                reasons.add("You have " + student.getActiveBacklogs()
                        + " active backlogs, which exceeds the maximum allowed of " + job.getMaxBacklogs() + ".");
            }
        }

        // 4. Check School Percentages
        if (job.getMinTenthPercentage() != null && student.getTenthPercentage() != null) {
            if (student.getTenthPercentage().compareTo(job.getMinTenthPercentage()) < 0) {
                reasons.add("Your 10th percentage (" + student.getTenthPercentage() + "%) is below the requirement of "
                        + job.getMinTenthPercentage() + "%.");
            }
        }
        if (job.getMinTwelfthPercentage() != null && student.getTwelfthPercentage() != null) {
            if (student.getTwelfthPercentage().compareTo(job.getMinTwelfthPercentage()) < 0) {
                reasons.add("Your 12th percentage (" + student.getTwelfthPercentage()
                        + "%) is below the requirement of " + job.getMinTwelfthPercentage() + "%.");
            }
        }
        if (job.getMinDiplomaPercentage() != null && student.getDiplomaPercentage() != null) {
            if (student.getDiplomaPercentage().compareTo(job.getMinDiplomaPercentage()) < 0) {
                reasons.add("Your Diploma percentage (" + student.getDiplomaPercentage()
                        + "%) is below the requirement of " + job.getMinDiplomaPercentage() + "%.");
            }
        }

        // 5. Check Graduation Year
        if (job.getEligibleGraduationYear() != null && student.getGraduationYear() != null) {
            if (!job.getEligibleGraduationYear().equals(student.getGraduationYear())) {
                reasons.add("Only students from the " + job.getEligibleGraduationYear()
                        + " batch are eligible for this role. Your graduation year is " + student.getGraduationYear()
                        + ".");
            }
        }

        // 6. Check Department-wise specific criteria
        if (job.getDepartmentWiseCriteria() != null && !job.getDepartmentWiseCriteria().isEmpty()) {
            try {
                JsonNode root = objectMapper.readTree(job.getDepartmentWiseCriteria());
                String deptId = student.getDepartment().getId().toString();
                if (root.has(deptId)) {
                    JsonNode criteria = root.get(deptId);
                    if (criteria.has("minCgpa") && student.getCgpa() != null) {
                        BigDecimal deptMinCgpa = new BigDecimal(criteria.get("minCgpa").asText());
                        if (student.getCgpa().compareTo(deptMinCgpa) < 0)
                            reasons.add("Your CGPA (" + student.getCgpa()
                                    + ") is below the departmental requirement of " + deptMinCgpa + ".");
                    }
                    if (criteria.has("minTenthPercentage") && student.getTenthPercentage() != null) {
                        BigDecimal deptMinTenth = new BigDecimal(criteria.get("minTenthPercentage").asText());
                        if (student.getTenthPercentage().compareTo(deptMinTenth) < 0)
                            reasons.add("Your 10th percentage (" + student.getTenthPercentage()
                                    + "%) is below the departmental requirement of " + deptMinTenth + "%.");
                    }
                    if (criteria.has("minTwelfthPercentage") && student.getTwelfthPercentage() != null) {
                        BigDecimal deptMinTwelfth = new BigDecimal(criteria.get("minTwelfthPercentage").asText());
                        if (student.getTwelfthPercentage().compareTo(deptMinTwelfth) < 0)
                            reasons.add("Your 12th percentage (" + student.getTwelfthPercentage()
                                    + "%) is below the departmental requirement of " + deptMinTwelfth + "%.");
                    }
                }
            } catch (Exception e) {
                log.error(
                        "Failed to parse department wise criteria for detailed eligibility of student {} for job {}: {}",
                        studentId, jobId, e.getMessage());
            }
        }

        // 7. Check if Resume is uploaded
        if (student.getResumeS3Url() == null || student.getResumeS3Url().isEmpty()) {
            reasons.add("You must upload a resume to apply for jobs.");
        }

        return StudentJobEligibilityDTO.builder()
                .jobId(jobId)
                .eligible(reasons.isEmpty())
                .reasons(reasons)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobDTO> getEligibleJobsForStudent(UUID studentId) {
        UUID tenantId = TenantContext.getTenantId();
        List<Job> activeJobs = jobRepository.findByTenantIdAndIsActive(tenantId, true);

        return activeJobs.stream()
                .filter(job -> checkEligibility(studentId, job.getId()))
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public long countEligibleStudents(JobCreateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        List<StudentProfile> students = studentProfileRepository.findByTenantId(tenantId);

        return students.stream()
                .filter(student -> {
                    // 1. Check Department
                    if (request.getAllowedDeptIds() != null && !request.getAllowedDeptIds().isEmpty()) {
                        UUID studentDeptId = student.getDepartment().getId();
                        boolean deptAllowed = request.getAllowedDeptIds().stream()
                                .anyMatch(id -> id.equals(studentDeptId));
                        if (!deptAllowed)
                            return false;
                    }

                    // 2. Check CGPA
                    if (request.getMinCgpa() != null && student.getCgpa() != null) {
                        if (student.getCgpa().compareTo(request.getMinCgpa()) < 0)
                            return false;
                    }

                    // 3. Check Backlogs
                    if (request.getMaxBacklogs() != null && student.getActiveBacklogs() != null) {
                        if (student.getActiveBacklogs() > request.getMaxBacklogs())
                            return false;
                    }

                    // 4. Check School Percentages
                    if (request.getMinTenthPercentage() != null && student.getTenthPercentage() != null) {
                        if (student.getTenthPercentage().compareTo(request.getMinTenthPercentage()) < 0)
                            return false;
                    }
                    if (request.getMinTwelfthPercentage() != null && student.getTwelfthPercentage() != null) {
                        if (student.getTwelfthPercentage().compareTo(request.getMinTwelfthPercentage()) < 0)
                            return false;
                    }
                    if (request.getMinDiplomaPercentage() != null && student.getDiplomaPercentage() != null) {
                        if (student.getDiplomaPercentage().compareTo(request.getMinDiplomaPercentage()) < 0)
                            return false;
                    }

                    // 5. Check Graduation Year
                    if (request.getEligibleGraduationYear() != null && student.getGraduationYear() != null) {
                        if (!request.getEligibleGraduationYear().equals(student.getGraduationYear()))
                            return false;
                    }

                    return true;
                })
                .count();
    }

    private JobDTO mapToDTO(Job job) {
        return JobDTO.builder()
                .id(job.getId())
                .companyId(job.getCompany().getId())
                .company(job.getCompany().getName())
                .role(job.getRole())
                .ctc(job.getCtc())
                .minCgpa(job.getMinCgpa())
                .maxBacklogs(job.getMaxBacklogs())
                .minTenthPercentage(job.getMinTenthPercentage())
                .minTwelfthPercentage(job.getMinTwelfthPercentage())
                .minDiplomaPercentage(job.getMinDiplomaPercentage())
                .allowedDeptIds(job.getAllowedDeptIds() != null
                        ? new java.util.HashSet<>(Arrays.asList(job.getAllowedDeptIds()))
                        : null)
                .applicationDeadlineTime(job.getApplicationDeadline())
                .interviewDate(job.getInterviewDate())
                .location(job.getLocation())
                .jobCategory(job.getJobCategory())
                .jobDescription(job.getJobDescription())
                .salaryUnit(job.getSalaryUnit())
                .stipend(job.getStipend())
                .internshipDuration(job.getInternshipDuration())
                .hiringWorkflow(job.getHiringWorkflow())
                .departmentWiseCriteria(job.getDepartmentWiseCriteria())
                .openings(job.getOpenings())
                .requiredSkills(job.getRequiredSkills())
                .status(job.getStatus().name())
                .isActive(job.getIsActive())
                .eligibleGraduationYear(job.getEligibleGraduationYear())
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .build();
    }
}
