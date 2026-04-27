<?php
/**
 * Palvet AI Proxy (supports Gemini, OpenAI, and Local Ollama)
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 1. Load Config & Dependencies
require_once __DIR__ . '/../config/database.php';

// Load ENV variables
$envPath = __DIR__ . '/../../../.env';
$geminiKey = '';
$openAIKey = '';

if (file_exists($envPath)) {
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (empty($line) || strpos(trim($line), '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value, " \t\n\r\0\x0B\"'");
            
            if ($name === 'VITE_GEMINI_API_KEY' || $name === 'GEMINI_API_KEY') {
                $geminiKey = $value;
            } elseif ($name === 'OPENAI_API_KEY') {
                $openAIKey = $value;
            }
        }
    }
}

// 2. Receive & Parse Input
$input = json_decode(file_get_contents("php://input"), true);
$userMessage = $input['message'] ?? '';
$history = $input['history'] ?? [];
$petContext = $input['petContext'] ?? null;

if (empty($userMessage)) {
    echo json_encode(['status' => 'error', 'message' => 'Message is required']);
    exit;
}

// 3. Define Persona
$systemPrompt = "You are PalVet AI, a specialized veterinary assistant. Your goal is to provide helpful, accurate, and safe advice for pets in Arabic. 
Be concise, friendly, and professional. ALWAYS reply in Arabic. 
If the question is unrelated to pets, answer only: 'معذرةً، لا يمكنني المساعدة إلا في الأسئلة المتعلقة بالحيوانات الأليفة والرعاية البيطرية.'";

if ($petContext) {
    $petDetails = "Current Pet Context:\n";
    $petDetails .= "Name: " . ($petContext['name'] ?? 'Unknown') . "\n";
    $petDetails .= "Type: " . ($petContext['type'] ?? 'Unknown') . "\n";
    if (!empty($petContext['breed'])) $petDetails .= "Breed: " . $petContext['breed'] . "\n";
    if (!empty($petContext['age'])) $petDetails .= "Age: " . $petContext['age'] . "\n";
    
    $systemPrompt .= "\n\n" . $petDetails . "\nUse this info to personalize advice.";
}

// 4. Select Engine & Call API
$engine = !empty($geminiKey) ? "Gemini" : (!empty($openAIKey) ? "OpenAI" : "Ollama");

if ($engine === "Gemini") {
    $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" . $geminiKey;
    
    $contents = [];
    foreach ($history as $h) {
        $contents[] = [
            "role" => ($h['isUser'] ?? $h['role'] === 'user') ? "user" : "model",
            "parts" => [["text" => $h['text'] ?? $h['content']]]
        ];
    }
    $contents[] = ["role" => "user", "parts" => [["text" => $userMessage]]];
    
    $payload = [
        "contents" => $contents,
        "system_instruction" => ["parts" => [["text" => $systemPrompt]]],
        "generationConfig" => ["temperature" => 0.7, "maxOutputTokens" => 1024]
    ];
} else if ($engine === "OpenAI") {
    $url = "https://api.openai.com/v1/chat/completions";
    $messages = [["role" => "system", "content" => $systemPrompt]];
    foreach ($history as $h) {
        $messages[] = [
            "role" => ($h['isUser'] ?? $h['role'] === 'user') ? "user" : "assistant",
            "content" => $h['text'] ?? $h['content']
        ];
    }
    $messages[] = ["role" => "user", "content" => $userMessage];
    $payload = ["model" => "gpt-3.5-turbo", "messages" => $messages];
} else {
    // Ollama Fallback or Local
    echo json_encode(["status" => "error", "message" => "AI Engine not configured properly."]);
    exit;
}

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
$headers = ['Content-Type: application/json'];
if ($engine === 'OpenAI') $headers[] = 'Authorization: Bearer ' . $openAIKey;
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 200) {
    echo json_encode(["status" => "error", "message" => "AI Service Error (HTTP $httpCode)", "raw" => $response]);
    exit;
}

$respData = json_decode($response, true);
$aiText = '';

if ($engine === 'Gemini') {
    $aiText = $respData['candidates'][0]['content']['parts'][0]['text'] ?? '';
} else {
    $aiText = $respData['choices'][0]['message']['content'] ?? '';
}

echo json_encode([
    "status" => "success",
    "response" => $aiText ?: 'عذراً، لم أستطع معالجة الرد حالياً.',
    "engine" => $engine
]);
?>
