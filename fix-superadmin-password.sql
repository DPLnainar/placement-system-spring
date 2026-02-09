UPDATE users 
SET password_hash = '$2a$10$Q0cqghIsJwjKMqSMMUBPheMzFkHsQqnbCZqSO5j5tHkDaJy2x4zWe' 
WHERE email='superadmin@placement-os.com';

SELECT email, role, password_hash FROM users;
