package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.dto.HealthDataRequest;
import com.crystal.helthapp.dto.HealthDataResponse;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.HealthDataRepository;
import com.crystal.helthapp.service.HealthDataService;
import com.crystal.helthapp.service.GeminiService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/health-data")
@CrossOrigin(origins = "http://localhost:3000")
public class HealthDataController {

    private final HealthDataService healthDataService;
    private final HealthDataRepository healthDataRepository;
    private final GeminiService geminiService;

    public HealthDataController(HealthDataService healthDataService, HealthDataRepository healthDataRepository, GeminiService geminiService) {
        this.healthDataService = healthDataService;
        this.healthDataRepository = healthDataRepository;
        this.geminiService = geminiService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<HealthDataResponse>> createHealthData(
            @Valid @RequestBody HealthDataRequest request) {
        try {
            System.out.println("=== 건강 데이터 생성 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            System.out.println("recordDate: " + request.getRecordDate());
            System.out.println("weight: " + request.getWeight());
            System.out.println("sleepHours: " + request.getSleepHours());
            System.out.println("sleepQuality: " + request.getSleepQuality());
            System.out.println("exerciseType: " + request.getExerciseType());
            System.out.println("exerciseDuration: " + request.getExerciseDuration());
            System.out.println("waterIntake: " + request.getWaterIntake());
            System.out.println("mood: " + request.getMood());
            System.out.println("energy: " + request.getEnergy());
            System.out.println("stress: " + request.getStress());
            
            HealthDataResponse response = healthDataService.addHealthData(request);
            System.out.println("건강 데이터 생성 성공");
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(response, "건강 데이터가 성공적으로 생성되었습니다"));
        } catch (Exception e) {
            System.err.println("건강 데이터 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("건강 데이터 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @GetMapping("/test")
    public ResponseEntity<String> testEndpoint() {
        System.out.println("=== Health Data Test Endpoint Called ===");
        return ResponseEntity.ok("Health Data Controller is working!");
    }
    
    @GetMapping("/debug")
    public ResponseEntity<Map<String, Object>> debug() {
        try {
            Map<String, Object> debugInfo = new HashMap<>();
            
            // 1. 인증 상태 확인
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            debugInfo.put("authentication", authentication != null ? authentication.getName() : "null");
            
            // 2. 사용자 정보 확인
            if (authentication != null && authentication.isAuthenticated()) {
                try {
                    User currentUser = healthDataService.getCurrentAuthenticatedUser();
                    debugInfo.put("user", currentUser != null ? currentUser.getEmail() : "null");
                    debugInfo.put("userId", currentUser != null ? currentUser.getId() : "null");
                    
                    // 3. 원시 데이터 조회 테스트
                    List<Object[]> rawData = healthDataRepository.findRawHealthDataByUser(currentUser.getId());
                    debugInfo.put("rawDataCount", rawData.size());
                    debugInfo.put("rawDataSample", rawData.isEmpty() ? "no data" : rawData.get(0));
                    
                } catch (Exception e) {
                    debugInfo.put("userError", e.getMessage());
                }
            }
            
            return ResponseEntity.ok(debugInfo);
        } catch (Exception e) {
            Map<String, Object> errorInfo = new HashMap<>();
            errorInfo.put("error", e.getMessage());
            errorInfo.put("errorType", e.getClass().getSimpleName());
            return ResponseEntity.status(500).body(errorInfo);
        }
    }

    @PostMapping("/fix-enum-values")
    public ResponseEntity<ApiResponse<String>> fixEnumValues() {
        try {
            System.out.println("=== enum 값 수정 요청 시작 ===");
            healthDataService.fixInvalidEnumValues();
            return ResponseEntity.ok(ApiResponse.success("enum 값 수정이 완료되었습니다", "데이터베이스의 잘못된 enum 값들이 수정되었습니다"));
        } catch (Exception e) {
            System.err.println("enum 값 수정 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("enum 값 수정 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }


    @GetMapping
    public ResponseEntity<ApiResponse<List<HealthDataResponse>>> getHealthData(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) String type,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "30") int limit) {
        try {
            System.out.println("=== Health Data Query Start ===");
            
            // Check authentication status
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                System.out.println("Unauthenticated user");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Authentication required"));
            }
            
            System.out.println("Authenticated user: " + authentication.getName());
            System.out.println("startDate: " + startDate);
            System.out.println("endDate: " + endDate);
            System.out.println("type: " + type);
            System.out.println("page: " + page);
            System.out.println("limit: " + limit);
            
            // Pageable 객체 생성
            Pageable pageable = org.springframework.data.domain.PageRequest.of(page, limit);
            System.out.println("Pageable 생성 완료: page=" + page + ", limit=" + limit);
            
            // 서비스 호출
            System.out.println("healthDataService.getHealthDataForUser 호출 시작");
            try {
                Page<HealthDataResponse> pageResponse = healthDataService.getHealthDataForUser(startDate, endDate, type, pageable);
                System.out.println("healthDataService.getHealthDataForUser 호출 완료");
                
                // Page를 List로 변환
                List<HealthDataResponse> response = pageResponse.getContent();
                System.out.println("Page를 List로 변환 완료: " + response.size() + " items");
                
                System.out.println("Health data query success: " + response.size() + " items");
                return ResponseEntity.ok(ApiResponse.success(response, "건강 데이터를 성공적으로 조회했습니다"));
            } catch (Exception serviceException) {
                System.err.println("healthDataService.getHealthDataForUser 서비스 오류: " + serviceException.getMessage());
                serviceException.printStackTrace();
                throw serviceException;
            }
        } catch (Exception e) {
            System.err.println("Health data query failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("건강 데이터 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HealthDataResponse>> getHealthDataById(@PathVariable Long id) {
        try {
            HealthDataResponse response = healthDataService.getHealthDataById(id);
            return ResponseEntity.ok(ApiResponse.success(response, "건강 데이터를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<HealthDataResponse>> updateHealthData(
            @PathVariable Long id, 
            @Valid @RequestBody HealthDataRequest request) {
        try {
            HealthDataResponse response = healthDataService.updateHealthData(id, request);
            return ResponseEntity.ok(ApiResponse.success(response, "건강 데이터가 성공적으로 업데이트되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteHealthData(@PathVariable Long id) {
        try {
            healthDataService.deleteHealthData(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/raw")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRawHealthData() {
        try {
            System.out.println("=== 원시 건강 데이터 조회 요청 시작 ===");
            List<Map<String, Object>> rawData = healthDataService.getRawHealthDataForUser();
            return ResponseEntity.ok(ApiResponse.success(rawData, "원시 건강 데이터를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            System.err.println("원시 건강 데이터 조회 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("원시 건강 데이터 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Object>> getHealthStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        try {
            Object stats = healthDataService.getHealthStats(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(stats, "건강 통계를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<HealthDataResponse>>> getRecentHealthData(
            @RequestParam(defaultValue = "7") int days) {
        try {
            List<HealthDataResponse> response = healthDataService.getRecentHealthData(days);
            return ResponseEntity.ok(ApiResponse.success(response, "최근 건강 데이터를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/today")
    public ResponseEntity<ApiResponse<Object>> getTodayHealthData(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) String date) {
        try {
            Object todayData = healthDataService.getTodayHealthData(date);
            return ResponseEntity.ok(ApiResponse.success(todayData, "오늘의 건강 데이터를 성공적으로 조회했습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * AI 체중 분석
     */
    @PostMapping("/ai/analyze-weight")
    public ResponseEntity<ApiResponse<String>> analyzeWeight(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 체중 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            Double weight = Double.valueOf(request.get("weight").toString());
            User currentUser = healthDataService.getCurrentAuthenticatedUser();
            
            System.out.println("체중값: " + weight + ", 사용자 ID: " + currentUser.getId());
            
            String analysis = healthDataService.analyzeWeightInput(weight, currentUser.getId());
            
            System.out.println("AI 체중 분석 완료: " + analysis);
            return ResponseEntity.ok(ApiResponse.success(analysis, "체중 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 체중 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("체중 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 수면 분석
     */
    @PostMapping("/ai/analyze-sleep")
    public ResponseEntity<ApiResponse<String>> analyzeSleep(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 수면 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            Double sleepHours = Double.valueOf(request.get("sleepHours").toString());
            User currentUser = healthDataService.getCurrentAuthenticatedUser();
            
            String analysis = healthDataService.analyzeSleepInput(sleepHours, currentUser.getId());
            
            System.out.println("AI 수면 분석 완료");
            return ResponseEntity.ok(ApiResponse.success(analysis, "수면 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 수면 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("수면 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 걸음수 분석
     */
    @PostMapping("/ai/analyze-steps")
    public ResponseEntity<ApiResponse<String>> analyzeSteps(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 걸음수 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            Integer steps = Integer.valueOf(request.get("steps").toString());
            User currentUser = healthDataService.getCurrentAuthenticatedUser();
            
            String analysis = healthDataService.analyzeStepsInput(steps, currentUser.getId());
            
            System.out.println("AI 걸음수 분석 완료");
            return ResponseEntity.ok(ApiResponse.success(analysis, "걸음수 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 걸음수 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("걸음수 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 물 섭취 분석
     */
    @PostMapping("/ai/analyze-water")
    public ResponseEntity<ApiResponse<String>> analyzeWater(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 물 섭취 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            Double waterIntake = Double.valueOf(request.get("waterIntake").toString());
            User currentUser = healthDataService.getCurrentAuthenticatedUser();
            
            String analysis = healthDataService.analyzeWaterInput(waterIntake, currentUser.getId());
            
            System.out.println("AI 물 섭취 분석 완료");
            return ResponseEntity.ok(ApiResponse.success(analysis, "물 섭취 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 물 섭취 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("물 섭취 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 기능 테스트용 간단한 엔드포인트
     */
    @PostMapping("/ai/test")
    public ResponseEntity<ApiResponse<String>> testAI(@RequestBody Map<String, String> request) {
        try {
            System.out.println("=== AI 기능 테스트 시작 ===");
            String testMessage = request.getOrDefault("message", "안녕하세요");
            
            // GeminiService 직접 테스트
            String response = geminiService.generateChatResponse(testMessage, new HashMap<>());
            
            System.out.println("AI 테스트 완료: " + response);
            return ResponseEntity.ok(ApiResponse.success(response, "AI 테스트가 성공했습니다"));
        } catch (Exception e) {
            System.err.println("AI 테스트 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("AI 테스트 실패: " + e.getMessage()));
        }
    }

    /**
     * 현재 건강 데이터 기반 목표 추천을 위한 최신 데이터 조회
     */
    @GetMapping("/current")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCurrentHealthData() {
        try {
            System.out.println("=== 현재 건강 데이터 조회 시작 ===");
            
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                System.out.println("인증되지 않은 사용자");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("인증이 필요합니다."));
            }

            User currentUser;
            System.out.println("=== 인증 정보 디버그 ===");
            System.out.println("Authentication 객체: " + authentication);
            System.out.println("Authentication 이름: " + authentication.getName());
            System.out.println("Authentication Principal: " + authentication.getPrincipal());
            System.out.println("Principal 타입: " + (authentication.getPrincipal() != null ? authentication.getPrincipal().getClass().getName() : "null"));

            if (authentication.getPrincipal() instanceof User) {
                currentUser = (User) authentication.getPrincipal();
                System.out.println("User 객체에서 사용자 정보 추출 성공: " + currentUser.getId() + " - " + currentUser.getEmail());
            } else {
                // JWT 토큰에서 사용자 정보 추출
                String userEmail = authentication.getName();
                System.out.println("이메일에서 사용자 정보 추출 시도: " + userEmail);
                currentUser = healthDataService.getCurrentAuthenticatedUser();
                System.out.println("getCurrentAuthenticatedUser 결과: " + (currentUser != null ? currentUser.getId() : "null"));
            }

            if (currentUser == null) {
                System.err.println("currentUser가 null입니다!");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("사용자 인증에 실패했습니다"));
            }

            System.out.println("최종 사용자 ID: " + currentUser.getId() + " - " + currentUser.getEmail());
            
            try {
                Map<String, Object> currentData = healthDataService.getCurrentHealthDataForGoalSetting(currentUser.getId());
                
                if (currentData == null) {
                    System.out.println("건강 데이터가 null입니다. 기본값 반환");
                    Map<String, Object> defaultData = new HashMap<>();
                    defaultData.put("hasData", false);
                    defaultData.put("message", "건강 데이터가 없습니다.");
                    return ResponseEntity.ok(ApiResponse.success(defaultData, "건강 데이터가 없습니다."));
                }
                
                System.out.println("현재 건강 데이터 조회 성공");
                return ResponseEntity.ok(ApiResponse.success(currentData, "현재 건강 데이터를 성공적으로 조회했습니다"));
            } catch (Exception serviceError) {
                System.err.println("HealthDataService에서 오류 발생: " + serviceError.getMessage());
                serviceError.printStackTrace();
                
                // 서비스 오류 시에도 기본 응답 반환
                Map<String, Object> defaultData = new HashMap<>();
                defaultData.put("hasData", false);
                defaultData.put("message", "건강 데이터를 불러올 수 없습니다.");
                return ResponseEntity.ok(ApiResponse.success(defaultData, "건강 데이터를 불러올 수 없습니다."));
            }
        } catch (Exception e) {
            System.err.println("현재 건강 데이터 조회 실패: " + e.getMessage());
            e.printStackTrace();
            
            // 최종 오류 시에도 기본 응답 반환 (400 대신 200)
            Map<String, Object> defaultData = new HashMap<>();
            defaultData.put("hasData", false);
            defaultData.put("message", "건강 데이터를 불러올 수 없습니다.");
            return ResponseEntity.ok(ApiResponse.success(defaultData, "건강 데이터를 불러올 수 없습니다."));
        }
    }

    /**
     * 목표 유형 선택 시 AI 가이드
     */
    @GetMapping("/ai/guide-goal-type")
    public ResponseEntity<ApiResponse<String>> guideGoalTypeSelection() {
        try {
            System.out.println("=== 목표 유형 선택 AI 가이드 요청 시작 ===");
            
            User currentUser = healthDataService.getCurrentAuthenticatedUser();
            String guide = healthDataService.guideGoalTypeSelection(currentUser.getId());

            System.out.println("목표 유형 선택 AI 가이드 완료");
            return ResponseEntity.ok(ApiResponse.success(guide, "목표 유형 선택 가이드가 생성되었습니다"));
        } catch (Exception e) {
            System.err.println("목표 유형 선택 AI 가이드 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("목표 유형 선택 가이드 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표값 입력 시 AI 가이드
     */
    @PostMapping("/ai/guide-goal-value")
    public ResponseEntity<ApiResponse<String>> guideGoalValueInput(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== 목표값 입력 AI 가이드 요청 시작 ===");
            System.out.println("요청 데이터: " + request);

            String goalType = request.get("goalType").toString();
            Double currentValue = Double.valueOf(request.get("currentValue").toString());
            User currentUser = healthDataService.getCurrentAuthenticatedUser();

            String guide = healthDataService.guideGoalValueInput(goalType, currentValue, currentUser.getId());

            System.out.println("목표값 입력 AI 가이드 완료");
            return ResponseEntity.ok(ApiResponse.success(guide, "목표값 입력 가이드가 생성되었습니다"));
        } catch (Exception e) {
            System.err.println("목표값 입력 AI 가이드 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("목표값 입력 가이드 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 기간 설정 시 AI 가이드
     */
    @PostMapping("/ai/guide-goal-timeline")
    public ResponseEntity<ApiResponse<String>> guideGoalTimeline(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== 목표 기간 설정 AI 가이드 요청 시작 ===");
            System.out.println("요청 데이터: " + request);

            String goalType = request.get("goalType").toString();
            Double targetValue = Double.valueOf(request.get("targetValue").toString());
            Double currentValue = Double.valueOf(request.get("currentValue").toString());
            User currentUser = healthDataService.getCurrentAuthenticatedUser();

            String guide = healthDataService.guideGoalTimeline(goalType, targetValue, currentValue, currentUser.getId());

            System.out.println("목표 기간 설정 AI 가이드 완료");
            return ResponseEntity.ok(ApiResponse.success(guide, "목표 기간 설정 가이드가 생성되었습니다"));
        } catch (Exception e) {
            System.err.println("목표 기간 설정 AI 가이드 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("목표 기간 설정 가이드 생성 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 목표 설정 완료 후 최종 검토
     */
    @PostMapping("/ai/review-goal")
    public ResponseEntity<ApiResponse<String>> reviewGoalSetting(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== 목표 설정 최종 검토 요청 시작 ===");
            System.out.println("요청 데이터: " + request);

            String goalType = request.get("goalType").toString();
            Double targetValue = Double.valueOf(request.get("targetValue").toString());
            Double currentValue = Double.valueOf(request.get("currentValue").toString());
            String targetDate = request.get("targetDate").toString();
            User currentUser = healthDataService.getCurrentAuthenticatedUser();

            String review = healthDataService.reviewGoalSetting(goalType, targetValue, currentValue, targetDate, currentUser.getId());

            System.out.println("목표 설정 최종 검토 완료");
            return ResponseEntity.ok(ApiResponse.success(review, "목표 설정 최종 검토가 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("목표 설정 최종 검토 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("목표 설정 최종 검토 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 기반 목표 설정 분석
     */
    @PostMapping("/ai/analyze-goal")
    public ResponseEntity<ApiResponse<String>> analyzeGoalSetting(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 목표 설정 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);

            String goalType = request.get("goalType").toString();
            Double targetValue = Double.valueOf(request.get("targetValue").toString());
            Double currentValue = Double.valueOf(request.get("currentValue").toString());
            String targetDate = request.get("targetDate").toString();
            User currentUser = healthDataService.getCurrentAuthenticatedUser();

            String analysis = healthDataService.analyzeGoalSetting(goalType, targetValue, currentValue, targetDate, currentUser.getId());

            System.out.println("AI 목표 설정 분석 완료");
            return ResponseEntity.ok(ApiResponse.success(analysis, "목표 설정 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 목표 설정 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("목표 설정 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI 음식 사진 분석
     */
    @PostMapping("/ai/analyze-food-photo")
    public ResponseEntity<ApiResponse<String>> analyzeFoodPhoto(@RequestBody Map<String, String> request) {
        try {
            System.out.println("=== AI 음식 사진 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            String base64Image = request.get("image");
            if (base64Image == null || base64Image.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("이미지 데이터가 필요합니다."));
            }
            
            String analysis = geminiService.analyzeFoodPhoto(base64Image);
            
            System.out.println("AI 음식 사진 분석 완료");
            return ResponseEntity.ok(ApiResponse.success(analysis, "음식 사진 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 음식 사진 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("음식 사진 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/ai/analyze-exercise")
    public ResponseEntity<ApiResponse<String>> analyzeExercise(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 운동 분석 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            String analysis = geminiService.analyzeExercise(request);
            
            System.out.println("AI 운동 분석 완료");
            return ResponseEntity.ok(ApiResponse.success(analysis, "운동 분석이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 운동 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("운동 분석 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/ai/exercise-recommendations")
    public ResponseEntity<ApiResponse<String>> getExerciseRecommendations(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== AI 운동 추천 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            String recommendations = geminiService.getExerciseRecommendations(request);
            
            System.out.println("AI 운동 추천 완료");
            return ResponseEntity.ok(ApiResponse.success(recommendations, "운동 추천이 완료되었습니다"));
        } catch (Exception e) {
            System.err.println("AI 운동 추천 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("운동 추천 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * AI API 연결 테스트
     */
    @GetMapping("/ai/test")
    public ResponseEntity<ApiResponse<String>> testAI() {
        try {
            System.out.println("=== AI API 테스트 시작 ===");
            
            // 1단계: 서비스 존재 확인
            if (geminiService == null) {
                return ResponseEntity.ok(ApiResponse.success("GeminiService가 null입니다", "서비스 확인"));
            }
            
            // 2단계: 간단한 테스트
            String testMessage = "안녕하세요! AI 테스트입니다.";
            Map<String, Object> emptyData = new HashMap<>();
            
            String response = geminiService.generateChatResponse(testMessage, emptyData);
            
            System.out.println("AI API 테스트 완료: " + response);
            return ResponseEntity.ok(ApiResponse.success(response, "AI API 테스트가 성공했습니다"));
            
        } catch (Exception e) {
            System.err.println("AI API 테스트 실패: " + e.getMessage());
            e.printStackTrace();
            
            // 상세한 오류 정보 반환
            String errorMessage = "오류: " + e.getClass().getSimpleName() + " - " + e.getMessage();
            return ResponseEntity.ok(ApiResponse.success(errorMessage, "AI API 테스트 (오류 정보)"));
        }
    }
}