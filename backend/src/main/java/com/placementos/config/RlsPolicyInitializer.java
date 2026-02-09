package com.placementos.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class RlsPolicyInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(RlsPolicyInitializer.class);
    private final JdbcTemplate jdbcTemplate;

    public RlsPolicyInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        log.info("🔒 Initializing RLS Policies...");

        List<String> tables = Arrays.asList(
                "users",
                "student_profiles",
                "jobs",
                "applications",
                "interview_schedules",
                "departments");

        for (String table : tables) {
            try {
                // 1. Enable RLS
                jdbcTemplate.execute("ALTER TABLE " + table + " ENABLE ROW LEVEL SECURITY");

                // 2. Drop existing policy if any (to update)
                try {
                    jdbcTemplate.execute("DROP POLICY IF EXISTS tenant_isolation ON " + table);
                } catch (Exception ignored) {
                }

                // 3. Create Policy
                // The policy: Allow rows where tenant_id matches the session variable.
                // We CAST carefully to UUID. current_setting throws if not set, so we use
                // string detection
                // OR we can make it permissive for null (but that allows leaks).
                // Strict: tenant_id = current_setting(...)

                String policySql = String.format(
                        "CREATE POLICY tenant_isolation ON %s " +
                                "USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid)",
                        table);

                jdbcTemplate.execute(java.util.Objects.requireNonNull(policySql));

                // 4. Force enforcement for owners too (optional, but good for testing with same
                // user)
                jdbcTemplate.execute("ALTER TABLE " + table + " FORCE ROW LEVEL SECURITY");

                log.info("✅ RLS enabled for table: {}", table);
            } catch (Exception e) {
                // Determine if table exists (interview_schedules might be named differently?)
                log.warn("Could not enable RLS on table {}: {}", table, e.getMessage());
            }
        }

        log.info("🔒 RLS Initialization Complete.");
    }
}
