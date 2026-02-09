package com.placementos.domain.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "student_eligibility", indexes = {
        @Index(name = "idx_se_student_id", columnList = "student_id"),
        @Index(name = "idx_se_tenant_id", columnList = "tenant_id"),
        @Index(name = "idx_se_job_id", columnList = "job_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentEligibility {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "job_id", nullable = false)
    private UUID jobId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", insertable = false, updatable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", insertable = false, updatable = false)
    private Job job;

    @Column(name = "eligibility_score")
    private Integer eligibilityScore; // 0-100

    @Column(name = "status", nullable = false)
    @Enumerated(EnumType.STRING)
    private EligibilityStatus status; // ELIGIBLE, INELIGIBLE, EXEMPTED

    @Column(name = "failed_criteria", columnDefinition = "TEXT")
    private String failedCriteria;

    @Column(name = "cache_expires_at")
    private LocalDateTime cacheExpiresAt; // For 7-day TTL

    @Column(name = "checked_at")
    private LocalDateTime checkedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (checkedAt == null) {
            checkedAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        checkedAt = LocalDateTime.now();
    }

    // Helper method for boolean eligibility check
    public Boolean getEligible() {
        return this.status == EligibilityStatus.ELIGIBLE || this.status == EligibilityStatus.EXEMPTED;
    }

    public void setEligible(Boolean eligible) {
        if (eligible != null && eligible) {
            this.status = EligibilityStatus.ELIGIBLE;
        } else {
            this.status = EligibilityStatus.INELIGIBLE;
        }
    }

    public enum EligibilityStatus {
        ELIGIBLE, INELIGIBLE, EXEMPTED
    }
}
