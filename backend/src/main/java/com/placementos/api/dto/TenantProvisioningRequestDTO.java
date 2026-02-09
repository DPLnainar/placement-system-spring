package com.placementos.api.dto;

import com.placementos.domain.entity.Tenant;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class TenantProvisioningRequestDTO {

    @NotBlank(message = "College name is required")
    private String collegeName;

    @NotBlank(message = "Domain slug is required")
    @Pattern(regexp = "^[a-z0-9-]+$", message = "Slug must contain only lowercase letters, numbers, and hyphens")
    private String domainSlug;

    @NotBlank(message = "Admin email is required")
    @Email(message = "Invalid email format")
    private String adminEmail;

    @NotNull(message = "Subscription plan is required")
    private Tenant.SubscriptionType subscriptionPlan;

    private String adminFirstName;
    private String adminLastName;

    // Optional contact details
    private String phone;
    private String city;
    private String state;

    public TenantProvisioningRequestDTO() {
    }

    public TenantProvisioningRequestDTO(String collegeName, String domainSlug, String adminEmail,
            Tenant.SubscriptionType subscriptionPlan, String adminFirstName, String adminLastName, String phone,
            String city, String state) {
        this.collegeName = collegeName;
        this.domainSlug = domainSlug;
        this.adminEmail = adminEmail;
        this.subscriptionPlan = subscriptionPlan;
        this.adminFirstName = adminFirstName;
        this.adminLastName = adminLastName;
        this.phone = phone;
        this.city = city;
        this.state = state;
    }

    // Getters and Setters
    public String getCollegeName() {
        return collegeName;
    }

    public void setCollegeName(String collegeName) {
        this.collegeName = collegeName;
    }

    public String getDomainSlug() {
        return domainSlug;
    }

    public void setDomainSlug(String domainSlug) {
        this.domainSlug = domainSlug;
    }

    public String getAdminEmail() {
        return adminEmail;
    }

    public void setAdminEmail(String adminEmail) {
        this.adminEmail = adminEmail;
    }

    public Tenant.SubscriptionType getSubscriptionPlan() {
        return subscriptionPlan;
    }

    public void setSubscriptionPlan(Tenant.SubscriptionType subscriptionPlan) {
        this.subscriptionPlan = subscriptionPlan;
    }

    public String getAdminFirstName() {
        return adminFirstName;
    }

    public void setAdminFirstName(String adminFirstName) {
        this.adminFirstName = adminFirstName;
    }

    public String getAdminLastName() {
        return adminLastName;
    }

    public void setAdminLastName(String adminLastName) {
        this.adminLastName = adminLastName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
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

    public static TenantProvisioningRequestDTOBuilder builder() {
        return new TenantProvisioningRequestDTOBuilder();
    }

    public static class TenantProvisioningRequestDTOBuilder {
        private String collegeName;
        private String domainSlug;
        private String adminEmail;
        private Tenant.SubscriptionType subscriptionPlan;
        private String adminFirstName;
        private String adminLastName;
        private String phone;
        private String city;
        private String state;

        TenantProvisioningRequestDTOBuilder() {
        }

        public TenantProvisioningRequestDTOBuilder collegeName(String collegeName) {
            this.collegeName = collegeName;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder domainSlug(String domainSlug) {
            this.domainSlug = domainSlug;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder adminEmail(String adminEmail) {
            this.adminEmail = adminEmail;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder subscriptionPlan(Tenant.SubscriptionType subscriptionPlan) {
            this.subscriptionPlan = subscriptionPlan;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder adminFirstName(String adminFirstName) {
            this.adminFirstName = adminFirstName;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder adminLastName(String adminLastName) {
            this.adminLastName = adminLastName;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder city(String city) {
            this.city = city;
            return this;
        }

        public TenantProvisioningRequestDTOBuilder state(String state) {
            this.state = state;
            return this;
        }

        public TenantProvisioningRequestDTO build() {
            return new TenantProvisioningRequestDTO(collegeName, domainSlug, adminEmail, subscriptionPlan,
                    adminFirstName, adminLastName, phone, city, state);
        }
    }
}
