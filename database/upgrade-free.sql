-- OPTIONAL. Business edition (v9): makes every course free in the database.
-- The website already shows "Free" everywhere, so this only tidies up the stored prices.
-- Run once in phpMyAdmin > SQL tab.
USE professional_lms;
UPDATE courses SET price = 0;
