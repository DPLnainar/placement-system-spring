package com.placementos.core.multitenant;

// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Default TenantResolver implementation with caching.
 * In production, this should query the database and cache results in Redis.
 */
// @Slf4j // REMOVED
@Service
public class TenantResolverImpl implements TenantResolver {

    private static final Logger log = LoggerFactory.getLogger(TenantResolverImpl.class);

    // Simple in-memory cache (replace with Redis in production)
    private final Map<String, UUID> domainToTenantCache = new HashMap<>();
    private final Map<UUID, String> tenantToDomainCache = new HashMap<>();

    @Override
    public UUID resolveTenantByDomain(String domain) {
        if (domain == null || domain.isEmpty()) {
            log.warn("Cannot resolve tenant: domain is null or empty");
            return null;
        }

        // Try exact match first
        UUID tenantId = domainToTenantCache.get(domain);
        if (tenantId != null) {
            return tenantId;
        }

        // Extract subdomain (e.g., "iitb" from "iitb.placement-os.com")
        String[] parts = domain.split("\\.");
        if (parts.length > 0) {
            String subdomain = parts[0];
            log.debug("Attempting to resolve tenant from subdomain: {}", subdomain);

            // In production, query database here
            // SELECT id FROM tenants WHERE domain_url = ? OR custom_domain = ?

            // For now, return null (will be populated after DB setup)
            return null;
        }

        log.warn("Could not resolve tenant from domain: {}", domain);
        return null;
    }

    @Override
    public String resolveDomainByTenantId(UUID tenantId) {
        return tenantToDomainCache.get(tenantId);
    }

    /**
     * Add a domain-tenant mapping (called during tenant creation).
     */
    public void registerTenant(UUID tenantId, String domain) {
        domainToTenantCache.put(domain, tenantId);
        tenantToDomainCache.put(tenantId, domain);
        log.info("Registered tenant {} with domain {}", tenantId, domain);
    }

    /**
     * Clear cache (useful after tenant updates).
     */
    public void clearCache() {
        domainToTenantCache.clear();
        tenantToDomainCache.clear();
        log.info("Tenant resolver cache cleared");
    }
}
