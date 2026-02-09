package com.placementos.core.security;

import com.placementos.core.multitenant.TenantContext;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class TenantContextAspect {

    private static final Logger log = LoggerFactory.getLogger(TenantContextAspect.class);

    @PersistenceContext
    private EntityManager entityManager;

    @Before("@annotation(org.springframework.transaction.annotation.Transactional)")
    public void setTenantContext() {
        try {
            if (TenantContext.isSet()) {
                String tenantId = TenantContext.getTenantId().toString();

                // Using set_config for safer parameter handling (if supported) or plain SET
                // "set_config(setting_name, new_value, is_local)"
                // is_local=false means it applies to the session, but since we are in a
                // transaction usage,
                // typically we want it for the transaction or session.
                // SET LOCAL is for transaction.

                entityManager.createNativeQuery("SELECT set_config('app.current_tenant_id', :tenantId, false)")
                        .setParameter("tenantId", tenantId)
                        .getSingleResult();

                log.trace("RLS: Set app.current_tenant_id = {}", tenantId);
            } else {
                // Set to empty/null to ensure no data is leaked if context is missing
                entityManager.createNativeQuery("SELECT set_config('app.current_tenant_id', '', false)")
                        .getSingleResult();
                log.trace("RLS: No Tenant Context. Set app.current_tenant_id = ''");
            }
        } catch (Exception e) {
            log.error("Failed to set RLS session variable", e);
            // We do NOT swallow the exception here because if RLS setup fails,
            // the query might return all data (if RLS not active) or fail (if RLS active
            // but param missing).
            // Actually, if RLS is active and variable is missing, it usually throws error.
            throw new RuntimeException("Critical Security Error: Could not set Tenant Context for RLS", e);
        }
    }
}
