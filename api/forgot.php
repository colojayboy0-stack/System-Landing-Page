<?php
/*
 * Start a password reset.
 * The response is always the same, so nobody can use this form to find out which emails have accounts.
 * XAMPP has no mail server, so the reset link is written to storage/reset-links.log.
 * (Turn on 'mail_enabled' in api/inc/config.php once you have real email sending.)
 */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();

$email = clean_email(input()['email'] ?? '');
if ($email === null) {
    fail('Enter a valid email address.', 422, ['email' => 'Enter a valid email address.']);
}
$generic = ['ok' => true, 'message' => 'If an account exists for that email, a reset link is on its way.'];

$st = db()->prepare('SELECT id, name FROM users WHERE email = ? LIMIT 1');
$st->execute([$email]);
$user = $st->fetch();
if (!$user) {
    json_out($generic);
}

/* at most one new link per minute per account */
$recent = db()->prepare('SELECT COUNT(*) FROM password_resets WHERE user_id = ? AND created_at > ?');
$recent->execute([$user['id'], now(-60)]);
if ((int) $recent->fetchColumn() > 0) {
    json_out($generic);
}

db()->prepare('DELETE FROM password_resets WHERE user_id = ?')->execute([$user['id']]);

$token = bin2hex(random_bytes(32));
db()->prepare('INSERT INTO password_resets (user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)')
    ->execute([$user['id'], hash('sha256', $token), now(cfg('reset_minutes') * 60), now()]);

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$base   = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME']))), '/');
$link   = $scheme . '://' . $_SERVER['HTTP_HOST'] . $base . '/reset.html?token=' . $token;

@file_put_contents(
    dirname(__DIR__) . '/storage/reset-links.log',
    '[' . now() . '] ' . $email . ' -> ' . $link . "\n",
    FILE_APPEND
);

if (cfg('mail_enabled')) {
    $body = "Hello " . $user['name'] . ",\n\nUse this link to choose a new password (valid for "
          . cfg('reset_minutes') . " minutes):\n" . $link . "\n\nIf you did not ask for this, you can ignore this email.";
    @mail($email, 'Reset your password', $body, 'From: ' . cfg('mail_from'));
}

json_out($generic);
