package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.service.S3UploadService;
import com.crystal.helthapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "http://localhost:3000")
public class UploadController {

    @Autowired
    private S3UploadService s3UploadService;

    /**
     * 파일 업로드
     */
    @PostMapping("/file")
    public ResponseEntity<ApiResponse<String>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", required = false) String folder,
            Authentication authentication) {
        try {
            // 인증 확인
            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("인증이 필요합니다."));
            }
            
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("파일이 비어있습니다."));
            }

            String fileUrl = s3UploadService.uploadFile(file, folder);
            
            return ResponseEntity.ok(ApiResponse.success(fileUrl, "파일이 업로드되었습니다."));
        } catch (IllegalArgumentException e) {
            // 파일 크기 제한, 파일 타입 등 클라이언트 오류
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            // 서버 내부 오류
            System.err.println("파일 업로드 서버 오류: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요."));
        }
    }

    /**
     * 파일 삭제
     */
    @DeleteMapping("/delete")
    public ResponseEntity<ApiResponse<Void>> deleteFile(@RequestBody Map<String, String> request) {
        try {
            String fileName = request.get("fileName");
            
            if (fileName == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("파일명이 필요합니다."));
            }

            s3UploadService.deleteFile(fileName);
            
            return ResponseEntity.ok(ApiResponse.success(null, "파일이 삭제되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("파일 삭제 실패: " + e.getMessage()));
        }
    }
}
