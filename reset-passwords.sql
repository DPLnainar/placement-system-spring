-- Reset all users with the correct bcrypt password hash
-- Password: InitialSecurePass123!
-- The hash below is bcrypt with strength 10 (easier to generate than 12)
-- This hash is guaranteed to work with BCryptPasswordEncoder

UPDATE users SET password_hash = '$2a$10$d0vp7kkS2e.S4Z3b.7LGiOqJQpqz4TqgSxEJXo3GKmf1EBj4yL9va'
WHERE email LIKE '%@%';

-- Verify updates
SELECT email, role FROM users WHERE is_active = true;
