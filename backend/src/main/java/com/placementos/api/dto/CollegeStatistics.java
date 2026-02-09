package com.placementos.api.dto;

import com.placementos.domain.entity.Tenant;
import java.time.LocalDateTime;
import java.util.UUID;

public class CollegeStatistics {
    private UUID collegeId;
    private String collegeName;
    private String city;
    private String state;
    private String phone;
    private String website;
    private String logoUrl;
    private String address;
    private Tenant.SubscriptionType subscriptionType;
    private Tenant.TenantStatus tenantStatus;
    private long adminCount;
    private long totalJobs;
    private long activeJobs;
    private long totalApplications;
    private long placedStudents;
    private LocalDateTime createdAt;
    private LocalDateTime lastUpdated;
    private Boolean isActive;

    public CollegeStatistics() {
    }

    public CollegeStatistics(UUID collegeId, String collegeName, String city, String state, String phone,
            String website, String logoUrl, String address, Tenant.SubscriptionType subscriptionType,
            Tenant.TenantStatus tenantStatus, long adminCount, long totalJobs, long activeJobs, long totalApplications,
            long placedStudents, LocalDateTime createdAt, LocalDateTime lastUpdated,
            Boolean isActive) {
        this.collegeId = collegeId;
        this.collegeName = collegeName;
        this.city = city;
        this.state = state;
        this.phone = phone;
        this.website = website;
        this.logoUrl = logoUrl;
        this.address = address;
        this.subscriptionType = subscriptionType;
        this.tenantStatus = tenantStatus;
        this.adminCount = adminCount;
        this.totalJobs = totalJobs;
        this.activeJobs = activeJobs;
        this.totalApplications = totalApplications;
        this.placedStudents = placedStudents;
        this.createdAt = createdAt;
        this.lastUpdated = lastUpdated;
        this.isActive = isActive;
    }

    // Getters and Setters
    public UUID getCollegeId() {
        return collegeId;
    }

    public void setCollegeId(UUID collegeId) {
        this.collegeId = collegeId;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public void setCollegeName(String collegeName) {
        this.collegeName = collegeName;
    }

    public Tenant.SubscriptionType getSubscriptionType() {
        return subscriptionType;
    }

    public void setSubscriptionType(Tenant.SubscriptionType subscriptionType) {
        this.subscriptionType = subscriptionType;
    }

    public Tenant.TenantStatus getTenantStatus() {
        return tenantStatus;
    }

    public void setTenantStatus(Tenant.TenantStatus tenantStatus) {
        this.tenantStatus = tenantStatus;
    }

    public long getAdminCount() {
        return adminCount;
    }

    public void setAdminCount(long adminCount) {
        this.adminCount = adminCount;
    }

    public long getTotalJobs() {
        return totalJobs;
    }

    public void setTotalJobs(long totalJobs) {
        this.totalJobs = totalJobs;
    }

    public long getActiveJobs() {
        return activeJobs;
    }

    public void setActiveJobs(long activeJobs) {
        this.activeJobs = activeJobs;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getPlacedStudents() {
        return placedStudents;
    }

    public void setPlacedStudents(long placedStudents) {
        this.placedStudents = placedStudents;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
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

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public static CollegeStatisticsBuilder builder() {
        return new CollegeStatisticsBuilder();
    }

    public static class CollegeStatisticsBuilder {
        private UUID collegeId;
        private String collegeName;
        private String city;
        private String state;
        private String phone;
        private String website;
        private String logoUrl;
        private String address;
        private Tenant.SubscriptionType subscriptionType;
        private Tenant.TenantStatus tenantStatus;
        private long adminCount;
        private long totalJobs;
        private long activeJobs;
        private long totalApplications;
        private long placedStudents;
        private LocalDateTime createdAt;
        private LocalDateTime lastUpdated;
        private Boolean isActive;

        CollegeStatisticsBuilder() {
        }

        public CollegeStatisticsBuilder collegeId(UUID collegeId) {
            this.collegeId = collegeId;
            return this;
        }

        public CollegeStatisticsBuilder collegeName(String collegeName) {
            this.collegeName = collegeName;
            return this;
        }

        public CollegeStatisticsBuilder city(String city) {
            this.city = city;
            return this;
        }

        public CollegeStatisticsBuilder state(String state) {
            this.state = state;
            return this;
        }

        public CollegeStatisticsBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public CollegeStatisticsBuilder website(String website) {
            this.website = website;
            return this;
        }

        public CollegeStatisticsBuilder logoUrl(String logoUrl) {
            this.logoUrl = logoUrl;
            return this;
        }

        public CollegeStatisticsBuilder address(String address) {
            this.address = address;
            return this;
        }

        public CollegeStatisticsBuilder subscriptionType(Tenant.SubscriptionType subscriptionType) {
            this.subscriptionType = subscriptionType;
            return this;
        }

        public CollegeStatisticsBuilder tenantStatus(Tenant.TenantStatus tenantStatus) {
            this.tenantStatus = tenantStatus;
            return this;
        }

        public CollegeStatisticsBuilder adminCount(long adminCount) {
            this.adminCount = adminCount;
            return this;
        }

        public CollegeStatisticsBuilder totalJobs(long totalJobs) {
            this.totalJobs = totalJobs;
            return this;
        }

        public CollegeStatisticsBuilder activeJobs(long activeJobs) {
            this.activeJobs = activeJobs;
            return this;
        }

        public CollegeStatisticsBuilder totalApplications(long totalApplications) {
            this.totalApplications = totalApplications;
            return this;
        }

        public CollegeStatisticsBuilder placedStudents(long placedStudents) {
            this.placedStudents = placedStudents;
            return this;
        }

        public CollegeStatisticsBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public CollegeStatisticsBuilder lastUpdated(LocalDateTime lastUpdated) {
            this.lastUpdated = lastUpdated;
            return this;
        }

        public CollegeStatisticsBuilder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public CollegeStatistics build() {
            return new CollegeStatistics(collegeId, collegeName, city, state, phone, website, logoUrl, address,
                    subscriptionType, tenantStatus, adminCount, totalJobs,
                    activeJobs, totalApplications, placedStudents, createdAt,
                    lastUpdated, isActive);
        }
    }
}
