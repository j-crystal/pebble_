package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.service.PasswordResetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/password-reset")
@CrossOrigin(origins = "http://localhost:3000")
public class PasswordResetController {

    @Autowired
    private PasswordResetService passwordResetService;

    /**
     * 비밀번호 재설정 이메일 발송
     */
    @PostMapping("/send-email")
    public ResponseEntity<ApiResponse<Void>> sendPasswordResetEmail(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("이메일 주소가 필요합니다."));
        }

        ApiResponse<Void> response = passwordResetService.sendPasswordResetEmail(email);
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * 비밀번호 재설정
     */
    @PostMapping("/reset")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("password");
        
        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("재설정 토큰이 필요합니다."));
        }
        
        if (newPassword == null || newPassword.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("새 비밀번호가 필요합니다."));
        }

        ApiResponse<Void> response = passwordResetService.resetPassword(token, newPassword);
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * 재설정 토큰 유효성 검사
     */
    @GetMapping("/validate-token")
    public ResponseEntity<ApiResponse<Map<String, String>>> validateToken(@RequestParam String token) {
        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("재설정 토큰이 필요합니다."));
        }

        ApiResponse<Map<String, String>> response = passwordResetService.validateToken(token);
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
}

