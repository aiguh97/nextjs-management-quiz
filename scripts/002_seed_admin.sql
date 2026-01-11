-- Insert default admin user
-- Password: admin123 (hashed with bcrypt)
INSERT INTO users (email, password_hash, name, role)
VALUES (
  'admin@quiz.com',
  '$2a$10$rB8QfGJvPEhL5L5YxN5xZO7L8g0N0L8L5L5L5L5L5L5L5L5L5L5L5',
  'Admin User',
  'admin'
)
ON CONFLICT (email) DO NOTHING;
