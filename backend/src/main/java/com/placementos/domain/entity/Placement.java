package com.placementos.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Placement entity representing a student's placement record
 * This entity tracks when a student is placed with a company
 */
@Entity
@Table(name = "placements", indexes = {
        @Index(name = "idx_placement_tenant", columnList = "tenant_id"),
        @Index(name = "idx_placement_student", columnList = "student_id"),
        @Index(name = "idx_placement_company", columnList = "company_id"),
        @Index(name = "idx_placement_is_placed", columnList = "is_placed")
})
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class Placement {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    private UUID id;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(name = "company_name", length = 255)
    private String companyName;

    @Column(name = "salary")
    private Double salary;

    @Column(name = "job_title", length = 255)
    private String jobTitle;

    @Column(name = "offer_date")
    private LocalDate offerDate;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Column(name = "is_placed", nullable = false)
    @Builder.Default
    private Boolean isPlaced = true;

    @Column(name = "placement_type", length = 50)
    private String placementType; // FULL_TIME, INTERNSHIP, CONTRACT, etc.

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
