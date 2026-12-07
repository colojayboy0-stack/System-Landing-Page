<?php
/* Finish a password reset using the link sent by forgot.php. */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();

$in    = input();
$token = (string) ($in['token'] ?? '');
$pass  = (string) ($in['password'] ?? '');
$pass2 = (string) ($in['password_confirmation'] ?? '');

if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
    fail('This reset link is invalid or has expired.', 422);
}
$errors = [];
if (($problem = password_problem($pass)) !== null) { $errors['password'] = $problem; }
if ($pass !== $pass2) { $errors['password_confirmation'] = 'Passwords do not match.'; }
if ($errors) {
    fail('Please fix the highlighted fields.', 422, $errors);
}

$st = db()->prepare('SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? LIMIT 1');
$st->execute([hash('sha256', $token), now()]);
$row = $st->fetch();
if (!$row) {
    fail('This reset link is invalid or has expired.', 422);
}

$pdo = db();
$pdo->beginTransaction();
$pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($pass, PASSWORD_DEFAULT), $row['user_id']]);
$pdo->prepare('UPDATE password_resets SET used_at = ? WHERE id = ?')->execute([now(), $row['id']]);
$pdo->prepare('DELETE FROM login_attempts WHERE email = (SELECT email FROM users WHERE id = ?)')->execute([$row['user_id']]);
$pdo->commit();

json_out(['ok' => true, 'message' => 'Your password has been updated. You can sign in now.']);
