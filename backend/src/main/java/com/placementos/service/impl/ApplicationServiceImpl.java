package com.placementos.service.impl;

import com.placementos.api.dto.ApplicationDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.core.security.SecurityUtil;
import com.placementos.domain.entity.Application;
import com.placementos.domain.entity.ApplicationStatus;
import com.placementos.domain.entity.Job;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.entity.Tenant;
import com.placementos.domain.entity.User;
import com.placementos.domain.repository.ApplicationRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.TenantRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.IApplicationService;
import com.placementos.service.IJobService;
import com.placementos.service.ISystemSettingService;
import com.placementos.service.IEmailService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.apache.poi.ss.usermodel.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
@SuppressWarnings("null")
public class ApplicationServiceImpl implements IApplicationService {

    private static final Logger log = LoggerFactory.getLogger(ApplicationServiceImpl.class);

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final IJobService jobService;
    private final ISystemSettingService systemSettingService;
    private final ObjectMapper objectMapper;
    private final IEmailService emailService;

    public ApplicationServiceImpl(
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            TenantRepository tenantRepository,
            StudentProfileRepository studentProfileRepository,
            IJobService jobService,
            ISystemSettingService systemSettingService,
            ObjectMapper objectMapper,
            IEmailService emailService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.jobService = jobService;
        this.systemSettingService = systemSettingService;
        this.objectMapper = objectMapper;
        this.emailService = emailService;
    }

