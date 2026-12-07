-- Run this ONLY if you imported an older schema.sql (v4 to v7). Adds lesson progress + course completion.
-- If you never ran upgrade-course-details.sql, run that one first.
USE professional_lms;

ALTER TABLE enrollments ADD COLUMN completed_at DATETIME NULL;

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
