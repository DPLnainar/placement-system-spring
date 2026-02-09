-- Insert superadmin user with bcrypt password: InitialSecurePass123!
-- Hash generated using bcrypt: $2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2
INSERT INTO users (
  id, 
  tenant_id, 
  email, 
  password_hash, 
  first_name, 
  last_name, 
  phone_number, 
  role, 
  is_verified, 
  is_active, 
  created_at, 
  updated_at
) 
VALUES (
  'a0000000-0000-0000-0000-000000000001'::uuid,
  'f47ac10b-58cc-4372-a567-0e02b2c3d479'::uuid,
  'superadmin@placement-os.com',
  '$2a$10$slYQmyNdGzin7olVnTFN5OPST9/PgBkqquzi.Ss7KIUgO2t0jKMm2',
  'Super',
  'Admin',
  '9999999999',
  'ADMIN',
  true,
  true,
  NOW(),
  NOW()
)
ON CONFLICT (tenant_id, email) DO NOTHING;

-- Verify insertion
SELECT id, email, role, is_active FROM users WHERE email = 'superadmin@placement-os.com';
