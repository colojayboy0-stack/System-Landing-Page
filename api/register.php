<?php
/* Create a new account, then sign the user in. */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();

$in    = input();
$name  = clean_text($in['name'] ?? '', 2, 100);
$email = clean_email($in['email'] ?? '');
$role  = (string) ($in['role'] ?? '');
$pass  = (string) ($in['password'] ?? '');
$pass2 = (string) ($in['password_confirmation'] ?? '');
$terms = !empty($in['terms']);

$errors = [];
if ($name === null)  { $errors['name']  = 'Please enter your full name.'; }
if ($email === null) { $errors['email'] = 'Enter a valid email address.'; }
if (!in_array($role, ['student', 'professional', 'business', 'instructor'], true)) {
    $errors['role'] = 'Please choose one.';
}
if (($problem = password_problem($pass)) !== null) { $errors['password'] = $problem; }
if ($pass !== $pass2) { $errors['password_confirmation'] = 'Passwords do not match.'; }
if (!$terms) { $errors['terms'] = 'You must accept the terms.'; }
if ($errors) {
    fail('Please fix the highlighted fields.', 422, $errors);
}

$exists = db()->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$exists->execute([$email]);
if ($exists->fetch()) {
    fail('Please fix the highlighted fields.', 422, ['email' => 'This email is already registered.']);
}

$hash = password_hash($pass, PASSWORD_DEFAULT);
try {
    $st = db()->prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)');
    $st->execute([$name, $email, $hash, $role, now()]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {   /* someone registered the same email a split second earlier */
        fail('Please fix the highlighted fields.', 422, ['email' => 'This email is already registered.']);
    }
    throw $e;
}
$id = (int) db()->lastInsertId();

start_user_session($id);
json_out(['ok' => true, 'message' => 'Account created.', 'user' => ['id' => $id, 'name' => $name, 'email' => $email, 'role' => $role]], 201);
