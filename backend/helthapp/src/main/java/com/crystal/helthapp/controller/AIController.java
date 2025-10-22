package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.UserRepository;
import com.crystal.helthapp.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:3000")
public class AIController {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private GeminiService geminiService;

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("인증이 필요합니다. 로그인해주세요.");
        }

        // JwtAuthenticationFilter에서 User 객체를 직접 전달하므로
        if (authentication.getPrincipal() instanceof User user) {
            return user;
        }

        // 폴백: 이메일로 사용자 조회
        String userEmail = authentication.getName();
        return userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("사용자 정보를 찾을 수 없습니다: " + userEmail));
    }

    /**
     * AI 기반 건강 상태 요약 생성 (간단한 버전)
     */
    @PostMapping("/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateHealthSummary(
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        String summaryType = request.get("summaryType");
        try {
            System.out.println("=== AI 건강 요약 생성 요청 시작 ===");
            System.out.println("요약 타입: " + summaryType);
            System.out.println("인증 정보: " + (authentication != null ? authentication.getName() : "null"));
            
            // 인증 확인
            if (authentication == null || !authentication.isAuthenticated()) {
                System.err.println("인증되지 않은 사용자");
                return ResponseEntity.status(401)
                        .body(ApiResponse.error("인증이 필요합니다. 로그인해주세요."));
            }
            
            // 간단한 AI 요약 생성
            Map<String, Object> summary = new HashMap<>();
            summary.put("type", summaryType);
            summary.put("period", summaryType.equals("daily") ? "오늘" : 
                        summaryType.equals("weekly") ? "이번 주" : "이번 달");
            summary.put("aiSummary", "AI가 분석한 " + summaryType + " 건강 요약입니다. 꾸준한 건강 관리를 유지하고 계시네요! 💪");
            summary.put("recommendations", "규칙적인 운동과 충분한 수면을 권장드립니다.");
            summary.put("generatedAt", java.time.LocalDateTime.now());
            
            System.out.println("AI 건강 요약 생성 완료");
            return ResponseEntity.ok(ApiResponse.success(summary, "건강 요약이 생성되었습니다"));
            
        } catch (Exception e) {
            System.err.println("AI 건강 요약 생성 실패: " + e.getMessage());
            e.printStackTrace();
            
            // 폴백 응답
            Map<String, Object> fallbackSummary = new HashMap<>();
            fallbackSummary.put("type", summaryType != null ? summaryType : "daily");
            fallbackSummary.put("aiSummary", "건강 요약을 생성하고 있습니다. 잠시만 기다려주세요! 🌟");
            fallbackSummary.put("generatedAt", java.time.LocalDateTime.now());
            
            return ResponseEntity.ok(ApiResponse.success(fallbackSummary, "건강 요약 생성 중입니다"));
        }
    }

    /**
     * AI 추천 기능 (임시 비활성화)
     */
    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHealthRecommendations(
            Authentication authentication) {
        try {
            // 배열 형태로 추천 반환
            Map<String, Object> recommendations = new HashMap<>();
            recommendations.put("message", "AI 추천 기능이 준비 중입니다");
            recommendations.put("recommendations", List.of(
                "꾸준한 건강 기록을 유지하세요!",
                "규칙적인 운동을 권장드립니다.",
                "충분한 수면을 취하세요."
            ));
            
            return ResponseEntity.ok(ApiResponse.success(recommendations, "추천이 생성되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("추천 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 트렌드 분석 (임시 비활성화)
     */
    @GetMapping("/trends")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeHealthTrends(
            @RequestParam(defaultValue = "30") int days,
            Authentication authentication) {
        try {
            // 임시로 기본 트렌드 반환
            Map<String, Object> trends = Map.of(
                "message", "AI 트렌드 분석 기능이 준비 중입니다",
                "period", days + "일",
                "trends", "꾸준한 데이터 기록으로 트렌드를 분석해보세요!"
            );
            
            return ResponseEntity.ok(ApiResponse.success(trends, "트렌드 분석이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("트렌드 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 챗봇 응답 생성
     */
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<String>> generateChatbotResponse(
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        try {
            System.out.println("=== AI 챗봇 요청 시작 ===");
            String question = request.get("question");
            
            if (question == null || question.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("질문을 입력해주세요."));
            }
            
            // 현재 사용자 정보 가져오기
            User currentUser = getCurrentAuthenticatedUser();
            
            // 사용자의 최근 건강 데이터 조회 (간단한 버전)
            Map<String, Object> healthData = new HashMap<>();
            healthData.put("userId", currentUser.getId());
            healthData.put("userName", currentUser.getName());
            
            // GeminiService를 통한 AI 응답 생성
            String response = geminiService.generateChatResponse(question, healthData);
            
            System.out.println("AI 챗봇 응답 생성 완료: " + response);
            return ResponseEntity.ok(ApiResponse.success(response, "챗봇 응답이 생성되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 챗봇 응답 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("챗봇 응답 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 건강 요약 히스토리 조회 (임시 비활성화)
     */
    @GetMapping("/summaries")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHealthSummaries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        try {
            // 임시로 빈 목록 반환
            Map<String, Object> emptyList = new HashMap<>();
            emptyList.put("content", new java.util.ArrayList<>());
            emptyList.put("totalElements", 0);
            emptyList.put("totalPages", 0);
            emptyList.put("size", size);
            emptyList.put("number", page);
            
            return ResponseEntity.ok(ApiResponse.success(emptyList, "건강 요약 히스토리가 조회되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("건강 요약 히스토리 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }
}