    @Override
    public ApplicationDTO applyForJob(UUID jobId) {
        UUID tenantId = TenantContext.getTenantId();

        String email = SecurityUtil.getCurrentUsername();
        if (email == null) {
            throw new RuntimeException("Authentication required");
        }

        log.info("User {} applying for job {} in tenant {}", email, jobId, tenantId);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findByIdAndTenant_Id(jobId, tenantId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // Check if already applied
        if (applicationRepository.existsByStudentIdAndJobId(user.getId(), jobId)) {
            throw new RuntimeException("Already applied for this job");
        }

        // Check eligibility
        StudentProfile profile = studentProfileRepository.findByUserIdAndTenantId(user.getId(), tenantId)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // 1. Verification Check (CRITICAL)
        if (profile.getVerificationStatus() != com.placementos.domain.entity.enums.VerificationStatus.VERIFIED) {
            throw new RuntimeException("Account must be verified by a moderator before applying for jobs");
        }

        // 2. One-Offer Policy (Task 3.4)
        var policySetting = systemSettingService.getSetting("ONE_OFFER_POLICY_ENABLED");
        if (policySetting != null && "true".equalsIgnoreCase(policySetting.getSettingValue())) {
            boolean hasOffer = applicationRepository.existsByStudentIdAndStatusIn(user.getId(),
                    List.of(ApplicationStatus.OFFERED, ApplicationStatus.ACCEPTED));
            if (hasOffer) {
                throw new RuntimeException(
                        "One-Offer Policy: You have already received/accepted an offer and cannot apply for more jobs.");
            }
        }

        if (!jobService.checkEligibility(profile.getId(), jobId)) {
            throw new RuntimeException("You are not eligible for this job");
        }

        Tenant tenant = tenantRepository.findById(tenantId).get();

        Application application = Application.builder()
                .job(job)
                .student(user)
                .tenant(tenant)
                .status(ApplicationStatus.APPLIED)
                .build();

        application = applicationRepository.save(application);
        updateHistoryLog(application, ApplicationStatus.APPLIED, "Initial application submitted");
        return mapToDTO(application);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationDTO> getApplicationsForJob(UUID jobId, Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        return applicationRepository.findByJob_IdAndTenant_IdOrderByAppliedAtDesc(jobId, tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationDTO> getApplicationsForStudent(UUID studentId, Pageable pageable) {
        return applicationRepository.findByStudentId(studentId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApplicationDTO> getAllApplications(Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        return applicationRepository.findByTenant_IdOrderByAppliedAtDesc(tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    public void updateApplicationStatus(UUID applicationId, ApplicationStatus status, String remarks) {
        UUID tenantId = TenantContext.getTenantId();
        Application application = applicationRepository.findByIdAndTenant_Id(applicationId, tenantId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(status);
        if (status == ApplicationStatus.REJECTED) {
            application.setRejectionReason(remarks);
        }

        updateHistoryLog(application, status, remarks);
        applicationRepository.save(application);
        sendNotification(application, status);
        log.info("Application {} status updated to {}", applicationId, status);
    }

    @Override
    public void respondToOffer(UUID applicationId, ApplicationStatus status) {
        UUID tenantId = TenantContext.getTenantId();
        String currentEmail = SecurityUtil.getCurrentUsername();

        Application application = applicationRepository.findByIdAndTenant_Id(applicationId, tenantId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        // Security check: Only the student who applied can respond
        if (!application.getStudent().getEmail().equals(currentEmail)) {
            throw new RuntimeException("Unauthorized: You can only respond to your own applications");
        }

        // Status check: Must be in OFFERED status to respond
        if (application.getStatus() != ApplicationStatus.OFFERED) {
            throw new RuntimeException("Invalid operation: Application is not in OFFERED status");
        }

        // Logic check: Only ACCEPTED or DECLINED allowed
        if (status != ApplicationStatus.ACCEPTED && status != ApplicationStatus.DECLINED) {
            throw new RuntimeException("Invalid response status: Must be ACCEPTED or DECLINED");
        }

        application.setStatus(status);
        updateHistoryLog(application, status, "Student responded to offer: " + status);
        applicationRepository.save(application);

        // One-Offer Policy Enforcement (Task 3.4)
        if (status == ApplicationStatus.ACCEPTED) {
            enforceOneOfferPolicy(application.getStudent().getId(), application.getId());
        }

        log.info("Student {} {} the offer for job {}", currentEmail, status, application.getJob().getId());
    }

    private void enforceOneOfferPolicy(UUID studentId, UUID acceptedApplicationId) {
        var policySetting = systemSettingService.getSetting("ONE_OFFER_POLICY_ENABLED");
        if (policySetting != null && "true".equalsIgnoreCase(policySetting.getSettingValue())) {
            log.info("Enforcing One-Offer Policy for student {}. Withdrawing other applications.", studentId);

            // Find all other pending/applied/shortlisted applications
            List<ApplicationStatus> activeStatuses = List.of(
                    ApplicationStatus.APPLIED,
                    ApplicationStatus.SHORTLISTED,
                    ApplicationStatus.INTERVIEW_SCHEDULED,
                    ApplicationStatus.OFFERED);

            Page<Application> otherApplications = applicationRepository.findByStudentId(studentId, Pageable.unpaged());

            otherApplications.getContent().stream()
                    .filter(a -> !a.getId().equals(acceptedApplicationId))
                    .filter(a -> activeStatuses.contains(a.getStatus()))
                    .forEach(a -> {
                        log.debug("Withdrawing application {} for job {} due to One-Offer Policy", a.getId(),
                                a.getJob().getId());
                        // We can either delete or set to a new status like 'WITHDRAWN'
                        // For now, let's use REJECTED with a specific remark if DECLINED/WITHDRAWN
                        // isn't used
                        a.setStatus(ApplicationStatus.DECLINED); // Using DECLINED as "withdrawn by policy"
                        updateHistoryLog(a, ApplicationStatus.DECLINED,
                                "Withdrawn automatically due to One-Offer Policy (another offer accepted)");
                        applicationRepository.save(a);
                    });
        }
    }

    @Override
    public Map<String, Object> processBulkResults(UUID jobId, MultipartFile file, ApplicationStatus status) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Processing bulk results for job {} in tenant {}. Target Status: {}", jobId, tenantId, status);

        Job job = jobRepository.findByIdAndTenant_Id(jobId, tenantId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        List<String> emails = parseEmailsFromFile(file);
        int success = 0;
        int failed = 0;
        List<String> errors = new ArrayList<>();

        for (String email : emails) {
            try {
                User student = userRepository.findByEmailAndTenantId(email.trim(), tenantId)
                        .orElseThrow(() -> new RuntimeException("Student with email " + email + " not found"));

                Application application = applicationRepository
                        .findByJob_IdAndTenant_IdOrderByAppliedAtDesc(jobId, tenantId, Pageable.unpaged())
                        .getContent().stream()
                        .filter(a -> a.getStudent().getId().equals(student.getId()))
                        .findFirst()
                        .orElse(null);

                if (application == null) {
                    // Force create application if student didn't apply?
                    // PRD says "Map names/emails to User IDs. Update application statuses."
                    // Better to create one if it doesn't exist for the "Acceptance" flow
                    application = Application.builder()
                            .job(job)
                            .student(student)
                            .tenant(job.getTenant())
                            .status(status)
                            .build();
                } else {
                    application.setStatus(status);
                }

                applicationRepository.save(application);
                updateHistoryLog(application, status, "Status updated via bulk result processing");
                sendNotification(application, status);
                success++;
            } catch (Exception e) {
                failed++;
                errors.add(e.getMessage());
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("total", emails.size());
        result.put("success", success);
        result.put("failed", failed);
        result.put("errors", errors);
        return result;
    }

    private List<String> parseEmailsFromFile(MultipartFile file) {
        List<String> emails = new ArrayList<>();
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            for (Row row : sheet) {
                Cell cell = row.getCell(0); // Assume email is in first column
                if (cell != null && cell.getCellType() == CellType.STRING) {
                    String val = cell.getStringCellValue();
                    if (val.contains("@"))
                        emails.add(val.trim());
                }
            }
        } catch (Exception e) {
            log.error("Failed to parse result file", e);
            throw new RuntimeException("Failed to parse result file");
        }
        return emails;
    }

    /**
     * Appends a status change event to the application's history log (jsonb).
     */
    private void updateHistoryLog(Application application, ApplicationStatus status, String remarks) {
        try {
            String currentLog = application.getHistoryLog();
            ArrayNode historyArray;

            if (currentLog == null || currentLog.isEmpty() || currentLog.equals("[]")) {
                historyArray = objectMapper.createArrayNode();
            } else {
                historyArray = (ArrayNode) objectMapper.readTree(currentLog);
            }

            ObjectNode event = objectMapper.createObjectNode();
            event.put("status", status.name());
            event.put("timestamp", LocalDateTime.now().toString());
            event.put("updatedBy",
                    SecurityUtil.getCurrentUsername() != null ? SecurityUtil.getCurrentUsername() : "SYSTEM");
            event.put("remarks", remarks != null ? remarks : "");

            historyArray.add(event);
            application.setHistoryLog(objectMapper.writeValueAsString(historyArray));
        } catch (Exception e) {
            log.warn("Failed to update history log for application {}: {}", application.getId(), e.getMessage());
        }
    }

    private void sendNotification(Application application, ApplicationStatus status) {
        String to = application.getStudent().getEmail();
        String jobTitle = application.getJob().getTitle();
        String subject = "Placement Update: " + jobTitle;
        String body = String.format(
                "Hello %s,\n\nYour application status for '%s' has been updated to: %s.\n\n" +
                        "Remarks: %s\n\nPlease check the portal for more details.\n\nRegards,\nPlacement Cell",
                application.getStudent().getFirstName(), jobTitle, status,
                application.getRejectionReason() != null ? application.getRejectionReason() : "No additional remarks.");

        emailService.sendEmail(to, subject, body);
    }

    private ApplicationDTO mapToDTO(Application application) {
        return ApplicationDTO.builder()
                .id(application.getId())
                .jobId(application.getJob().getId())
                .jobRole(application.getJob().getRole())
                .companyName(application.getJob().getCompany().getName())
                .studentId(application.getStudent().getId())
                .studentName(application.getStudent().getFirstName() + " " + application.getStudent().getLastName())
                .studentEmail(application.getStudent().getEmail())
                .status(application.getStatus())
                .appliedAt(application.getAppliedAt())
                .build();
    }
}
