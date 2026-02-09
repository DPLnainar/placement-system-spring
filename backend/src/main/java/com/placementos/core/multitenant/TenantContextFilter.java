package com.placementos.core.multitenant;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

/**
 * TenantContextFilter extracts tenant ID from subdomain or header
 * and sets it in TenantContext for the entire request lifecycle.
 * 
 * Supported extraction methods:
 * 1. Subdomain: iitb.placement-os.com → lookup tenant by domain
 * 2. Header: X-Tenant-ID header
 * 3. JWT Token: Extract from security context
 */
// @Slf4j // REMOVED
public class TenantContextFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(TenantContextFilter.class);

    private final TenantResolver tenantResolver;

    public TenantContextFilter(TenantResolver tenantResolver) {
        this.tenantResolver = tenantResolver;
    }

    @Override
    protected void doFilterInternal(@org.springframework.lang.NonNull HttpServletRequest request,
            @org.springframework.lang.NonNull HttpServletResponse response,
            @org.springframework.lang.NonNull FilterChain filterChain)
            throws ServletException, IOException {

        try {
            UUID tenantId = extractTenantId(request);

            if (tenantId != null) {
                TenantContext.setTenantId(tenantId);
                log.debug("Tenant context set for tenant: {}", tenantId);
            }

            filterChain.doFilter(request, response);

        } finally {
            // Always clear tenant context after request is processed
            TenantContext.clear();
        }
    }

    private UUID extractTenantId(HttpServletRequest request) {
        // Priority 1: Check X-Tenant-ID header (for API calls)
        String tenantIdHeader = request.getHeader("X-Tenant-ID");
        if (tenantIdHeader != null && !tenantIdHeader.isEmpty()) {
            try {
                return UUID.fromString(tenantIdHeader);
            } catch (IllegalArgumentException e) {
                log.warn("Invalid tenant ID in header: {}", tenantIdHeader);
            }
        }

        // Priority 2: Extract from subdomain (iitb.placement-os.com)
        String host = request.getServerName();
        return tenantResolver.resolveTenantByDomain(host);
    }

    @Override
    protected boolean shouldNotFilter(@org.springframework.lang.NonNull HttpServletRequest request)
            throws ServletException {
        // Skip filtering for public endpoints
        String path = request.getRequestURI();
        return path.startsWith("/api/public") ||
                path.startsWith("/api/v1/auth") ||
                path.startsWith("/actuator");
    }
}
