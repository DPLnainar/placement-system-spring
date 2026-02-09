package com.placementos.service.impl;

import com.placementos.api.dto.*;
import com.placementos.domain.entity.StudentEligibility;
import com.placementos.domain.entity.enums.AppealStatus;
import com.placementos.domain.repository.*;
import com.placementos.security.service.SecurityContextService;
import com.placementos.service.IEligibilityReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EligibilityReportServiceImpl implements IEligibilityReportService {

        private final StudentEligibilityRepository studentEligibilityRepository;
        private final EligibilityAppealRepository eligibilityAppealRepository;
        private final StudentProfileRepository studentProfileRepository;
        private final JobRepository jobRepository;
        private final SecurityContextService securityContextService;

        @Override
        public EligibilityStatistics getEligibilityStatistics() {
                UUID tenantId = securityContextService.getCurrentUserTenantId();

                // Get counts
                Long totalStudents = studentProfileRepository.countByTenantId(tenantId);
                Long totalJobs = jobRepository.countByTenant_Id(tenantId);
                Long totalEligibilityChecks = studentEligibilityRepository.countByTenantId(tenantId);
                Long totalEligible = studentEligibilityRepository.countByTenantAndStatus(tenantId,
                                StudentEligibility.EligibilityStatus.ELIGIBLE);
                Long totalIneligible = studentEligibilityRepository.countByTenantAndStatus(tenantId,
                                StudentEligibility.EligibilityStatus.INELIGIBLE);

                // Calculate average eligibility score
                Double avgScore = studentEligibilityRepository.findByTenantId(tenantId, Pageable.unpaged()).stream()
                                .mapToDouble(se -> se.getEligibilityScore() != null ? se.getEligibilityScore() : 0.0)
                                .average()
                                .orElse(0.0);

                // Get appeal statistics
                Long totalAppeals = eligibilityAppealRepository.count(); // Approximate
                Long pendingAppeals = eligibilityAppealRepository.countByTenantIdAndStatus(tenantId,
                                AppealStatus.PENDING);
                Long approvedAppeals = eligibilityAppealRepository.countByTenantIdAndStatus(tenantId,
                                AppealStatus.APPROVED);
                Long rejectedAppeals = eligibilityAppealRepository.countByTenantIdAndStatus(tenantId,
                                AppealStatus.REJECTED);

                // Calculate approval rate
                Double approvalRate = 0.0;
                long totalReviewed = approvedAppeals + rejectedAppeals;
                if (totalReviewed > 0) {
                        approvalRate = (approvedAppeals.doubleValue() / totalReviewed) * 100;
                }

                return EligibilityStatistics.builder()
                                .totalStudents(totalStudents)
                                .totalJobs(totalJobs)
                                .totalEligibilityChecks(totalEligibilityChecks)
                                .totalEligible(totalEligible)
                                .totalIneligible(totalIneligible)
                                .avgEligibilityScore(Math.round(avgScore * 100.0) / 100.0)
                                .totalAppeals(totalAppeals)
                                .pendingAppeals(pendingAppeals)
                                .approvedAppeals(approvedAppeals)
                                .rejectedAppeals(rejectedAppeals)
                                .approvalRate(Math.round(approvalRate * 100.0) / 100.0)
                                .build();
        }

        @Override
        @Transactional(readOnly = true)
        @SuppressWarnings("null") // Fix IDE warning
        public Page<JobEligibilityAnalytics> getJobAnalytics(Pageable pageable) {
                UUID tenantId = securityContextService.getCurrentUserTenantId();

                Page<com.placementos.domain.entity.Job> jobs = jobRepository.findByTenantId(tenantId, pageable);

                List<JobEligibilityAnalytics> analytics = jobs.getContent().stream()
                                .map(job -> {
                                        Long eligibleCount = studentEligibilityRepository
                                                        .countByJobIdAndStatus(job.getId(),
                                                                        StudentEligibility.EligibilityStatus.ELIGIBLE);
                                        Long ineligibleCount = studentEligibilityRepository
                                                        .countByJobIdAndStatus(job.getId(),
                                                                        StudentEligibility.EligibilityStatus.INELIGIBLE);

                                        Double avgScore = studentEligibilityRepository.findByJobId(job.getId()).stream()
                                                        .mapToDouble(se -> se.getEligibilityScore() != null
                                                                        ? se.getEligibilityScore()
                                                                        : 0.0)
                                                        .average()
                                                        .orElse(0.0);

                                        long total = eligibleCount + ineligibleCount;
                                        Double eligibilityRate = total > 0 ? (eligibleCount.doubleValue() / total) * 100
                                                        : 0.0;

                                        return JobEligibilityAnalytics.builder()
                                                        .jobId(job.getId())
                                                        .jobTitle(job.getTitle())
                                                        .companyName(job.getCompany().getName())
                                                        .eligibleCount(eligibleCount)
                                                        .ineligibleCount(ineligibleCount)
                                                        .avgScore(Math.round(avgScore * 100.0) / 100.0)
                                                        .eligibilityRate(Math.round(eligibilityRate * 100.0) / 100.0)
                                                        .build();
                                })
                                .collect(Collectors.toList());

                return new PageImpl<>(analytics, pageable, jobs.getTotalElements());
        }

        @Override
        public List<BranchEligibilityDistribution> getBranchDistribution() {
                UUID tenantId = securityContextService.getCurrentUserTenantId();

                // Get all student profiles grouped by department
                Map<String, List<UUID>> studentsByBranch = studentProfileRepository
                                .findByTenantId(tenantId).stream()
                                .filter(sp -> sp.getUser() != null && sp.getUser().getDepartment() != null)
                                .collect(Collectors.groupingBy(
                                                sp -> sp.getUser().getDepartment().getName(),
                                                Collectors.mapping(sp -> sp.getUser().getId(), Collectors.toList())));

                return studentsByBranch.entrySet().stream()
                                .map(entry -> {
                                        String branch = entry.getKey();
                                        List<UUID> studentIds = entry.getValue();
                                        long total = studentIds.size();

                                        // Count eligible students in this branch
                                        long eligible = studentEligibilityRepository
                                                        .findByTenantId(tenantId).stream()
                                                        .filter(se -> studentIds.contains(se.getStudent().getId()))
                                                        .filter(StudentEligibility::getEligible)
                                                        .count();

                                        double percentage = total > 0 ? (eligible * 100.0 / total) : 0.0;

                                        return BranchEligibilityDistribution.builder()
                                                        .branch(branch)
                                                        .total(total)
                                                        .eligible(eligible)
                                                        .eligibilityPercentage(Math.round(percentage * 100.0) / 100.0)
                                                        .build();
                                })
                                .sorted(Comparator.comparing(BranchEligibilityDistribution::getBranch))
                                .collect(Collectors.toList());
        }

        @Override
        public List<GpaDistribution> getGpaDistribution() {
                UUID tenantId = securityContextService.getCurrentUserTenantId();

                // Define GPA ranges
                List<GpaRange> ranges = Arrays.asList(
                                new GpaRange("9.0-10.0", 9.0, 10.0),
                                new GpaRange("8.0-8.9", 8.0, 8.9),
                                new GpaRange("7.0-7.9", 7.0, 7.9),
                                new GpaRange("6.0-6.9", 6.0, 6.9),
                                new GpaRange("Below 6.0", 0.0, 5.9));

                List<com.placementos.domain.entity.StudentProfile> students = studentProfileRepository
                                .findByTenantId(tenantId);

                return ranges.stream()
                                .map(range -> {
                                        List<UUID> studentsInRange = students.stream()
                                                        .filter(sp -> sp.getCgpa() != null)
                                                        .filter(sp -> sp.getCgpa().doubleValue() >= range.min
                                                                        && sp.getCgpa().doubleValue() <= range.max)
                                                        .map(sp -> sp.getUser().getId())
                                                        .collect(Collectors.toList());

                                        long count = studentsInRange.size();

                                        // Calculate average eligibility score for this GPA range
                                        Double avgEligibilityScore = studentEligibilityRepository
                                                        .findByTenantId(tenantId).stream()
                                                        .filter(se -> studentsInRange.contains(se.getStudent().getId()))
                                                        .mapToDouble(StudentEligibility::getEligibilityScore)
                                                        .average()
                                                        .orElse(0.0);

                                        return GpaDistribution.builder()
                                                        .gpaRange(range.label)
                                                        .count(count)
                                                        .avgEligibilityScore(
                                                                        Math.round(avgEligibilityScore * 100.0) / 100.0)
                                                        .build();
                                })
                                .collect(Collectors.toList());
        }

        @Override
        public AppealStatistics getAppealStatistics() {
                UUID tenantId = securityContextService.getCurrentUserTenantId();

                Long totalAppeals = eligibilityAppealRepository.countByTenantId(tenantId);
                Long pending = eligibilityAppealRepository.countByTenantIdAndStatus(tenantId, AppealStatus.PENDING);
                Long approved = eligibilityAppealRepository.countByTenantIdAndStatus(tenantId, AppealStatus.APPROVED);
                Long rejected = eligibilityAppealRepository.countByTenantIdAndStatus(tenantId, AppealStatus.REJECTED);

                // Calculate approval rate
                Double approvalRate = 0.0;
                long totalReviewed = approved + rejected;
                if (totalReviewed > 0) {
                        approvalRate = (approved.doubleValue() / totalReviewed) * 100;
                }

                // Calculate average review days
                Double avgReviewDays = eligibilityAppealRepository
                                .findByTenantId(tenantId).stream()
                                .filter(appeal -> appeal.getReviewedAt() != null)
                                .mapToLong(appeal -> ChronoUnit.DAYS.between(
                                                appeal.getCreatedAt().toLocalDate(),
                                                appeal.getReviewedAt().toLocalDate()))
                                .average()
                                .orElse(0.0);

                return AppealStatistics.builder()
                                .totalAppeals(totalAppeals)
                                .pending(pending)
                                .approved(approved)
                                .rejected(rejected)
                                .approvalRate(Math.round(approvalRate * 100.0) / 100.0)
                                .avgReviewDays(Math.round(avgReviewDays * 100.0) / 100.0)
                                .build();
        }

        @Override
        public List<StudentEligibilityTrend> getEligibilityTrends(int days) {
                UUID tenantId = securityContextService.getCurrentUserTenantId();
                LocalDateTime startDate = LocalDateTime.now().minusDays(days);

                // Get all eligibility records created in the date range
                List<StudentEligibility> eligibilities = studentEligibilityRepository
                                .findByTenantId(tenantId).stream()
                                .filter(se -> se.getCheckedAt() != null && se.getCheckedAt().isAfter(startDate))
                                .collect(Collectors.toList());

                // Group by date
                Map<LocalDate, List<StudentEligibility>> byDate = eligibilities.stream()
                                .collect(Collectors.groupingBy(se -> se.getCheckedAt().toLocalDate()));

                // Generate trend data for each day
                List<StudentEligibilityTrend> trends = new ArrayList<>();
                for (int i = days - 1; i >= 0; i--) {
                        LocalDate date = LocalDate.now().minusDays(i);
                        List<StudentEligibility> dayEligibilities = byDate.getOrDefault(date, Collections.emptyList());

                        long newlyEligible = dayEligibilities.stream()
                                        .filter(StudentEligibility::getEligible)
                                        .count();

                        long becameIneligible = dayEligibilities.stream()
                                        .filter(se -> !se.getEligible())
                                        .count();

                        trends.add(StudentEligibilityTrend.builder()
                                        .date(date)
                                        .newlyEligible(newlyEligible)
                                        .becameIneligible(becameIneligible)
                                        .netChange(newlyEligible - becameIneligible)
                                        .build());
                }

                return trends;
        }

        @Override
        public ByteArrayInputStream exportEligibilityDataAsCSV() {
                UUID tenantId = securityContextService.getCurrentUserTenantId();

                List<StudentEligibility> eligibilities = studentEligibilityRepository.findByTenantId(tenantId);

                ByteArrayOutputStream out = new ByteArrayOutputStream();
                PrintWriter writer = new PrintWriter(out);

                // Write CSV header
                writer.println(
                                "Student Name,Student Email,Job Title,Company,Eligible,Eligibility Score,Status,Failed Criteria,Checked At");

                // Write data rows
                for (StudentEligibility se : eligibilities) {
                        String studentName = se.getStudent().getFirstName() + " " + se.getStudent().getLastName();
                        String studentEmail = se.getStudent().getEmail();
                        String jobTitle = se.getJob().getTitle();
                        String companyName = se.getJob().getCompany().getName();
                        String eligible = se.getEligible() ? "Yes" : "No";
                        String score = String.valueOf(se.getEligibilityScore());
                        String status = se.getStatus() != null ? se.getStatus().name() : "N/A";
                        String failedCriteria = se.getFailedCriteria() != null
                                        ? se.getFailedCriteria().replace(",", ";")
                                        : "";
                        String checkedAt = se.getCheckedAt() != null ? se.getCheckedAt().toString() : "";

                        writer.println(String.format("%s,%s,%s,%s,%s,%s,%s,%s,%s",
                                        escapeCSV(studentName),
                                        escapeCSV(studentEmail),
                                        escapeCSV(jobTitle),
                                        escapeCSV(companyName),
                                        eligible,
                                        score,
                                        status,
                                        escapeCSV(failedCriteria),
                                        checkedAt));
                }

                writer.flush();
                writer.close();

                return new ByteArrayInputStream(out.toByteArray());
        }

        private String escapeCSV(String value) {
                if (value == null) {
                        return "";
                }
                if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
                        return "\"" + value.replace("\"", "\"\"") + "\"";
                }
                return value;
        }

        // Helper class for GPA ranges
        private static class GpaRange {
                String label;
                double min;
                double max;

                GpaRange(String label, double min, double max) {
                        this.label = label;
                        this.min = min;
                        this.max = max;
                }
        }
}
