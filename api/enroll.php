<?php
/* Enroll the signed-in user in a course. */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();
$user = require_login();

$courseId = (int) (input()['course_id'] ?? 0);
if ($courseId < 1) {
    fail('Choose a course.', 422);
}

$st = db()->prepare('SELECT id, title FROM courses WHERE id = ? LIMIT 1');
$st->execute([$courseId]);
$course = $st->fetch();
if (!$course) {
    fail('That course does not exist.', 404);
}

try {
    $ins = db()->prepare('INSERT INTO enrollments (user_id, course_id, progress, enrolled_at) VALUES (?, ?, 0, ?)');
    $ins->execute([$user['id'], $courseId, now()]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {   /* already enrolled */
        json_out(['ok' => true, 'message' => 'You are already enrolled in ' . $course['title'] . '.', 'already' => true]);
    }
    throw $e;
}
json_out(['ok' => true, 'message' => 'Enrolled in ' . $course['title'] . '!']);
