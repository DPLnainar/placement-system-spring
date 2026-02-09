package com.placementos.domain.dto;

import com.placementos.domain.entity.Tenant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Super Admin to view college-level statistics
 * Includes admin details and user counts without exposing individual
 * student/moderator data
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CollegeStatsDTO {

    // College/Tenant Information
    private UUID tenantId;
    private String collegeName;
    private String domainUrl;
    private String customDomain;
    private String address;
    private String city;
    private String state;
    private String country;
    private String phone;
    private String website;
    private String logoUrl;

    // Subscription Information
    private Tenant.SubscriptionType subscriptionType;
    private Tenant.TenantStatus tenantStatus;
    private Tenant.SubscriptionStatus subscriptionStatus;
    private Boolean isActive;

    // Admin Details
    private UUID adminId;
    private String adminName;
    private String adminEmail;
    private String adminPhone;
    private LocalDateTime adminLastLogin;

    // Statistics
    private Long studentCount;
    private Long moderatorCount;
    private Long totalJobsPosted;
    private Long totalApplications;

    // Metadata
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
