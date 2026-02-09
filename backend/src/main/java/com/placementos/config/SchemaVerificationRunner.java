package com.placementos.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

/**
 * Schema verification utility to check the current state of the database
 * schema.
 * This helps us understand if the migration has been applied or if Hibernate
 * has already updated the schema automatically.
 */
@Component
public class SchemaVerificationRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SchemaVerificationRunner.class);
    private final JdbcTemplate jdbcTemplate;

    public SchemaVerificationRunner(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        log.info("========================================");
        log.info("Database Schema Verification");
        log.info("========================================");

        try {
            // Check departments table schema
            log.info("Checking departments table schema...");
            List<Map<String, Object>> deptColumns = jdbcTemplate.queryForList(
                    "SELECT column_name, data_type, is_nullable " +
                            "FROM information_schema.columns " +
                            "WHERE table_name = 'departments' " +
                            "ORDER BY ordinal_position");

            log.info("Departments table columns:");
            for (Map<String, Object> column : deptColumns) {
                log.info("  - {} ({}) {}",
                        column.get("column_name"),
                        column.get("data_type"),
                        "YES".equals(column.get("is_nullable")) ? "NULL" : "NOT NULL");
            }

            // Check users.department_id
            log.info("\nChecking users.department_id...");
            List<Map<String, Object>> usersDeptCol = jdbcTemplate.queryForList(
                    "SELECT data_type FROM information_schema.columns " +
                            "WHERE table_name = 'users' AND column_name = 'department_id'");
            if (!usersDeptCol.isEmpty()) {
                log.info("  users.department_id type: {}", usersDeptCol.get(0).get("data_type"));
            } else {
                log.warn("  users.department_id column not found");
            }

            // Check student_profiles.department_id
            log.info("\nChecking student_profiles.department_id...");
            List<Map<String, Object>> studentsDeptCol = jdbcTemplate.queryForList(
                    "SELECT data_type FROM information_schema.columns " +
                            "WHERE table_name = 'student_profiles' AND column_name = 'department_id'");
            if (!studentsDeptCol.isEmpty()) {
                log.info("  student_profiles.department_id type: {}", studentsDeptCol.get(0).get("data_type"));
            } else {
                log.warn("  student_profiles.department_id column not found");
            }

            // Check jobs.allowed_dept_ids
            log.info("\nChecking jobs.allowed_dept_ids...");
            List<Map<String, Object>> jobsDeptCol = jdbcTemplate.queryForList(
                    "SELECT data_type FROM information_schema.columns " +
                            "WHERE table_name = 'jobs' AND column_name = 'allowed_dept_ids'");
            if (!jobsDeptCol.isEmpty()) {
                log.info("  jobs.allowed_dept_ids type: {}", jobsDeptCol.get(0).get("data_type"));
            } else {
                log.warn("  jobs.allowed_dept_ids column not found");
            }

            // Check foreign key constraints
            log.info("\nChecking foreign key constraints...");
            List<Map<String, Object>> fks = jdbcTemplate.queryForList(
                    "SELECT tc.constraint_name, tc.table_name, kcu.column_name " +
                            "FROM information_schema.table_constraints AS tc " +
                            "JOIN information_schema.key_column_usage AS kcu " +
                            "  ON tc.constraint_name = kcu.constraint_name " +
                            "WHERE tc.constraint_type = 'FOREIGN KEY' " +
                            "  AND kcu.column_name LIKE '%department%'");

            for (Map<String, Object> fk : fks) {
                log.info("  - {}.{} ({})",
                        fk.get("table_name"),
                        fk.get("column_name"),
                        fk.get("constraint_name"));
            }

            log.info("========================================");
            log.info("Schema verification complete");
            log.info("========================================");

        } catch (Exception e) {
            log.error("Error during schema verification: {}", e.getMessage(), e);
        }
    }
}
