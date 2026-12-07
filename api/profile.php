<?php
/* Update the signed-in user's name, or change their password.
   POST {action:"name", name}
   POST {action:"password", current_password, password, password_confirmation} */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();
$user = require_login();
$in = input();

if (($in['action'] ?? '') === 'name') {
    $name = clean_text($in['name'] ?? '', 2, 100);
    if ($name === null) {
        fail('Please enter your full name (2 to 100 characters).', 422, ['name' => 'Please enter your full name.']);
    }
    db()->prepare('UPDATE users SET name = ? WHERE id = ?')->execute([$name, $user['id']]);
    $user['name'] = $name;
    json_out(['ok' => true, 'message' => 'Your name has been updated.', 'user' => public_user($user)]);
}

if (($in['action'] ?? '') === 'password') {
    $st = db()->prepare('SELECT password_hash FROM users WHERE id = ? LIMIT 1');
    $st->execute([$user['id']]);
    $hash = $st->fetchColumn();
    if (!password_verify((string) ($in['current_password'] ?? ''), $hash)) {
        fail('Your current password is incorrect.', 422, ['current_password' => 'Your current password is incorrect.']);
    }
    $pw = (string) ($in['password'] ?? '');
    if ($problem = password_problem($pw)) {
        fail($problem, 422, ['password' => $problem]);
    }
    if ($pw !== (string) ($in['password_confirmation'] ?? '')) {
        fail('Passwords do not match.', 422, ['password_confirmation' => 'Passwords do not match.']);
    }
    db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($pw, PASSWORD_DEFAULT), $user['id']]);
    session_regenerate_id(true);
    json_out(['ok' => true, 'message' => 'Your password has been changed.']);
}

fail('Unknown action.', 400);
