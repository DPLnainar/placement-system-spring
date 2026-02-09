package com.placementos.domain.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "file_storage", indexes = {
        @Index(name = "idx_fs_student_id", columnList = "student_id"),
        @Index(name = "idx_fs_tenant_id", columnList = "tenant_id"),
        @Index(name = "idx_fs_created_at", columnList = "created_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileStorage {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "original_file_name", nullable = false)
    private String originalFileName;

    @Column(name = "file_path", nullable = false)
    private String filePath; // MinIO bucket path

    @Column(name = "file_size")
    private Long fileSize; // in bytes

    @Column(name = "file_type")
    private String fileType; // MIME type

    @Column(name = "file_category")
    @Enumerated(EnumType.STRING)
    private FileCategory fileCategory; // RESUME, CERTIFICATE, etc.

    @Column(name = "is_verified")
    @Builder.Default
    private Boolean isVerified = false;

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

    public enum FileCategory {
        RESUME, CERTIFICATE, DOCUMENT, PROFILE_PICTURE, OTHER
    }
}
