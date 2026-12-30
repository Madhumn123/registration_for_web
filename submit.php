<?php
header('Content-Type: application/json');

function fail($message) {
    http_response_code(422);
    exit(json_encode(['error' => $message]));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Invalid request.');

$labels = ['name' => 'Full name', 'email' => 'Email', 'phone' => 'Mobile', 'dob' => 'Date of birth',
           'course' => 'Course', 'gender' => 'Gender', 'address' => 'Address'];
$data = [];
foreach ($labels as $key => $label) {
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || trim($value) === '') fail("$label is required.");
    $data[$label] = trim($value);
}
if (!filter_var($data['Email'], FILTER_VALIDATE_EMAIL)) fail('Enter a valid email.');
if (!preg_match('/^[6-9][0-9]{9}$/', $data['Mobile'])) fail('Enter a valid mobile number.');

echo json_encode(['id' => 'APP-' . strtoupper(bin2hex(random_bytes(3))), 'data' => $data]);
