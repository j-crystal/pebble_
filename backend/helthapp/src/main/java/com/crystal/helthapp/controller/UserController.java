package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.dto.UserProfileRequest;
import com.crystal.helthapp.dto.UserProfileResponse;
import com.crystal.helthapp.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCurrentUser() {
        try {
            UserProfileResponse response = userService.getCurrentUserProfile();
            return ResponseEntity.ok(ApiResponse.success(response, "사용자 정보를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateUserProfile(
            @Valid @RequestBody UserProfileRequest request) {
        try {
            UserProfileResponse response = userService.updateUserProfile(request);
            return ResponseEntity.ok(ApiResponse.success(response, "사용자 정보가 성공적으로 업데이트되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/me")
    public ResponseEntity<ApiResponse<String>> deleteUser() {
        try {
            userService.deleteCurrentUser();
            return ResponseEntity.ok(ApiResponse.success("계정이 성공적으로 삭제되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/me/health-goals")
    public ResponseEntity<ApiResponse<Object>> getHealthGoals() {
        try {
            Object goals = userService.getHealthGoals();
            return ResponseEntity.ok(ApiResponse.success(goals, "건강 목표를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/me/health-goals")
    public ResponseEntity<ApiResponse<Object>> updateHealthGoals(
            @RequestBody Object goals) {
        try {
            Object updatedGoals = userService.updateHealthGoals(goals);
            return ResponseEntity.ok(ApiResponse.success(updatedGoals, "건강 목표가 성공적으로 업데이트되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
