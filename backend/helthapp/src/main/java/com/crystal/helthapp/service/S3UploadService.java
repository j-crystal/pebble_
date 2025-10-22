package com.crystal.helthapp.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class S3UploadService {

    @Value("${app.upload.path:uploads}")
    private String uploadPath;

    @Value("${app.upload.url:http://localhost:8080/uploads}")
    private String uploadUrl;

    // 파일 크기 제한 (5MB)
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    
    // 허용되는 이미지 타입
    private static final String[] ALLOWED_IMAGE_TYPES = {
        "image/jpeg", "image/jpg", "image/png", "image/webp"
    };

    /**
     * 파일 유효성 검사
     */
    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("파일이 비어있습니다.");
        }

        // 파일 크기 검사
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                String.format("파일 크기가 너무 큽니다. 최대 %dMB까지 업로드 가능합니다.", MAX_FILE_SIZE / (1024 * 1024))
            );
        }

        // 파일 타입 검사
        String contentType = file.getContentType();
        if (contentType == null || !isAllowedImageType(contentType)) {
            throw new IllegalArgumentException("JPEG, PNG, WebP 형식의 이미지만 업로드 가능합니다.");
        }

        // 파일명 검사
        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null || originalFileName.trim().isEmpty()) {
            throw new IllegalArgumentException("유효하지 않은 파일명입니다.");
        }
    }

    /**
     * 허용되는 이미지 타입인지 확인
     */
    private boolean isAllowedImageType(String contentType) {
        for (String allowedType : ALLOWED_IMAGE_TYPES) {
            if (allowedType.equals(contentType)) {
                return true;
            }
        }
        return false;
    }

    /**
     * 파일 업로드 (로컬 저장소 사용)
     */
    public String uploadFile(MultipartFile file, String folder) {
        try {
            // 파일 유효성 검사
            validateFile(file);
            // 업로드 디렉토리 생성
            Path uploadDir = Paths.get(uploadPath, folder != null ? folder : "general");
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }

            // 고유한 파일명 생성
            String originalFileName = file.getOriginalFilename();
            String fileExtension = originalFileName != null ? 
                originalFileName.substring(originalFileName.lastIndexOf(".")) : "";
            String uniqueFileName = UUID.randomUUID().toString() + fileExtension;

            // 파일 저장
            Path filePath = uploadDir.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // URL 반환
            return uploadUrl + "/" + (folder != null ? folder + "/" : "") + uniqueFileName;
        } catch (IOException e) {
            throw new RuntimeException("파일 업로드 실패: " + e.getMessage());
        }
    }

    /**
     * 파일 삭제
     */
    public void deleteFile(String fileName) {
        try {
            Path filePath = Paths.get(uploadPath, fileName);
            if (Files.exists(filePath)) {
                Files.delete(filePath);
            }
        } catch (IOException e) {
            throw new RuntimeException("파일 삭제 실패: " + e.getMessage());
        }
    }

    /**
     * 파일 존재 여부 확인
     */
    public boolean fileExists(String fileName) {
        try {
            Path filePath = Paths.get(uploadPath, fileName);
            return Files.exists(filePath);
        } catch (Exception e) {
            return false;
        }
    }
}
