-- Insert a test user (password bcrypt for: password123), role matches User.role
INSERT IGNORE INTO users (name, email, password, role)
VALUES (
  'Test User',
  'test@example.com',
  '$2a$10$XURPShQNCsLjp1ESc2laoObo9QZDhxz73hJPaEv7/cBha4pk0AgP.',
  'ADMIN'
);
