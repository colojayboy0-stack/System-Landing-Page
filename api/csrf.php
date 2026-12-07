<?php
/* Gives the page a security token. Every POST request must send it back. */
require __DIR__ . '/inc/bootstrap.php';
require_method('GET');

if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
json_out(['ok' => true, 'token' => $_SESSION['csrf']]);
