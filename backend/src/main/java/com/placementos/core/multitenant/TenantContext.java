package com.placementos.core.multitenant;

import java.util.UUID;

/**
 * ThreadLocal-based TenantContext to store and retrieve the current tenant ID.
 * Ensures College A data never leaks to College B.
 */
public class TenantContext {

    private static final ThreadLocal<UUID> TENANT_ID = new ThreadLocal<>();

    public static void setTenantId(UUID tenantId) {
        TENANT_ID.set(tenantId);
    }

    public static UUID getTenantId() {
        UUID tenantId = TENANT_ID.get();
        if (tenantId == null) {
            throw new TenantContextNotSetException("Tenant context not set. Cannot proceed without tenant ID");
        }
        return tenantId;
    }

    public static UUID getTenantIdOptional() {
        return TENANT_ID.get();
    }

    public static void clear() {
        TENANT_ID.remove();
    }

    public static boolean isSet() {
        return TENANT_ID.get() != null;
    }

    public static class TenantContextNotSetException extends RuntimeException {
        public TenantContextNotSetException(String message) {
            super(message);
        }
    }
}
