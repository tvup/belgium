<?php
// API-endpoint til server-side gemning af underskrifter
// Bruges af belgium.opraab.dk formularen

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

$method = $_SERVER['REQUEST_METHOD'];
$request_uri = $_SERVER['REQUEST_URI'];

// Cloudflare Turn / Turnstile konfiguration
// Indsæt din Secret key fra Cloudflare dashboard for at aktivere validering
$turnSecretKey = '0x4AAAAAAGqFK_W242oSETgkwcDizKFtn5k';
$turnVerifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Håndter preflight OPTIONS
if ($method === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Data-mappe til lagring af underskrifter
$dataDir = __DIR__ . '/../data';
$signaturesFile = $dataDir . '/signatures.json';
$emailsFile = $dataDir . '/emails.json';

// Sørg for at data-mappen findes
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

// Hjælpefunktioner
function readJsonFile($file) {
    if (!file_exists($file)) return [];
    $content = file_get_contents($file);
    return $content ? json_decode($content, true) : [];
}

function writeJsonFile($file, $data) {
    return file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// GET /api/signatures.php?email=...&action=verify-email
if ($method === 'GET' && (strpos($request_uri, '/verify-email') !== false || isset($_GET['action']) && $_GET['action'] === 'verify-email')) {
    $email = isset($_GET['email']) ? strtolower(trim($_GET['email'])) : '';
    
    if (!$email) {
        http_response_code(400);
        echo json_encode(['exists' => false, 'error' => 'E-mail påkrævet']);
        exit;
    }
    
    $emails = readJsonFile($emailsFile);
    $exists = isset($emails[$email]);
    
    echo json_encode(['exists' => $exists]);
    exit;
}

// GET /api/signatures.php - return all signatures (newest first)
if ($method === 'GET' && !isset($_GET['action'])) {
    $signatures = readJsonFile($signaturesFile);
    usort($signatures, function($a, $b) {
        return strcmp($b['timestamp'] ?? '', $a['timestamp'] ?? '');
    });
    echo json_encode(['success' => true, 'signatures' => $signatures]);
    exit;
}

// POST /api/signatures
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Ugyldig JSON']);
        exit;
    }
    
    $name = trim($input['name'] ?? '');
    $email = strtolower(trim($input['email'] ?? ''));
    $country = trim($input['country'] ?? '');
    $message = trim($input['message'] ?? '');
    $timestamp = $input['timestamp'] ?? date('c');
    
    if (!$name || !$email) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Navn og e-mail påkrævet']);
        exit;
    }
    
    // Dubbel-tjek e-mail
    $emails = readJsonFile($emailsFile);
    if (isset($emails[$email])) {
        http_response_code(409);
        echo json_encode(['success' => false, 'error' => 'Allerede underskrevet']);
        exit;
    }

    // Cloudflare Turn validering (hvis konfigureret)
    if ($turnSecretKey !== 'YOUR_TURN_SECRET_KEY') {
        $turnToken = $input['turnToken'] ?? '';
        if (!$turnToken) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Sikkerhedstoken mangler']);
            exit;
        }

        $ch = curl_init($turnVerifyUrl);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
            'secret' => $turnSecretKey,
            'response' => $turnToken
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        $turnResponse = curl_exec($ch);
        curl_close($ch);

        $turnResult = json_decode($turnResponse, true);
        if (!$turnResult || !isset($turnResult['success']) || $turnResult['success'] !== true) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Sikkerhedstjek mislykkedes']);
            exit;
        }
    }
    
    // Gem underskrift
    $signatures = readJsonFile($signaturesFile);
    $signature = [
        'name' => $name,
        'email' => $email,
        'country' => $country,
        'message' => $message,
        'timestamp' => $timestamp
    ];
    $signatures[] = $signature;
    
    if (!writeJsonFile($signaturesFile, $signatures)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Kunne ikke gemme']);
        exit;
    }
    
    // Gem e-mail for dubbel-tjek
    $emails[$email] = [
        'signed_at' => $timestamp,
        'name' => $name
    ];
    writeJsonFile($emailsFile, $emails);
    
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Underskrift gemt']);
    exit;
}

// Ukendt endpoint
http_response_code(404);
echo json_encode(['success' => false, 'error' => 'Endpoint ikke fundet']);
