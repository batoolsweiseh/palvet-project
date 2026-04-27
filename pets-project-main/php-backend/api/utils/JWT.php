<?php
/**
 * Simple JWT Class (No dependencies)
 * Implements basic JWT encoding and decoding using HS256
 */
class JWT {
    
    /**
     * URL-safe Base64 Encode
     */
    private static function base64UrlEncode($data) {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    /**
     * URL-safe Base64 Decode
     */
    private static function base64UrlDecode($data) {
        $urlUnsafeData = str_replace(['-', '_'], ['+', '/'], $data);
        $paddedData = str_pad($urlUnsafeData, strlen($data) % 4, '=', STR_PAD_RIGHT);
        return base64_decode($paddedData);
    }

    /**
     * Encode Payload into JWT
     */
    public static function encode($payload, $secret) {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        
        // Base64Url Encode Header and Payload
        $base64UrlHeader = self::base64UrlEncode($header);
        $base64UrlPayload = self::base64UrlEncode(json_encode($payload));
        
        // Create Signature
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
        $base64UrlSignature = self::base64UrlEncode($signature);
        
        // Return JWT
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    /**
     * Decode JWT and Verify Signature
     * Returns payload as array if valid, throws Exception if invalid
     */
    public static function decode($token, $secret) {
        $parts = explode('.', $token);
        
        if (count($parts) !== 3) {
            throw new Exception("Invalid token format");
        }
        
        list($base64UrlHeader, $base64UrlPayload, $base64UrlSignature) = $parts;
        
        // Verify Signature
        $signature = self::base64UrlDecode($base64UrlSignature);
        $expectedSignature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
        
        if (!hash_equals($signature, $expectedSignature)) {
            throw new Exception("Invalid signature");
        }
        
        // Decode Payload
        $payload = json_decode(self::base64UrlDecode($base64UrlPayload), true);
        
        // Verify Expiration
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            throw new Exception("Token expired");
        }
        
        return $payload;
    }
}
?>
