UPDATE users 
SET password_hash = '$2b$12$0tLxd.g2HBYYZtXSdUHnC.F3U3LmgcpSf6pVU5aQU0Ri0CxXpKhJ2' 
WHERE email='superadmin@placement-os.com';

SELECT email, password_hash FROM users WHERE email='superadmin@placement-os.com';
