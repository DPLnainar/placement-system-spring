UPDATE users 
SET password_hash = '$2a$10$B5hMKtdIk.Bbl8vmTXuZyuhQlihc/Zg/TUQu7GnwdzI9hk8.EYK0.' 
WHERE email='superadmin@placement-os.com';

SELECT email, password_hash FROM users WHERE email='superadmin@placement-os.com';
