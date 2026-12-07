<?php
/* Sign out and destroy the session. */
require __DIR__ . '/inc/bootstrap.php';
require_method('POST');
verify_csrf();

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires'  => time() - 3600,
        'path'     => $p['path'],
        'secure'   => $p['secure'],
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}
session_destroy();
json_out(['ok' => true, 'message' => 'Signed out.']);
