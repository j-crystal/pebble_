package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.entity.Goal;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.service.GoalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goals")
@CrossOrigin(origins = "http://localhost:3000")
public class GoalController {

    @Autowired
    private GoalService goalService;

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("인증이 필요합니다. 로그인해주세요.");
        }

        // JwtAuthenticationFilter에서 User 객체를 직접 전달하므로
        if (authentication.getPrincipal() instanceof User) {
            return (User) authentication.getPrincipal();
        }

        // 폴백: 이메일로 사용자 조회
        String userEmail = authentication.getName();
        throw new RuntimeException("사용자 정보를 찾을 수 없습니다: " + userEmail);
    }

    /**
     * 목표 생성
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Goal>> createGoal(
            @RequestBody Map<String, Object> goalData,
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            ApiResponse<Goal> response = goalService.createGoal(currentUser.getId(), goalData);
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 목록 조회
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Goal>>> getGoals(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type,
            Authentication authentication) {
        try {
            System.out.println("=== 목표 목록 조회 시작 ===");
            User currentUser = getCurrentAuthenticatedUser();
            Pageable pageable = PageRequest.of(page, limit);
            ApiResponse<Page<Goal>> pageResponse = goalService.getGoals(currentUser.getId(), pageable);
            
            if (pageResponse.isSuccess()) {
                // Page를 List로 변환
                List<Goal> goals = pageResponse.getData().getContent();
                System.out.println("목표 목록 조회 성공: " + goals.size() + "개");
                return ResponseEntity.ok(ApiResponse.success(goals, "목표 목록을 성공적으로 조회했습니다"));
            } else {
                return ResponseEntity.badRequest().body(ApiResponse.error(pageResponse.getMessage()));
            }
        } catch (Exception e) {
            System.err.println("목표 목록 조회 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 목록 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 상세 조회
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Goal>> getGoal(
            @PathVariable Long id,
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            ApiResponse<Goal> response = goalService.getGoal(currentUser.getId(), id);
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 수정
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Goal>> updateGoal(
            @PathVariable Long id,
            @RequestBody Map<String, Object> goalData,
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            ApiResponse<Goal> response = goalService.updateGoal(currentUser.getId(), id, goalData);
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 수정 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 삭제
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteGoal(
            @PathVariable Long id,
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            ApiResponse<Void> response = goalService.deleteGoal(currentUser.getId(), id);
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 삭제 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 진행률 업데이트
     */
    @PutMapping("/{id}/progress")
    public ResponseEntity<ApiResponse<Goal>> updateProgress(
            @PathVariable Long id,
            @RequestBody Map<String, Object> progressData,
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            Double currentValue = Double.valueOf(progressData.get("currentValue").toString());
            
            ApiResponse<Goal> response = goalService.updateProgress(currentUser.getId(), id, currentValue);
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("진행률 업데이트 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 통계 조회
     */
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGoalStatistics(
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            ApiResponse<Map<String, Object>> response = goalService.getGoalStatistics(currentUser.getId());
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 통계 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 달성 히스토리 조회
     */
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<Page<Goal>>> getGoalHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int limit,
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            Pageable pageable = PageRequest.of(page, limit);
            ApiResponse<Page<Goal>> response = goalService.getGoalHistory(currentUser.getId(), pageable);
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 히스토리 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 추천
     */
    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRecommendedGoals(
            Authentication authentication) {
        try {
            User currentUser = getCurrentAuthenticatedUser();
            ApiResponse<List<Map<String, Object>>> response = goalService.getRecommendedGoals(currentUser.getId());
            
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("목표 추천 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }
}
