<?php
/* Save a "Request a demo" form submission. View them in phpMyAdmin > demo_requests. */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();

$in    = input();
$name  = clean_text($in['name'] ?? '', 2, 100);
$email = clean_email($in['email'] ?? '');
$org   = clean_text($in['org'] ?? '', 2, 150);
$size  = (string) ($in['size'] ?? '');
$msg   = trim((string) ($in['msg'] ?? ''));

$errors = [];
if ($name === null)  { $errors['name']  = 'Please enter your name.'; }
if ($email === null) { $errors['email'] = 'Enter a valid email address.'; }
if ($org === null)   { $errors['org']   = 'Please enter your organization.'; }
if (!in_array($size, ['1 - 50', '51 - 200', '201 - 1,000', '1,000+'], true)) { $errors['size'] = 'Choose a team size.'; }
if (mb_strlen($msg) > 2000) { $errors['msg'] = 'Message is too long (2000 characters maximum).'; }
if ($errors) {
    fail('Please fix the highlighted fields.', 422, $errors);
}

/* basic spam protection: 5 requests per hour per visitor */
$ip = client_ip();
$st = db()->prepare('SELECT COUNT(*) FROM demo_requests WHERE ip = ? AND created_at > ?');
$st->execute([$ip, now(-3600)]);
if ((int) $st->fetchColumn() >= 5) {
    fail('Too many requests. Please try again later.', 429);
}

db()->prepare('INSERT INTO demo_requests (name, email, org, size, message, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    ->execute([$name, $email, $org, $size, $msg, $ip, now()]);

json_out(['ok' => true, 'message' => 'Thank you! Our team will contact you shortly.'], 201);
