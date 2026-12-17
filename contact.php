<?php
/**
 * FlexiNex contact endpoint for PHP hosting (cPanel, Hostinger, etc.) — no database.
 * To use it, set contactEndpoint: 'contact.php' in assets/js/config.js.
 * It uses PHP's mail(); most shared hosts send this through their own mail server.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const CONTACT_TO   = 'sales@flexinextechnologies.com';
const MAIL_FROM    = 'no-reply@flexinextechnologies.com'; // must be an address on your domain
const RATE_LIMIT   = 5;      // submissions per IP
const RATE_WINDOW  = 900;    // seconds (15 min)
const MODULES = ['erp' => 'ERP', 'hrms' => 'HRMS', 'crm' => 'CRM', 'asset-management' => 'Asset Management', 'enterprise-extensions' => 'Enterprise Extensions'];

function out(int $code, array $body): void { http_response_code($code); echo json_encode($body); exit; }
function clean($v, int $max = 200): string { return mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]/u', ' ', (string)$v)), 0, $max); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false, 'error' => 'Method not allowed']);

$raw = file_get_contents('php://input', false, null, 0, 20000);
$b = json_decode($raw ?: '', true);
if (!is_array($b)) $b = $_POST;

// honeypot
if (!empty($b['website'])) out(200, ['ok' => true]);

// rate limit using a temp file per IP (no database)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rf = sys_get_temp_dir() . '/fx_rate_' . md5($ip);
$now = time();
$times = array_filter(is_file($rf) ? (array)json_decode((string)file_get_contents($rf), true) : [], fn($t) => $now - (int)$t < RATE_WINDOW);
$times[] = $now;
@file_put_contents($rf, json_encode(array_values($times)), LOCK_EX);
if (count($times) > RATE_LIMIT) out(429, ['ok' => false, 'error' => 'Too many requests, please try again later']);

$d = [
  'name' => clean($b['name'] ?? '', 120), 'company' => clean($b['company'] ?? '', 160), 'email' => clean($b['email'] ?? '', 160),
  'phone' => clean($b['phone'] ?? '', 30), 'size' => clean($b['size'] ?? '', 30), 'industry' => clean($b['industry'] ?? '', 60),
  'pref' => clean($b['contactPref'] ?? 'Email', 30), 'message' => mb_substr(trim((string)($b['message'] ?? '')), 0, 4000),
];
$mods = array_values(array_filter(array_map(fn($m) => clean($m, 40), (array)($b['modules'] ?? [])), fn($m) => isset(MODULES[$m])));

$errors = [];
if (mb_strlen($d['name']) < 2) $errors[] = 'name';
if (mb_strlen($d['company']) < 2) $errors[] = 'company';
if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL)) $errors[] = 'email';
if ($d['phone'] !== '' && !preg_match('/^[+\d][\d\s-]{7,15}$/', $d['phone'])) $errors[] = 'phone';
if ($errors) out(422, ['ok' => false, 'error' => 'Please check: ' . implode(', ', $errors), 'fields' => $errors]);

$modNames = implode(', ', array_map(fn($m) => MODULES[$m], $mods)) ?: 'General';
$body = "New demo request from the FlexiNex website\n\n"
  . "Name: {$d['name']}\nCompany: {$d['company']}\nEmail: {$d['email']}\nPhone: " . ($d['phone'] ?: '—') . "\n"
  . "Team size: " . ($d['size'] ?: '—') . "\nIndustry: " . ($d['industry'] ?: '—') . "\nPreferred contact: {$d['pref']}\n"
  . "Modules: {$modNames}\n\nMessage:\n" . ($d['message'] ?: '—') . "\n";

$subject = '=?UTF-8?B?' . base64_encode("Demo request — {$d['company']} ({$modNames})") . '?=';
$safeName = str_replace(["\r", "\n", '"'], '', $d['name']);
$headers = implode("\r\n", [
  'From: FlexiNex Website <' . MAIL_FROM . '>',
  'Reply-To: "' . $safeName . '" <' . $d['email'] . '>',
  'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'X-Mailer: PHP/' . PHP_VERSION,
]);

if (!@mail(CONTACT_TO, $subject, $body, $headers, '-f' . MAIL_FROM)) out(502, ['ok' => false, 'error' => 'Email service unavailable']);

// short acknowledgement to the visitor
@mail($d['email'], '=?UTF-8?B?' . base64_encode('We received your FlexiNex demo request') . '?=',
  "Hi " . explode(' ', $safeName)[0] . ",\n\nThank you for contacting FlexiNex Technologies. Our team will get back to you shortly to schedule your demo.\n\nFlexiNex Technologies\n" . CONTACT_TO . " · +91 70922 03304\n",
  'From: FlexiNex Technologies <' . MAIL_FROM . ">\r\nContent-Type: text/plain; charset=UTF-8", '-f' . MAIL_FROM);

out(200, ['ok' => true]);
