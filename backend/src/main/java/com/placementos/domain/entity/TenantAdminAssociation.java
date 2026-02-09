package com.placementos.domain.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entity to manage the association between colleges (tenants) and
 * administrators.
 * A college can have multiple admins, and an admin can manage multiple
 * colleges.
 * This provides many-to-many relationship with additional metadata.
 */
@Entity
@Table(name = "tenant_admin_associations")
public class TenantAdminAssociation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID tenantId;

    @Column(nullable = false)
    private UUID adminId;

    /**
     * The primary college this admin is responsible for (if applicable)
     * Used for default tenant context selection
     */
    @Column(nullable = false)
    private Boolean isPrimary = false;

    /**
     * Indicates if this admin association is currently active
     */
    @Column(nullable = false)
    private Boolean isActive = true;

    /**
     * Additional notes about this admin's assignment (e.g., department/role)
     */
    @Column(length = 500)
    private String notes;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime assignedDate;

    public TenantAdminAssociation() {
    }

    public TenantAdminAssociation(UUID id, UUID tenantId, UUID adminId, Boolean isPrimary, Boolean isActive,
            String notes, LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime assignedDate) {
        this.id = id;
        this.tenantId = tenantId;
        this.adminId = adminId;
        this.isPrimary = isPrimary;
        this.isActive = isActive;
        this.notes = notes;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.assignedDate = assignedDate;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        assignedDate = LocalDateTime.now();
        if (isPrimary == null) {
            isPrimary = false;
        }
        if (isActive == null) {
            isActive = true;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getTenantId() {
        return tenantId;
    }

    public void setTenantId(UUID tenantId) {
        this.tenantId = tenantId;
    }

    public UUID getAdminId() {
        return adminId;
    }

    public void setAdminId(UUID adminId) {
        this.adminId = adminId;
    }

    public Boolean getIsPrimary() {
        return isPrimary;
    }

    public void setIsPrimary(Boolean isPrimary) {
        this.isPrimary = isPrimary;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getAssignedDate() {
        return assignedDate;
    }

    public void setAssignedDate(LocalDateTime assignedDate) {
        this.assignedDate = assignedDate;
    }

    public static TenantAdminAssociationBuilder builder() {
        return new TenantAdminAssociationBuilder();
    }

    public static class TenantAdminAssociationBuilder {
        private UUID id;
        private UUID tenantId;
        private UUID adminId;
        private Boolean isPrimary;
        private Boolean isActive;
        private String notes;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime assignedDate;

        TenantAdminAssociationBuilder() {
        }

        public TenantAdminAssociationBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public TenantAdminAssociationBuilder tenantId(UUID tenantId) {
            this.tenantId = tenantId;
            return this;
        }

        public TenantAdminAssociationBuilder adminId(UUID adminId) {
            this.adminId = adminId;
            return this;
        }

        public TenantAdminAssociationBuilder isPrimary(Boolean isPrimary) {
            this.isPrimary = isPrimary;
            return this;
        }

        public TenantAdminAssociationBuilder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public TenantAdminAssociationBuilder notes(String notes) {
            this.notes = notes;
            return this;
        }

        public TenantAdminAssociationBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public TenantAdminAssociationBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public TenantAdminAssociationBuilder assignedDate(LocalDateTime assignedDate) {
            this.assignedDate = assignedDate;
            return this;
        }

        public TenantAdminAssociation build() {
            return new TenantAdminAssociation(id, tenantId, adminId, isPrimary, isActive, notes, createdAt, updatedAt,
                    assignedDate);
        }
    }
}
