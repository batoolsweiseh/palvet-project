<?php
/**
 * Standardized API Response Utilities
 * Provides consistent response format across all APIs
 */

class Response {
    /**
     * Send success response
     * @param mixed $data Response data
     * @param string|null $message Optional success message
     * @param array|null $meta Optional metadata (pagination, etc.)
     */
    public static function success($data = null, $message = null, $meta = null) {
        http_response_code(200);
        
        $response = [
            'success' => true
        ];
        
        if ($data !== null) {
            $response['data'] = $data;
        }
        
        if ($message !== null) {
            $response['message'] = $message;
        }
        
        if ($meta !== null) {
            $response['meta'] = $meta;
        }
        
        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit();
    }
    
    /**
     * Send error response
     * @param string $code Error code
     * @param string $message Error message
     * @param array|null $details Additional error details (dev only)
     * @param int $httpCode HTTP status code
     */
    public static function error($code, $message, $details = null, $httpCode = 500) {
        http_response_code($httpCode);
        
        $response = [
            'success' => false,
            'error' => [
                'code' => $code,
                'message' => $message
            ]
        ];
        
        // Only include details in development
        if ($details !== null && defined('DEVELOPMENT_MODE') && DEVELOPMENT_MODE) {
            $response['error']['details'] = $details;
        }
        
        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit();
    }
    
    /**
     * Send 401 Unauthorized response
     * @param string $message Error message
     */
    public static function unauthorized($message = "Unauthorized access") {
        self::error('UNAUTHORIZED', $message, null, 401);
    }
    
    /**
     * Send 403 Forbidden response
     * @param string $message Error message
     */
    public static function forbidden($message = "Access forbidden") {
        self::error('FORBIDDEN', $message, null, 403);
    }
    
    /**
     * Send 404 Not Found response
     * @param string $message Error message
     */
    public static function notFound($message = "Resource not found") {
        self::error('NOT_FOUND', $message, null, 404);
    }
    
    /**
     * Send 422 Validation Error response
     * @param array $errors Validation errors
     * @param string $message Error message
     */
    public static function validationError($errors, $message = "Validation failed") {
        self::error('VALIDATION_ERROR', $message, ['fields' => $errors], 422);
    }
    
    /**
     * Send 400 Bad Request response
     * @param string $message Error message
     */
    public static function badRequest($message = "Bad request") {
        self::error('BAD_REQUEST', $message, null, 400);
    }
    
    /**
     * Send 500 Internal Server Error response
     * @param string $message Error message
     * @param Exception|null $exception Exception object (dev only)
     */
    public static function serverError($message = "Internal server error", $exception = null) {
        $details = null;
        
        if ($exception !== null && defined('DEVELOPMENT_MODE') && DEVELOPMENT_MODE) {
            $details = [
                'exception' => get_class($exception),
                'message' => $exception->getMessage(),
                'file' => $exception->getFile(),
                'line' => $exception->getLine()
            ];
        }
        
        self::error('SERVER_ERROR', $message, $details, 500);
    }
    
    /**
     * Send 201 Created response
     * @param mixed $data Created resource data
     * @param string|null $message Success message
     */
    public static function created($data, $message = "Resource created successfully") {
        http_response_code(201);
        
        $response = [
            'success' => true,
            'data' => $data
        ];
        
        if ($message !== null) {
            $response['message'] = $message;
        }
        
        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit();
    }
    
    /**
     * Send 204 No Content response
     */
    public static function noContent() {
        http_response_code(204);
        exit();
    }
}
