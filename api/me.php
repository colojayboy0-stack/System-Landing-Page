<?php
/* Who is signed in? Also returns the user's enrolled courses. */
require __DIR__ . '/inc/bootstrap.php';
require_method('GET');

$user = current_user();
if (!$user) {
    json_out(['ok' => true, 'user' => null, 'enrollments' => []]);
}

$st = db()->prepare(
    'SELECT e.course_id, e.progress, e.enrolled_at, e.completed_at,
            c.title, c.instructor, c.category, c.rating, c.price, c.color1, c.color2, c.icon
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
      WHERE e.user_id = ?
      ORDER BY e.enrolled_at DESC, e.id DESC'
);
$st->execute([$user['id']]);
$rows = $st->fetchAll();
foreach ($rows as &$r) {
    $r['course_id'] = (int) $r['course_id'];
    $r['progress']  = (int) $r['progress'];
    $r['rating']    = (float) $r['rating'];
    $r['price']     = (float) $r['price'];
}
unset($r);

json_out(['ok' => true, 'user' => public_user($user), 'enrollments' => $rows]);
