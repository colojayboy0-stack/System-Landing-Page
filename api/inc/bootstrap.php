<?php
/*
 * Shared helpers used by every API file:
 * sessions, JSON output, database connection, CSRF check, validation, rate limiting.
 */

$GLOBALS['LMS_CONFIG'] = require __DIR__ . '/config.php';

function cfg($key)
{
    return $GLOBALS['LMS_CONFIG'][$key];
}

date_default_timezone_set(cfg('timezone'));
ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

/* ---------- output ---------- */
function json_out($data, $status = 200)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail($message, $status = 400, $errors = null)
{
    $out = ['ok' => false, 'message' => $message];
    if ($errors) {
        $out['errors'] = $errors;
    }
    json_out($out, $status);
}

function log_error($e)
{
    $file = dirname(__DIR__, 2) . '/storage/error.log';
    @file_put_contents($file, '[' . date('Y-m-d H:i:s') . '] ' . get_class($e) . ': ' . $e->getMessage() . "\n", FILE_APPEND);
}

set_exception_handler(function ($e) {
    log_error($e);
    $msg = 'Server error. Please try again.';
    if (cfg('debug') && $e instanceof PDOException) {
        $msg = 'Database problem: make sure MySQL is running in XAMPP, you imported database/schema.sql in phpMyAdmin, '
             . 'and the settings in api/inc/config.php are correct.';
    }
    fail($msg, 500);
});

/* ---------- session ---------- */
$https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
ini_set('session.use_strict_mode', '1');
ini_set('session.gc_maxlifetime', (string) (30 * 24 * 3600));
session_name(cfg('session_name'));
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'secure'   => $https,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

/* ---------- database ---------- */
function db()
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = cfg('db_dsn');
        if (!$dsn) {
            $dsn = 'mysql:host=' . cfg('db_host') . ';port=' . cfg('db_port') . ';dbname=' . cfg('db_name') . ';charset=utf8mb4';
        }
        $pdo = new PDO($dsn, cfg('db_user'), cfg('db_pass'), [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

function now($offsetSeconds = 0)
{
    return date('Y-m-d H:i:s', time() + $offsetSeconds);
}

/* ---------- request helpers ---------- */
function require_method($method)
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        header('Allow: ' . $method);
        fail('Method not allowed.', 405);
    }
}

function input()
{
    static $data = null;
    if ($data === null) {
        $decoded = json_decode(file_get_contents('php://input'), true);
        $data = is_array($decoded) ? $decoded : $_POST;
    }
    return $data;
}

function verify_csrf()
{
    /* 1. the request must come from our own site */
    if (!empty($_SERVER['HTTP_ORIGIN'])) {
        $o = parse_url($_SERVER['HTTP_ORIGIN']);
        $origin = ($o['host'] ?? '') . (isset($o['port']) ? ':' . $o['port'] : '');
        if (strcasecmp($origin, $_SERVER['HTTP_HOST'] ?? '') !== 0) {
            fail('Request blocked.', 403);
        }
    }
    /* 2. and carry the token that belongs to this session */
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $have = $_SESSION['csrf'] ?? '';
    if ($have === '' || !hash_equals($have, $sent)) {
        fail('Your session expired. Please refresh the page and try again.', 419);
    }
}

function client_ip()
{
    return substr($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0', 0, 45);
}

/* ---------- validation ---------- */
function clean_email($v)
{
    $v = strtolower(trim((string) $v));
    return (strlen($v) <= 190 && filter_var($v, FILTER_VALIDATE_EMAIL)) ? $v : null;
}

function clean_text($v, $min, $max)
{
    $v = trim(preg_replace('/\s+/u', ' ', (string) $v));
    $len = mb_strlen($v);
    return ($len >= $min && $len <= $max) ? $v : null;
}

/* returns an error message or null when the password is acceptable */
function password_problem($pw)
{
    if (strlen($pw) < 8) {
        return 'Use at least 8 characters.';
    }
    if (strlen($pw) > 72) {
        return 'Password is too long (72 characters maximum).';
    }
    if (!preg_match('/[A-Za-z]/', $pw) || !preg_match('/\d/', $pw)) {
        return 'Use letters and numbers.';
    }
    return null;
}

/* ---------- users ---------- */
function public_user($row)
{
    return [
        'id'         => (int) $row['id'],
        'name'       => $row['name'],
        'email'      => $row['email'],
        'role'       => $row['role'],
        'created_at' => $row['created_at'],
    ];
}

function current_user()
{
    if (empty($_SESSION['uid'])) {
        return null;
    }
    $st = db()->prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1');
    $st->execute([(int) $_SESSION['uid']]);
    $u = $st->fetch();
    if (!$u) {
        unset($_SESSION['uid']);
        return null;
    }
    return $u;
}

function require_login()
{
    $u = current_user();
    if (!$u) {
        fail('Please sign in first.', 401);
    }
    return $u;
}

function start_user_session($userId, $remember = false)
{
    global $https;
    session_regenerate_id(true);
    $_SESSION['uid'] = (int) $userId;
    if ($remember) {
        setcookie(session_name(), session_id(), [
            'expires'  => time() + 30 * 24 * 3600,
            'path'     => '/',
            'secure'   => $https,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }
}

/* ---------- login rate limiting ---------- */
function login_locked($email, $ip)
{
    $since = now(-cfg('lock_minutes') * 60);
    $st = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE success = 0 AND email = ? AND created_at > ?');
    $st->execute([$email, $since]);
    if ((int) $st->fetchColumn() >= cfg('max_attempts')) {
        return true;
    }
    $st = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE success = 0 AND ip = ? AND created_at > ?');
    $st->execute([$ip, $since]);
    return (int) $st->fetchColumn() >= cfg('max_attempts') * 4;
}

function record_attempt($email, $ip, $success)
{
    $st = db()->prepare('INSERT INTO login_attempts (email, ip, success, created_at) VALUES (?, ?, ?, ?)');
    $st->execute([$email, $ip, $success ? 1 : 0, now()]);
    if (mt_rand(1, 50) === 1) {   /* now and then, tidy up old rows */
        db()->prepare('DELETE FROM login_attempts WHERE created_at < ?')->execute([now(-86400)]);
    }
}
