-- Add password column for local/admin authentication
ALTER TABLE users ADD COLUMN password VARCHAR(255);
