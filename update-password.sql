-- Update with a known good hash
-- This hash is: $2a$10$YN4L5q6A6.Dno3o.8DQ6POlCkwI.KXaApMWmxfLcOvJ6rVmfvPnTe
-- Which is "password123" hashed with BCrypt strength 10
UPDATE users SET password_hash = '$2a$10$YN4L5q6A6.Dno3o.8DQ6POlCkwI.KXaApMWmxfLcOvJ6rVmfvPnTe' WHERE email='superadmin@placement-os.com';
SELECT id, email, password_hash FROM users WHERE email='superadmin@placement-os.com';
