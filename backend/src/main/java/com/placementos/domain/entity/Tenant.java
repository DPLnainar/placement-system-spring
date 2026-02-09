package com.placementos.domain.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tenants")
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String domainUrl;

    @Column(unique = true)
    private String customDomain;

    // College Details
    @Column(length = 500)
    private String address;

    @Column(length = 20)
    private String phone;

    @Column(length = 500)
    private String logoUrl;

    @Column(length = 500)
    private String website;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(length = 100)
    private String country;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private SubscriptionType subscriptionType;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TenantStatus tenantStatus;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private SubscriptionStatus subscriptionStatus;

    @Column(nullable = false)
    private Boolean isActive;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private UUID createdBy;

    public Tenant() {
    }

    public Tenant(UUID id, String name, String domainUrl, String customDomain, String address, String phone,
            String logoUrl, String website, String city, String state, String country,
            SubscriptionType subscriptionType, TenantStatus tenantStatus, SubscriptionStatus subscriptionStatus,
            Boolean isActive, LocalDateTime createdAt, LocalDateTime updatedAt, UUID createdBy) {
        this.id = id;
        this.name = name;
        this.domainUrl = domainUrl;
        this.customDomain = customDomain;
        this.address = address;
        this.phone = phone;
        this.logoUrl = logoUrl;
        this.website = website;
        this.city = city;
        this.state = state;
        this.country = country;
        this.subscriptionType = subscriptionType;
        this.tenantStatus = tenantStatus;
        this.subscriptionStatus = subscriptionStatus;
        this.isActive = isActive;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.createdBy = createdBy;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (isActive == null) {
            isActive = true;
        }
        if (tenantStatus == null) {
            tenantStatus = TenantStatus.ACTIVE;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum SubscriptionStatus {
        ACTIVE, SUSPENDED, CANCELLED, TRIAL
    }

    public enum SubscriptionType {
        STARTER, PRO, ENTERPRISE
    }

    public enum TenantStatus {
        ACTIVE, INACTIVE, SUSPENDED
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDomainUrl() {
        return domainUrl;
    }

    public void setDomainUrl(String domainUrl) {
        this.domainUrl = domainUrl;
    }

    public String getCustomDomain() {
        return customDomain;
    }

    public void setCustomDomain(String customDomain) {
        this.customDomain = customDomain;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public SubscriptionType getSubscriptionType() {
        return subscriptionType;
    }

    public void setSubscriptionType(SubscriptionType subscriptionType) {
        this.subscriptionType = subscriptionType;
    }

    public TenantStatus getTenantStatus() {
        return tenantStatus;
    }

    public void setTenantStatus(TenantStatus tenantStatus) {
        this.tenantStatus = tenantStatus;
    }

    public SubscriptionStatus getSubscriptionStatus() {
        return subscriptionStatus;
    }

    public void setSubscriptionStatus(SubscriptionStatus subscriptionStatus) {
        this.subscriptionStatus = subscriptionStatus;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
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

    public UUID getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(UUID createdBy) {
        this.createdBy = createdBy;
    }

    public static TenantBuilder builder() {
        return new TenantBuilder();
    }

    public static class TenantBuilder {
        private UUID id;
        private String name;
        private String domainUrl;
        private String customDomain;
        private String address;
        private String phone;
        private String logoUrl;
        private String website;
        private String city;
        private String state;
        private String country;
        private SubscriptionType subscriptionType;
        private TenantStatus tenantStatus;
        private SubscriptionStatus subscriptionStatus;
        private Boolean isActive;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private UUID createdBy;

        TenantBuilder() {
        }

        public TenantBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public TenantBuilder name(String name) {
            this.name = name;
            return this;
        }

        public TenantBuilder domainUrl(String domainUrl) {
            this.domainUrl = domainUrl;
            return this;
        }

        public TenantBuilder customDomain(String customDomain) {
            this.customDomain = customDomain;
            return this;
        }

        public TenantBuilder address(String address) {
            this.address = address;
            return this;
        }

        public TenantBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public TenantBuilder logoUrl(String logoUrl) {
            this.logoUrl = logoUrl;
            return this;
        }

        public TenantBuilder website(String website) {
            this.website = website;
            return this;
        }

        public TenantBuilder city(String city) {
            this.city = city;
            return this;
        }

        public TenantBuilder state(String state) {
            this.state = state;
            return this;
        }

        public TenantBuilder country(String country) {
            this.country = country;
            return this;
        }

        public TenantBuilder subscriptionType(SubscriptionType subscriptionType) {
            this.subscriptionType = subscriptionType;
            return this;
        }

        public TenantBuilder tenantStatus(TenantStatus tenantStatus) {
            this.tenantStatus = tenantStatus;
            return this;
        }

        public TenantBuilder subscriptionStatus(SubscriptionStatus subscriptionStatus) {
            this.subscriptionStatus = subscriptionStatus;
            return this;
        }

        public TenantBuilder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public TenantBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public TenantBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public TenantBuilder createdBy(UUID createdBy) {
            this.createdBy = createdBy;
            return this;
        }

        public Tenant build() {
            return new Tenant(id, name, domainUrl, customDomain, address, phone, logoUrl, website, city, state, country,
                    subscriptionType, tenantStatus, subscriptionStatus, isActive, createdAt, updatedAt, createdBy);
        }
    }
}