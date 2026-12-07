<?php
/* Sign in with email + password. */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();

$in       = input();
$email    = clean_email($in['email'] ?? '');
$pass     = (string) ($in['password'] ?? '');
$remember = !empty($in['remember']);

if ($email === null || $pass === '') {
    fail('Enter your email and password.', 422);
}

$ip = client_ip();
if (login_locked($email, $ip)) {
    fail('Too many failed attempts. Please try again in ' . cfg('lock_minutes') . ' minutes.', 429);
}

$st = db()->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
$st->execute([$email]);
$user = $st->fetch();

/* always run password_verify so the response time does not reveal whether the email exists */
$dummy = '$2y$10$wYnl3Tpq54kE97H87IKLS.6xIHCIooj2NepxdGHveQYy9B6On9Mhq';
$valid = password_verify($pass, $user ? $user['password_hash'] : $dummy);

if (!$user || !$valid) {
    record_attempt($email, $ip, false);
    fail('Incorrect email or password.', 401);
}

record_attempt($email, $ip, true);
db()->prepare('DELETE FROM login_attempts WHERE email = ? AND success = 0')->execute([$email]);

if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
    db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($pass, PASSWORD_DEFAULT), $user['id']]);
}
db()->prepare('UPDATE users SET last_login_at = ? WHERE id = ?')->execute([now(), $user['id']]);

start_user_session($user['id'], $remember);
json_out(['ok' => true, 'message' => 'Signed in.', 'user' => public_user($user)]);
