package com.placementos.domain.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "moderator_invitations")
public class ModeratorInvitation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID tenantId;

    @Column(nullable = false)
    private String email;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dept_id", nullable = false)
    private Department department;

    @Column(nullable = false, unique = true)
    private String token;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    private LocalDateTime acceptedAt;

    @Column(nullable = false)
    private Boolean isUsed;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public ModeratorInvitation() {
    }

    public ModeratorInvitation(UUID id, UUID tenantId, String email, Department department, String token,
            LocalDateTime expiresAt, LocalDateTime acceptedAt, Boolean isUsed, LocalDateTime createdAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.email = email;
        this.department = department;
        this.token = token;
        this.expiresAt = expiresAt;
        this.acceptedAt = acceptedAt;
        this.isUsed = isUsed;
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (isUsed == null) {
            isUsed = false;
        }
        if (expiresAt == null) {
            expiresAt = LocalDateTime.now().plusDays(7); // Default 7 days expiry
        }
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public LocalDateTime getAcceptedAt() {
        return acceptedAt;
    }

    public void setAcceptedAt(LocalDateTime acceptedAt) {
        this.acceptedAt = acceptedAt;
    }

    public Boolean getIsUsed() {
        return isUsed;
    }

    public void setIsUsed(Boolean isUsed) {
        this.isUsed = isUsed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public static ModeratorInvitationBuilder builder() {
        return new ModeratorInvitationBuilder();
    }

    public static class ModeratorInvitationBuilder {
        private UUID id;
        private UUID tenantId;
        private String email;
        private Department department;
        private String token;
        private LocalDateTime expiresAt;
        private LocalDateTime acceptedAt;
        private Boolean isUsed;
        private LocalDateTime createdAt;

        public ModeratorInvitationBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public ModeratorInvitationBuilder tenantId(UUID tenantId) {
            this.tenantId = tenantId;
            return this;
        }

        public ModeratorInvitationBuilder email(String email) {
            this.email = email;
            return this;
        }

        public ModeratorInvitationBuilder department(Department department) {
            this.department = department;
            return this;
        }

        public ModeratorInvitationBuilder token(String token) {
            this.token = token;
            return this;
        }

        public ModeratorInvitationBuilder expiresAt(LocalDateTime expiresAt) {
            this.expiresAt = expiresAt;
            return this;
        }

        public ModeratorInvitationBuilder acceptedAt(LocalDateTime acceptedAt) {
            this.acceptedAt = acceptedAt;
            return this;
        }

        public ModeratorInvitationBuilder isUsed(Boolean isUsed) {
            this.isUsed = isUsed;
            return this;
        }

        public ModeratorInvitationBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public ModeratorInvitation build() {
            return new ModeratorInvitation(id, tenantId, email, department, token, expiresAt, acceptedAt, isUsed,
                    createdAt);
        }
    }
}
