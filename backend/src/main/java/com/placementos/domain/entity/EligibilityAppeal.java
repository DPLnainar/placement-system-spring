package com.placementos.domain.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.placementos.domain.entity.enums.AppealStatus;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "eligibility_appeal", indexes = {
        @Index(name = "idx_ea_student_id", columnList = "student_id"),
        @Index(name = "idx_ea_tenant_id", columnList = "tenant_id"),
        @Index(name = "idx_ea_job_id", columnList = "job_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EligibilityAppeal {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "job_id", nullable = false)
    private UUID jobId;

    @Column(name = "reason", nullable = false, length = 1000)
    private String reason; // Why they should be eligible

    @Column(name = "status", nullable = false)
    @Enumerated(EnumType.STRING)
    private AppealStatus status; // PENDING, APPROVED, REJECTED

    @Column(name = "review_notes", length = 1000)
    private String reviewNotes;

    @Column(name = "reviewed_by")
    private UUID reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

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
