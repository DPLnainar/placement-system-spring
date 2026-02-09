-- Create new PostgreSQL user for placement backend
CREATE USER placement_admin WITH PASSWORD 'PlacementSecure123!';

-- Create new database for placement backend
CREATE DATABASE placement_db OWNER placement_admin;

-- Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON DATABASE placement_db TO placement_admin;

-- Grant all privileges on all tables in the database (for future tables)
\c placement_db
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO placement_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO placement_admin;
