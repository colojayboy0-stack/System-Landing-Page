-- =====================================================
-- Professional LMS Platform - database schema (MySQL / MariaDB)
-- Import this file in phpMyAdmin: Import > Choose file > Go
-- =====================================================

CREATE DATABASE IF NOT EXISTS professional_lms
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE professional_lms;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(190)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('student','professional','business','instructor','admin') NOT NULL DEFAULT 'student',
  created_at    DATETIME      NOT NULL,
  last_login_at DATETIME      NULL,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS login_attempts (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(190) NOT NULL,
  ip         VARCHAR(45)  NOT NULL,
  success    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL,
  KEY idx_attempts_email (email, created_at),
  KEY idx_attempts_ip (ip, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  token_hash CHAR(64)     NOT NULL,
  expires_at DATETIME     NOT NULL,
  used_at    DATETIME     NULL,
  created_at DATETIME     NOT NULL,
  UNIQUE KEY uq_reset_token (token_hash),
  CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS courses (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(160)  NOT NULL,
  instructor VARCHAR(100)  NOT NULL,
  category   VARCHAR(40)   NOT NULL,
  rating     DECIMAL(2,1)  NOT NULL DEFAULT 4.5,
  price      DECIMAL(8,2)  NOT NULL DEFAULT 0.00,
  color1     CHAR(7)       NOT NULL,
  color2     CHAR(7)       NOT NULL,
  icon       VARCHAR(8)    NOT NULL DEFAULT '',
  description TEXT         NULL,
  level      VARCHAR(30)   NOT NULL DEFAULT 'All levels',
  duration   VARCHAR(30)   NOT NULL DEFAULT '',
  lessons    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  outcomes   TEXT          NULL,
  modules    TEXT          NULL,
  created_at DATETIME      NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS enrollments (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  course_id   INT UNSIGNED NOT NULL,
  progress    TINYINT UNSIGNED NOT NULL DEFAULT 0,
  enrolled_at DATETIME     NOT NULL,
  completed_at DATETIME    NULL,
  UNIQUE KEY uq_enroll (user_id, course_id),
  CONSTRAINT fk_enroll_user   FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  CONSTRAINT fk_enroll_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lesson_progress (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  course_id  INT UNSIGNED NOT NULL,
  lesson     SMALLINT UNSIGNED NOT NULL,
  done_at    DATETIME     NOT NULL,
  UNIQUE KEY uq_lesson (user_id, course_id, lesson),
  CONSTRAINT fk_lp_user   FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  CONSTRAINT fk_lp_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS demo_requests (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(190)  NOT NULL,
  org        VARCHAR(150)  NOT NULL,
  size       VARCHAR(20)   NOT NULL,
  message    TEXT          NULL,
  ip         VARCHAR(45)   NOT NULL,
  created_at DATETIME      NOT NULL,
  KEY idx_demo_ip (ip, created_at)
) ENGINE=InnoDB;

-- sample courses (edit or add your own in phpMyAdmin > courses)
INSERT INTO courses (title, instructor, category, rating, price, color1, color2, icon, description, level, duration, lessons, outcomes, modules, created_at) VALUES
('The Complete Web Development Course', 'Jayboy', 'Development', 4.8, 49.99, '#ff7a18', '#af002d', '</>', 'Build real websites from scratch, starting with HTML and CSS and finishing with a working JavaScript and PHP project you can show to employers.', 'Beginner', '32 hours', 86, 'Write clean, responsive HTML and CSS|Add interactivity with JavaScript|Connect a PHP and MySQL back-end|Publish your finished project online', 'Web fundamentals and tooling|HTML and semantic markup|CSS layouts, Flexbox and Grid|JavaScript essentials|PHP and MySQL back-end|Capstone: build and deploy a site', NOW()),
('Benefits of Coding Learning Materials', 'Israel', 'Business', 5.0, 49.99, '#11998e', '#38ef7d', '{ }', 'See how coding skills raise productivity in business teams and how to create learning materials that help staff pick up technical skills quickly.', 'All levels', '12 hours', 34, 'Explain the business value of coding skills|Plan a training path for your team|Create clear technical learning materials|Measure learning results', 'Why coding matters for business|Identify skill gaps|Design effective learning materials|Delivering and tracking training|Case studies and templates', NOW()),
('The Peak of Coding Mastery', 'Nery', 'Development', 4.9, 39.99, '#3b63ff', '#1a1f5a', '01', 'Move beyond the basics with clean architecture, algorithms, testing and debugging habits used by professional developers.', 'Advanced', '28 hours', 64, 'Structure larger programs cleanly|Apply core algorithms and data structures|Write automated tests|Debug and refactor with confidence', 'Clean code principles|Data structures and algorithms|Design patterns|Testing and debugging|Performance and refactoring|Final mastery project', NOW()),
('Become a Full Stack Developer', 'Caspe', 'Development', 4.8, 49.99, '#00c6ff', '#0072ff', 'JS', 'Learn the whole stack: front-end interfaces, server-side logic, databases and deployment, all in one guided path.', 'Intermediate', '40 hours', 110, 'Build responsive front-end interfaces|Create secure back-end APIs|Design and query relational databases|Deploy a full application', 'Front-end foundations|JavaScript in depth|Server-side programming|Databases and SQL|Authentication and security|Deployment and capstone', NOW()),
('UI/UX Design Fundamentals', 'Mira', 'Design', 4.7, 44.99, '#f953c6', '#b91d73', 'Aa', 'Learn how to research users, sketch ideas and design interfaces that are easy and pleasant to use.', 'Beginner', '18 hours', 48, 'Run simple user research|Sketch and prototype ideas quickly|Choose colors, type and layout with purpose|Test designs with real users', 'Design thinking basics|User research|Wireframes and prototypes|Visual design|Usability testing', NOW()),
('Digital Marketing Essentials', 'Caspe', 'Marketing', 4.6, 34.99, '#f7971e', '#ffd200', '%', 'Understand the main online marketing channels and learn to plan, run and measure a simple campaign.', 'Beginner', '14 hours', 40, 'Plan a marketing campaign|Understand SEO and content basics|Run social and email campaigns|Read analytics and improve results', 'Marketing foundations|SEO and content|Social media marketing|Email marketing|Analytics and reporting', NOW()),
('Python for Data Analysis', 'Ravi', 'Development', 4.9, 54.99, '#4776e6', '#8e54e9', 'Py', 'Use Python to clean, explore and visualize data, and turn raw numbers into clear findings.', 'Intermediate', '30 hours', 72, 'Clean and prepare messy data|Analyze data with pandas|Create charts that tell a story|Present clear findings', 'Python refresher|NumPy and pandas|Data cleaning|Visualization|Statistics basics|Final data project', NOW()),
('Project Management Essentials', 'Lena', 'Business', 4.7, 42.99, '#0f2027', '#2c5364', 'PM', 'Learn the core tools of project management: planning, scheduling, managing risk and leading a team to deliver on time.', 'Beginner', '16 hours', 44, 'Define scope, goals and deliverables|Build schedules and budgets|Identify and manage risks|Lead and communicate with your team', 'Project basics|Planning and scope|Scheduling and budgeting|Risk and quality|Leading the team', NOW());

-- Every course is free (no subscriptions)
UPDATE courses SET price = 0;
