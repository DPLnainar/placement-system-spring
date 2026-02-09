package com.placementos.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.util.FileCopyUtils;

import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/**
 * Database migration runner for Department ID migration from BIGINT to UUID.
 * This component executes the migration SQL script on application startup.
 * 
 * IMPORTANT: This is a ONE-TIME migration. After successful execution,
 * this class should be disabled or removed.
 */
@Component
public class DepartmentIdMigrationRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DepartmentIdMigrationRunner.class);
    private static final String MIGRATION_SQL_PATH = "db/migration/V2__migrate_department_id_to_uuid.sql";

    private final JdbcTemplate jdbcTemplate;
    private boolean migrationEnabled = false; // Set to false after successful migration

    public DepartmentIdMigrationRunner(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        if (!migrationEnabled) {
            log.info("Department ID migration is disabled. Skipping...");
            return;
        }

        log.info("========================================");
        log.info("Starting Department ID Migration (BIGINT → UUID)");
        log.info("========================================");

        try {
            // Check if migration has already been applied
            if (isMigrationAlreadyApplied()) {
                log.info("Migration has already been applied. Skipping...");
                return;
            }

            // Read the migration SQL script
            ClassPathResource resource = new ClassPathResource(MIGRATION_SQL_PATH);
            String migrationSql = FileCopyUtils.copyToString(
                    new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8));

            log.info("Executing migration SQL script...");

            // Execute the migration script
            jdbcTemplate.execute(migrationSql);

            log.info("========================================");
            log.info("Migration completed successfully!");
            log.info("========================================");
            log.info("IMPORTANT: Please disable this migration runner by setting migrationEnabled = false");

        } catch (Exception e) {
            log.error("========================================");
            log.error("Migration FAILED!");
            log.error("========================================");
            log.error("Error during migration: {}", e.getMessage(), e);
            log.error("Please check the database state and restore from backup if necessary.");
            throw new RuntimeException("Department ID migration failed", e);
        }
    }

    /**
     * Check if the migration has already been applied by verifying
     * the data type of the departments.id column.
     */
    private boolean isMigrationAlreadyApplied() {
        try {
            String dataType = jdbcTemplate.queryForObject(
                    "SELECT data_type FROM information_schema.columns " +
                            "WHERE table_name = 'departments' AND column_name = 'id'",
                    String.class);

            boolean isUuid = "uuid".equalsIgnoreCase(dataType);
            if (isUuid) {
                log.info("Departments table already uses UUID for id column");
            } else {
                log.info("Departments table currently uses {} for id column", dataType);
            }
            return isUuid;

        } catch (Exception e) {
            log.warn("Could not check migration status: {}", e.getMessage());
            return false;
        }
    }
}
