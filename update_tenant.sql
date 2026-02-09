-- Update user to use default tenant ID
UPDATE users 
SET tenant_id = '00000000-0000-0000-0000-000000000000'::uuid
WHERE email='superadmin@placement-os.com';

-- Verify
SELECT id, tenant_id, email, role, password_hash FROM users WHERE email='superadmin@placement-os.com';
