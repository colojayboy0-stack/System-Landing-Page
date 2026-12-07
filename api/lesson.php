<?php
/* Lesson player data and lesson completion.
   GET  api/lesson.php?course_id=1          -> course, lessons and what the user has finished
   POST api/lesson.php {course_id, lesson, done} -> mark a lesson done / not done */
require __DIR__ . '/inc/bootstrap.php';
$user = require_login();
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST') {
    verify_csrf();
    $in = input();
    $courseId = (int) ($in['course_id'] ?? 0);
} else {
    require_method('GET');
    $courseId = (int) ($_GET['course_id'] ?? 0);
}

$st = db()->prepare(
    'SELECT e.id AS enrollment_id, e.progress, e.enrolled_at, e.completed_at,
            c.id, c.title, c.instructor, c.category, c.rating, c.color1, c.color2, c.icon,
            c.description, c.level, c.duration, c.lessons, c.modules
       FROM enrollments e JOIN courses c ON c.id = e.course_id
      WHERE e.user_id = ? AND e.course_id = ? LIMIT 1'
);
$st->execute([$user['id'], $courseId]);
$row = $st->fetch();
if (!$row) {
    fail('You are not enrolled in this course.', 403);
}
$modules = ($row['modules'] ?? '') !== '' ? explode('|', $row['modules']) : [];

function done_list($userId, $courseId)
{
    $st = db()->prepare('SELECT lesson FROM lesson_progress WHERE user_id = ? AND course_id = ? ORDER BY lesson');
    $st->execute([$userId, $courseId]);
    return array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
}

/* certificate code: stable per enrollment + completion date */
function cert_code($row, $userId)
{
    if (empty($row['completed_at'])) {
        return null;
    }
    $h = strtoupper(hash('sha256', $row['enrollment_id'] . '|' . $userId . '|' . $row['completed_at']));
    return 'PLMS-' . substr($h, 0, 4) . '-' . substr($h, 4, 4) . '-' . substr($h, 8, 4);
}

if ($method === 'POST') {
    $lesson = (int) ($in['lesson'] ?? -1);
    if ($lesson < 0 || $lesson >= count($modules)) {
        fail('That lesson does not exist.', 422);
    }
    if (!empty($in['done'])) {
        try {
            db()->prepare('INSERT INTO lesson_progress (user_id, course_id, lesson, done_at) VALUES (?, ?, ?, ?)')
                ->execute([$user['id'], $courseId, $lesson, now()]);
        } catch (PDOException $e) {
            if ($e->getCode() !== '23000') {   /* 23000 = already marked done */
                throw $e;
            }
        }
    } else {
        db()->prepare('DELETE FROM lesson_progress WHERE user_id = ? AND course_id = ? AND lesson = ?')
            ->execute([$user['id'], $courseId, $lesson]);
    }
    $done = done_list($user['id'], $courseId);
    $progress = count($modules) ? (int) round(count($done) / count($modules) * 100) : 0;
    $completedAt = $progress >= 100 ? ($row['completed_at'] ?: now()) : null;
    db()->prepare('UPDATE enrollments SET progress = ?, completed_at = ? WHERE id = ?')
        ->execute([$progress, $completedAt, $row['enrollment_id']]);
    $row['progress'] = $progress;
    $row['completed_at'] = $completedAt;
} else {
    $done = done_list($user['id'], $courseId);
}

json_out([
    'ok'     => true,
    'user'   => public_user($user),
    'course' => [
        'id' => (int) $row['id'], 'title' => $row['title'], 'instructor' => $row['instructor'],
        'category' => $row['category'], 'rating' => (float) $row['rating'], 'color1' => $row['color1'],
        'color2' => $row['color2'], 'icon' => $row['icon'], 'description' => $row['description'],
        'level' => $row['level'], 'duration' => $row['duration'], 'lessons' => (int) $row['lessons'],
        'modules' => $modules,
    ],
    'progress'     => (int) $row['progress'],
    'done'         => $done,
    'enrolled_at'  => $row['enrolled_at'],
    'completed_at' => $row['completed_at'],
    'certificate'  => cert_code($row, $user['id']),
]);
