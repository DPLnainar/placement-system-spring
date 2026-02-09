package com.placementos.core.multitenant;

import java.util.UUID;

/**
 * TenantResolver resolves tenant ID from domain name.
 * Should be implemented to query the database for tenant lookup.
 */
public interface TenantResolver {
    
    /**
     * Resolves tenant ID from domain URL.
     * Example: "iitb.placement-os.com" → UUID of IIT Bombay tenant
     */
    UUID resolveTenantByDomain(String domain);
    
    /**
     * Resolves domain from tenant ID (for reverse lookup).
     */
    String resolveDomainByTenantId(UUID tenantId);
}
