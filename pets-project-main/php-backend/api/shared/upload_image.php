<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Determine type and directory
        $type = $_POST['type'] ?? 'pets';
        $allowedTypes = ['pets', 'clinics', 'products', 'users'];
        if (!in_array($type, $allowedTypes)) {
            $type = 'pets';
        }

        $uploadDir = __DIR__ . '/../../uploads/' . $type . '/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        // Check if image data is sent as base64
        if (isset($_POST['image']) && !empty($_POST['image'])) {
            $imageData = $_POST['image'];
            
            // Check if it's a base64 string
            if (preg_match('/^data:image\/(\w+);base64,/', $imageData, $imgType)) {
                $imageData = substr($imageData, strpos($imageData, ',') + 1);
                $imgExtension = strtolower($imgType[1]); // jpg, png, gif
                
                if (!in_array($imgExtension, ['jpg', 'jpeg', 'gif', 'png', 'webp'])) {
                    throw new Exception('نوع الصورة غير مدعوم');
                }
                
                $imageData = base64_decode($imageData);
                
                if ($imageData === false) {
                    throw new Exception('فشل في فك تشفير الصورة');
                }
                
                // Generate unique filename
                $prefix = rtrim($type, 's') . '_';
                $filename = uniqid($prefix) . '.' . $imgExtension;
                $filepath = $uploadDir . $filename;
                
                // Save the file
                if (file_put_contents($filepath, $imageData)) {
                    // Return the full URL accessible from browser
                    $imageUrl = '/pets-project/php-backend/uploads/' . $type . '/' . $filename;
                    
                    echo json_encode([
                        'success' => true,
                        'url' => $imageUrl,
                        'filename' => $filename
                    ]);
                } else {
                    throw new Exception('فشل في حفظ الصورة');
                }
            } else {
                throw new Exception('صيغة الصورة غير صحيحة');
            }
        } 
        // Check if file is uploaded normally
        else if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['image'];
            
            // Validate file type
            $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!in_array($file['type'], $allowedTypes)) {
                throw new Exception('نوع الملف غير مدعوم');
            }
            
            // Validate file size (max 5MB)
            if ($file['size'] > 5 * 1024 * 1024) {
                throw new Exception('حجم الملف كبير جداً (الحد الأقصى 5MB)');
            }
            
            // Generate unique filename
            $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
            $prefix = rtrim($type, 's') . '_';
            $filename = uniqid($prefix) . '.' . $extension;
            $filepath = $uploadDir . $filename;
            
            // Move uploaded file
            if (move_uploaded_file($file['tmp_name'], $filepath)) {
                $imageUrl = '/pets-project/php-backend/uploads/' . $type . '/' . $filename;
                
                echo json_encode([
                    'success' => true,
                    'url' => $imageUrl,
                    'filename' => $filename
                ]);
            } else {
                throw new Exception('فشل في رفع الصورة');
            }
        } else {
            throw new Exception('لم يتم إرسال صورة');
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'طريقة الطلب غير مدعومة'
    ]);
}
?>
