package com.placementos.domain.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "eligibility_criteria", indexes = {
        @Index(name = "idx_ec_tenant_id", columnList = "tenant_id"),
        @Index(name = "idx_ec_job_id", columnList = "job_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EligibilityCriteria {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "job_id", nullable = false)
    private UUID jobId;

    @Column(name = "min_gpa")
    private BigDecimal minGpa;

    @Column(name = "min_percentage")
    private BigDecimal minPercentage;

    @Column(name = "max_backlogs")
    private Integer maxBacklogs;

    @Column(name = "eligible_branches", length = 500)
    private String eligibleBranches; // JSON array or comma-separated

    @Column(name = "requires_verification")
    @Builder.Default
    private Boolean requiresVerification = false;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "updated_by")
    private UUID updatedBy;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
