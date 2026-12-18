<?php
/**
 * LAMSA Beauty UAE — Sample Secure Server-Side API Proxy for Hostinger
 * Deploy inside: public_html/api/integration-test.php
 * NEVER expose real Secret API keys in frontend JavaScript.
 * Store them in Hostinger environment variables or a protected file outside public_html.
 */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$provider = $input['provider'] ?? '';
$mode = $input['mode'] ?? 'sandbox';

$allowed = ['stripe', 'tabby', 'telr', 'paytabs', 'aramex', 'quiqup', 'emiratespost'];
if (!in_array($provider, $allowed, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Unknown provider']);
    exit;
}

// Example: Read secret keys from Hostinger environment config (never hardcoded)
$secretKey = getenv(strtoupper($provider) . '_SECRET_KEY');

if (!$secretKey && $mode === 'live') {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Missing server environment key for live mode: ' . strtoupper($provider) . '_SECRET_KEY',
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'provider' => $provider,
    'mode' => $mode,
    'timestamp' => gmdate('Y-m-d\TH:i:s\Z'),
    'message' => 'Server proxy ready. Wire provider cURL request here.',
]);
