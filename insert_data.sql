INSERT INTO tenants (id, name, domain_url, subscription_status, is_active, created_at, updated_at) 
VALUES ('f47ac10b-58cc-4372-a567-0e02b2c3d479'::uuid, 'Default Tenant', 'localhost', 'ACTIVE', true, NOW(), NOW()) 
ON CONFLICT DO NOTHING;

INSERT INTO departments (id, tenant_id, name, code, description, is_active, created_at, updated_at) 
VALUES ('d0000000-0000-0000-0000-000000000001'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479'::uuid, 'Administration', 'ADMIN', 'Admin Department', true, NOW(), NOW()) 
ON CONFLICT DO NOTHING;

INSERT INTO users (id, tenant_id, dept_id, email, password_hash, first_name, last_name, phone_number, role, is_verified, is_active, created_at, updated_at) 
VALUES ('a0000000-0000-0000-0000-000000000001'::uuid, 'f47ac10b-58cc-4372-a567-0e02b2c3d479'::uuid, 'd0000000-0000-0000-0000-000000000001'::uuid, 'superadmin@placement-os.com', '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2', 'Super', 'Admin', '9999999999', 'ADMIN', true, true, NOW(), NOW()) 
ON CONFLICT DO NOTHING;

SELECT COUNT(*) as tenant_count FROM tenants;
SELECT COUNT(*) as user_count FROM users;
SELECT email, role, is_active FROM users WHERE email='superadmin@placement-os.com';
