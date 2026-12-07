<?php
/* Public list of courses for the landing page and dashboard. */
require __DIR__ . '/inc/bootstrap.php';
require_method('GET');

$rows = db()->query(
    'SELECT id, title, instructor, category, rating, price, color1, color2, icon,
            description, level, duration, lessons, outcomes, modules FROM courses ORDER BY id'
)->fetchAll();
foreach ($rows as &$r) {
    $r['id']     = (int) $r['id'];
    $r['rating'] = (float) $r['rating'];
    $r['price']  = (float) $r['price'];
    $r['lessons'] = (int) $r['lessons'];
    $r['outcomes'] = $r['outcomes'] !== null && $r['outcomes'] !== '' ? explode('|', $r['outcomes']) : [];
    $r['modules']  = $r['modules']  !== null && $r['modules']  !== '' ? explode('|', $r['modules'])  : [];
}
unset($r);

json_out(['ok' => true, 'courses' => $rows]);
