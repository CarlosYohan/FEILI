<?php
/**
 * FEILI · Envío de consulta comercial (PHPMailer + SMTP)
 * Método: POST application/json o application/x-www-form-urlencoded
 */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Método no permitido']);
    exit;
}

$config = require __DIR__ . '/config-correo.php';

$raw = file_get_contents('php://input');
$data = [];
if ($raw && str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
    $data = json_decode($raw, true) ?: [];
} else {
    $data = $_POST;
}

function feili_str($v, $max = 2000) {
    $s = trim((string)$v);
    $s = str_replace(["\0", "\r"], '', $s);
    if (mb_strlen($s) > $max) {
        $s = mb_substr($s, 0, $max);
    }
    return $s;
}

// Honeypot anti-bots
if (!empty($data['botcheck'])) {
    echo json_encode(['ok' => true]);
    exit;
}

$nombre  = feili_str($data['nombre'] ?? '', 120);
$empresa = feili_str($data['empresa'] ?? '', 120);
$email   = feili_str($data['email'] ?? '', 160);
$telefono= feili_str($data['telefono'] ?? '', 60);
$interes = feili_str($data['interes'] ?? '', 120);
$mensaje = feili_str($data['mensaje'] ?? '', 4000);
$cuerpo  = feili_str($data['cuerpo'] ?? $data['message'] ?? '', 6000);

if ($nombre === '' || ($mensaje === '' && $cuerpo === '')) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Faltan campos obligatorios (nombre y mensaje).']);
    exit;
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'El correo del remitente no es válido.']);
    exit;
}

if ($cuerpo === '') {
    $lines = [
        'CONSULTA COMERCIAL · FEILI',
        '────────────────────────',
        'Nombre: ' . ($nombre ?: 'No indicado'),
        'Empresa: ' . ($empresa ?: 'No indicada'),
        'Correo: ' . ($email ?: 'No indicado'),
        'Teléfono / WhatsApp: ' . ($telefono ?: 'No indicado'),
        'Motivo: ' . ($interes ?: 'No indicado'),
        '',
        'Mensaje:',
        $mensaje,
    ];
    $cuerpo = implode("\n", $lines);
}

require __DIR__ . '/phpmailer/Exception.php';
require __DIR__ . '/phpmailer/PHPMailer.php';
require __DIR__ . '/phpmailer/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$mail = new PHPMailer(true);

try {
    $mail->CharSet = 'UTF-8';
    $mail->isSMTP();
    $mail->Host       = $config['smtp_host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $config['smtp_user'];
    $mail->Password   = $config['smtp_pass'];
    $mail->Port       = (int)$config['smtp_port'];
    if (($config['smtp_secure'] ?? '') === 'ssl') {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    } else {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    }

    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress($config['to_email'], $config['to_name'] ?? '');
    if (!empty($config['bcc'])) {
        $mail->addBCC($config['bcc']);
    }
    if ($email !== '') {
        $mail->addReplyTo($email, $nombre);
    }

    $mail->Subject = 'Consulta comercial FEILI' . ($interes ? ' · ' . $interes : '');
    $mail->Body    = $cuerpo;
    $mail->AltBody = $cuerpo;

    $mail->send();
    echo json_encode(['ok' => true, 'message' => 'Consulta enviada correctamente.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'No se pudo enviar el correo. Revisa la configuración SMTP.',
        'detail' => $mail->ErrorInfo,
    ]);
}
