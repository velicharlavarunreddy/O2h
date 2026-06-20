-- schema.sql
-- Run this code inside your MySQL server to set up the database, tables, and seed data.

-- 1. Create and select the database
CREATE DATABASE IF NOT EXISTS `task_manager`;
USE `task_manager`;

-- 2. Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Create Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'Pending',
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Seed Default User (username: student, password: password123)
-- The password hash here represents 'password123' encrypted with bcrypt
INSERT INTO users (username, password) 
VALUES ('student', '$2a$10$vI8aWBndwE4V.c25jM4w/.m7g0.cT2vW9uW519.bA5/8cT9UfD5p.')
ON DUPLICATE KEY UPDATE username=username;

-- 5. Seed Initial Study-Related Tasks
INSERT INTO tasks (title, description, status, user_id) VALUES
('Study React Hooks', 'Learn how useState and useEffect hooks work to handle state changes in functional components.', 'Pending', (SELECT id FROM users WHERE username = 'student')),
('MySQL Join Practice', 'Review INNER, LEFT, RIGHT, and FULL OUTER joins syntax with real examples.', 'In Progress', (SELECT id FROM users WHERE username = 'student')),
('Prepare JWT Auth Notes', 'Draft documentation explaining stateless JWT authorization flow in Node.js.', 'Completed', (SELECT id FROM users WHERE username = 'student')),
('Revise DSA Algorithms', 'Review binary search and merge sort algorithms complexity and write Javascript implementation.', 'Pending', (SELECT id FROM users WHERE username = 'student'));
