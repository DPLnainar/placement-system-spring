package com.placementos.domain.entity.enums;

/**
 * Permission enumeration for granular access control
 * Defines all available permissions in the placement system
 * Organized by functional domains for better management
 */
public enum Permission {
    
    // =================================================
    // USER MANAGEMENT PERMISSIONS
    // =================================================
    USER_CREATE("user.create", "Create new users"),
    USER_READ("user.read", "View user information"),
    USER_UPDATE("user.update", "Update user information"),
    USER_DELETE("user.delete", "Delete users"),
    USER_LIST("user.list", "List users"),
    USER_ROLE_CHANGE("user.role.change", "Change user roles"),
    USER_STATUS_CHANGE("user.status.change", "Change user active status"),
    USER_PASSWORD_RESET("user.password.reset", "Reset user passwords"),
    USER_PROFILE_UPDATE("user.profile.update", "Update own profile"),
    
    // =================================================
    // TENANT MANAGEMENT PERMISSIONS
    // =================================================
    TENANT_CREATE("tenant.create", "Create new tenants"),
    TENANT_READ("tenant.read", "View tenant information"),
    TENANT_UPDATE("tenant.update", "Update tenant information"),
    TENANT_DELETE("tenant.delete", "Delete tenants"),
    TENANT_LIST("tenant.list", "List all tenants"),
    TENANT_CONFIG_MANAGE("tenant.config.manage", "Manage tenant configuration"),
    TENANT_SETTINGS_UPDATE("tenant.settings.update", "Update tenant settings"),
    
    // =================================================
    // DEPARTMENT MANAGEMENT PERMISSIONS
    // =================================================
    DEPARTMENT_CREATE("department.create", "Create new departments"),
    DEPARTMENT_READ("department.read", "View department information"),
    DEPARTMENT_UPDATE("department.update", "Update department information"),
    DEPARTMENT_DELETE("department.delete", "Delete departments"),
    DEPARTMENT_LIST("department.list", "List departments"),
    DEPARTMENT_STUDENTS_MANAGE("department.students.manage", "Manage department students"),
    
    // =================================================
    // COMPANY MANAGEMENT PERMISSIONS
    // =================================================
    COMPANY_CREATE("company.create", "Create new companies"),
    COMPANY_READ("company.read", "View company information"),
    COMPANY_UPDATE("company.update", "Update company information"),
    COMPANY_DELETE("company.delete", "Delete companies"),
    COMPANY_LIST("company.list", "List companies"),
    COMPANY_PROFILE_MANAGE("company.profile.manage", "Manage company profiles"),
    COMPANY_STATUS_CHANGE("company.status.change", "Change company status"),
    
    // =================================================
    // JOB POSTING PERMISSIONS
    // =================================================
    JOB_CREATE("job.create", "Create job postings"),
    JOB_READ("job.read", "View job postings"),
    JOB_UPDATE("job.update", "Update job postings"),
    JOB_DELETE("job.delete", "Delete job postings"),
    JOB_LIST("job.list", "List job postings"),
    JOB_PUBLISH("job.publish", "Publish job postings"),
    JOB_UNPUBLISH("job.unpublish", "Unpublish job postings"),
    JOB_APPROVE("job.approve", "Approve job postings"),
    JOB_REJECT("job.reject", "Reject job postings"),
    
    // =================================================
    // APPLICATION MANAGEMENT PERMISSIONS
    // =================================================
    APPLICATION_CREATE("application.create", "Submit job applications"),
    APPLICATION_READ("application.read", "View applications"),
    APPLICATION_UPDATE("application.update", "Update applications"),
    APPLICATION_DELETE("application.delete", "Delete applications"),
    APPLICATION_LIST("application.list", "List applications"),
    APPLICATION_STATUS_CHANGE("application.status.change", "Change application status"),
    APPLICATION_REVIEW("application.review", "Review applications"),
    APPLICATION_APPROVE("application.approve", "Approve applications"),
    APPLICATION_REJECT("application.reject", "Reject applications"),
    
    // =================================================
    // PLACEMENT MANAGEMENT PERMISSIONS
    // =================================================
    PLACEMENT_CREATE("placement.create", "Create placement records"),
    PLACEMENT_READ("placement.read", "View placement information"),
    PLACEMENT_UPDATE("placement.update", "Update placement records"),
    PLACEMENT_DELETE("placement.delete", "Delete placement records"),
    PLACEMENT_LIST("placement.list", "List placements"),
    PLACEMENT_APPROVE("placement.approve", "Approve placements"),
    PLACEMENT_STATISTICS("placement.statistics", "View placement statistics"),
    
    // =================================================
    // REPORTS AND ANALYTICS PERMISSIONS
    // =================================================
    REPORT_PLACEMENT_STATISTICS("report.placement.statistics", "View placement statistics"),
    REPORT_DEPARTMENT_ANALYTICS("report.department.analytics", "View department analytics"),
    REPORT_COMPANY_ANALYTICS("report.company.analytics", "View company analytics"),
    REPORT_STUDENT_PERFORMANCE("report.student.performance", "View student performance"),
    REPORT_EXPORT("report.export", "Export reports"),
    REPORT_DASHBOARD("report.dashboard", "Access dashboard"),
    
    // =================================================
    // ELIGIBILITY MANAGEMENT PERMISSIONS
    // =================================================
    ELIGIBILITY_CREATE("eligibility.create", "Create eligibility criteria"),
    ELIGIBILITY_READ("eligibility.read", "View eligibility criteria"),
    ELIGIBILITY_UPDATE("eligibility.update", "Update eligibility criteria"),
    ELIGIBILITY_DELETE("eligibility.delete", "Delete eligibility criteria"),
    ELIGIBILITY_LIST("eligibility.list", "List eligibility criteria"),
    ELIGIBILITY_CHECK("eligibility.check", "Check student eligibility"),
    
    // =================================================
    // SYSTEM ADMINISTRATION PERMISSIONS
    // =================================================
    SYSTEM_CONFIG("system.config", "Manage system configuration"),
    SYSTEM_BACKUP("system.backup", "Perform system backups"),
    SYSTEM_MAINTENANCE("system.maintenance", "Perform system maintenance"),
    SYSTEM_LOGS("system.logs", "View system logs"),
    SYSTEM_AUDIT("system.audit", "View audit logs"),
    SYSTEM_HEALTH("system.health", "View system health"),
    
    // =================================================
    // NOTIFICATION PERMISSIONS
    // =================================================
    NOTIFICATION_CREATE("notification.create", "Create notifications"),
    NOTIFICATION_READ("notification.read", "View notifications"),
    NOTIFICATION_UPDATE("notification.update", "Update notifications"),
    NOTIFICATION_DELETE("notification.delete", "Delete notifications"),
    NOTIFICATION_SEND("notification.send", "Send notifications"),
    NOTIFICATION_BROADCAST("notification.broadcast", "Send broadcast notifications");
    
    private final String code;
    private final String description;
    
    Permission(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public String getCode() {
        return code;
    }
    
    public String getDescription() {
        return description;
    }
    
    /**
     * Get permission by code
     */
    public static Permission fromCode(String code) {
        for (Permission permission : values()) {
            if (permission.code.equals(code)) {
                return permission;
            }
        }
        throw new IllegalArgumentException("Unknown permission code: " + code);
    }
}