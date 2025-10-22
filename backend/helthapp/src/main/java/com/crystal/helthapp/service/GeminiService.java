package com.crystal.helthapp.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${ai.gemini.api-key:AIzaSyAtJlYmcdY5vkKY8-lMqc7-iOMM6mJEg_Q}")
    private String geminiApiKey;
    
    @Value("${ai.gemini.base-url:https://generativelanguage.googleapis.com/v1beta}")
    private String geminiBaseUrl;

    @Value("${ai.gemini.model:gemini-2.0-flash}")
    private String geminiModel;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * 체중 변화 분석
     */
    public String analyzeWeightChange(Double currentWeight, List<Map<String, Object>> recentData) {
        System.out.println("🔵 analyzeWeightChange 시작 - 현재 체중: " + currentWeight);
        System.out.println("🔵 recentData 상태: " + (recentData == null ? "null" : recentData.size() + "개"));
        
        try {
            if (recentData == null || recentData.isEmpty()) {
                System.out.println("⚠️ 최근 데이터 없음 - 첫 기록 메시지 반환");
                return "첫 번째 체중 기록이네요! 꾸준히 기록해서 건강한 변화를 만들어보세요! 💪";
            }

            System.out.println("🔵 평균 체중 계산 시작...");
            // 최근 체중 데이터에서 평균 계산
            double averageWeight = recentData.stream()
                    .filter(data -> data.get("weight") != null)
                    .mapToDouble(data -> {
                        Object weight = data.get("weight");
                        if (weight instanceof Number) {
                            return ((Number) weight).doubleValue();
                        }
                        return 0.0;
                    })
                    .filter(w -> w > 0)
                    .average()
                    .orElse(currentWeight);

            System.out.println("🔵 평균 체중 계산 완료: " + averageWeight);

            double weightChange = currentWeight - averageWeight;
            
            String prompt = String.format(
                "사용자의 체중 변화를 분석해주세요.\n" +
                "현재 체중: %.1fkg\n" +
                "평균 체중: %.1fkg\n" +
                "변화량: %+.1fkg\n" +
                "최근 기록 개수: %d개\n\n" +
                "친근하고 동기부여가 되는 메시지를 한국어로 작성해주세요. " +
                "체중 변화에 대한 분석과 건강한 조언을 포함해주세요.",
                currentWeight, averageWeight, weightChange, recentData.size()
            );

            System.out.println("🔵 프롬프트 생성 완료 - callGeminiAPI 호출 직전");
            String result = callGeminiAPI(prompt);
            System.out.println("🔵 callGeminiAPI 반환값: " + result);
            return result;
        } catch (Exception e) {
            System.err.println("❌❌❌ 체중 분석 중 오류 발생 ❌❌❌");
            System.err.println("오류 클래스: " + e.getClass().getName());
            System.err.println("오류 메시지: " + e.getMessage());
            e.printStackTrace();
            return "체중 데이터를 분석하고 있습니다. 꾸준한 기록으로 건강한 변화를 만들어보세요! 💪";
        }
    }

    /**
     * 수면 패턴 분석
     */
    public String analyzeSleepPattern(Double sleepHours, List<Map<String, Object>> recentData) {
        try {
            if (recentData == null || recentData.isEmpty()) {
                return "첫 번째 수면 기록이네요! 7-8시간의 충분한 수면을 목표로 해보세요! 😴";
            }

            // 최근 수면 데이터에서 평균 계산
            double averageSleep = recentData.stream()
                    .filter(data -> data.get("sleepHours") != null)
                    .mapToDouble(data -> {
                        Object sleep = data.get("sleepHours");
                        if (sleep instanceof Number) {
                            return ((Number) sleep).doubleValue();
                        }
                        return 0.0;
                    })
                    .filter(s -> s > 0)
                    .average()
                    .orElse(sleepHours);

            double sleepDifference = sleepHours - averageSleep;
            
            String prompt = String.format(
                "사용자의 수면 패턴을 분석해주세요.\n" +
                "오늘 수면: %.1f시간\n" +
                "평균 수면: %.1f시간\n" +
                "차이: %+.1f시간\n" +
                "최근 기록 개수: %d개\n\n" +
                "친근하고 도움이 되는 메시지를 한국어로 작성해주세요. " +
                "수면 패턴에 대한 분석과 건강한 수면을 위한 조언을 포함해주세요.",
                sleepHours, averageSleep, sleepDifference, recentData.size()
            );

            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("=== 수면 분석 중 오류 발생 ===");
            System.err.println("오류 메시지: " + e.getMessage());
            e.printStackTrace();
            return "수면 데이터를 분석하고 있습니다. 7-8시간의 충분한 수면을 목표로 해보세요! 😴";
        }
    }

    /**
     * 걸음수 분석
     */
    public String analyzeSteps(Integer currentSteps, List<Map<String, Object>> recentData) {
        try {
            if (recentData == null || recentData.isEmpty()) {
                return "첫 번째 걸음수 기록이네요! 하루 8,000보를 목표로 해보세요! 🚶‍♂️";
            }

            // 최근 걸음수 데이터에서 평균 계산
            double averageSteps = recentData.stream()
                    .filter(data -> data.get("steps") != null)
                    .mapToDouble(data -> {
                        Object steps = data.get("steps");
                        if (steps instanceof Number) {
                            return ((Number) steps).doubleValue();
                        }
                        return 0.0;
                    })
                    .filter(s -> s > 0)
                    .average()
                    .orElse(currentSteps.doubleValue());

            double stepsDifference = currentSteps - averageSteps;
            
            String prompt = String.format(
                "사용자의 걸음수를 분석해주세요.\n" +
                "오늘 걸음수: %,d보\n" +
                "평균 걸음수: %.0f보\n" +
                "차이: %+,.0f보\n" +
                "최근 기록 개수: %d개\n\n" +
                "친근하고 동기부여가 되는 메시지를 한국어로 작성해주세요. " +
                "걸음수에 대한 분석과 건강한 활동을 위한 조언을 포함해주세요.",
                currentSteps, averageSteps, stepsDifference, recentData.size()
            );

            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("=== 걸음수 분석 중 오류 발생 ===");
            System.err.println("오류 메시지: " + e.getMessage());
            e.printStackTrace();
            return "걸음수 데이터를 분석하고 있습니다. 하루 8,000보를 목표로 해보세요! 🚶‍♂️";
        }
    }

    /**
     * 물 섭취량 분석
     */
    public String analyzeWaterIntake(Double waterIntake, List<Map<String, Object>> recentData) {
        try {
            if (recentData == null || recentData.isEmpty()) {
                return "첫 번째 물 섭취 기록이네요! 하루 2L 이상의 물을 마시는 것을 목표로 해보세요! 💧";
            }

            // 최근 물 섭취 데이터에서 평균 계산
            double averageWater = recentData.stream()
                    .filter(data -> data.get("waterIntake") != null)
                    .mapToDouble(data -> {
                        Object water = data.get("waterIntake");
                        if (water instanceof Number) {
                            return ((Number) water).doubleValue();
                        }
                        return 0.0;
                    })
                    .filter(w -> w > 0)
                    .average()
                    .orElse(waterIntake);

            double waterDifference = waterIntake - averageWater;
            
            String prompt = String.format(
                "사용자의 물 섭취량을 분석해주세요.\n" +
                "오늘 물 섭취: %.1fL\n" +
                "평균 물 섭취: %.1fL\n" +
                "차이: %+.1fL\n" +
                "최근 기록 개수: %d개\n\n" +
                "친근하고 도움이 되는 메시지를 한국어로 작성해주세요. " +
                "물 섭취량에 대한 분석과 건강한 수분 섭취를 위한 조언을 포함해주세요.",
                waterIntake, averageWater, waterDifference, recentData.size()
            );

            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("=== 물 섭취 분석 중 오류 발생 ===");
            System.err.println("오류 메시지: " + e.getMessage());
            e.printStackTrace();
            return "물 섭취 데이터를 분석하고 있습니다. 하루 2L 이상의 물을 마시는 것을 목표로 해보세요! 💧";
        }
    }

    /**
     * Gemini API 호출
     */
    private String callGeminiAPI(String prompt) {
        try {
            System.out.println(">>> GEMINI API CALL START");
            System.out.println(">>> API Key Status: " + (geminiApiKey != null && !geminiApiKey.trim().isEmpty() ? "LOADED" : "NULL"));
            System.out.println(">>> API Key Length: " + (geminiApiKey != null ? geminiApiKey.length() : 0));
            System.out.println(">>> API Key Value: " + (geminiApiKey != null ? geminiApiKey.substring(0, Math.min(10, geminiApiKey.length())) + "..." : "NULL"));
            
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
                System.out.println(">>> API KEY MISSING - FALLBACK RESPONSE");
                return generateLocalResponse(prompt);
            }
            
            System.out.println(">>> CALLING REAL GEMINI API...");

            String url = geminiBaseUrl + "/models/" + geminiModel + ":generateContent";

            // Request body structure
            Map<String, Object> part = new HashMap<>();
            part.put("text", prompt);
            
            Map<String, Object> content = new HashMap<>();
            content.put("parts", List.of(part));
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-goog-api-key", geminiApiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            System.out.println(">>> REQUEST URL: " + url);
            System.out.println(">>> REQUEST PROMPT LENGTH: " + prompt.length());
            System.out.println(">>> SENDING REQUEST...");
            
            String response = restTemplate.postForObject(url, entity, String.class);
            
            System.out.println(">>> RESPONSE RECEIVED");
            System.out.println(">>> RESPONSE LENGTH: " + (response != null ? response.length() : 0));
            
            // Parse response
            @SuppressWarnings("unchecked")
            Map<String, Object> responseMap = objectMapper.readValue(response, Map.class);
            
            // Check for error
            if (responseMap.containsKey("error")) {
                @SuppressWarnings("unchecked")
                Map<String, Object> error = (Map<String, Object>) responseMap.get("error");
                System.err.println(">>> API ERROR: " + error.get("message"));
                return generateLocalResponse(prompt);
            }
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) responseMap.get("candidates");
            
            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> candidate = candidates.get(0);
                @SuppressWarnings("unchecked")
                Map<String, Object> content2 = (Map<String, Object>) candidate.get("content");
                if (content2 != null) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) content2.get("parts");
                    
                    if (parts != null && !parts.isEmpty()) {
                        String aiResponse = (String) parts.get(0).get("text");
                        System.out.println(">>> AI RESPONSE EXTRACTED - LENGTH: " + aiResponse.length());
                        return aiResponse.trim();
                    }
                }
            }

            System.out.println(">>> PARSING FAILED - FALLBACK");
            return generateLocalResponse(prompt);
        } catch (Exception e) {
            System.err.println(">>> EXCEPTION: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            e.printStackTrace();
            return generateLocalResponse(prompt);
        }
    }

    /**
     * Gemini Vision API 호출 (이미지 분석)
     */
    private String callGeminiVisionAPI(String prompt, String base64Image) {
        try {
            System.out.println(">>> GEMINI VISION API CALL START");
            System.out.println(">>> API Key Status: " + (geminiApiKey != null && !geminiApiKey.trim().isEmpty() ? "LOADED" : "NULL"));
            
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
                System.out.println(">>> API KEY MISSING - FALLBACK RESPONSE");
                return generateLocalFoodAnalysis();
            }
            
            System.out.println(">>> CALLING REAL GEMINI VISION API...");

            String url = geminiBaseUrl + "/models/" + geminiModel + ":generateContent";

            // Vision API Request body structure
            Map<String, Object> textPart = new HashMap<>();
            textPart.put("text", prompt);
            
            Map<String, Object> imagePart = new HashMap<>();
            imagePart.put("inlineData", Map.of(
                "mimeType", "image/jpeg",
                "data", base64Image
            ));
            
            Map<String, Object> content = new HashMap<>();
            content.put("parts", List.of(textPart, imagePart));
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-goog-api-key", geminiApiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            System.out.println(">>> VISION REQUEST URL: " + url);
            System.out.println(">>> SENDING VISION REQUEST...");
            
            String response = restTemplate.postForObject(url, entity, String.class);
            
            System.out.println(">>> VISION RESPONSE RECEIVED");
            
            // Parse response (same as text API)
            @SuppressWarnings("unchecked")
            Map<String, Object> responseMap = objectMapper.readValue(response, Map.class);
            
            if (responseMap.containsKey("error")) {
                @SuppressWarnings("unchecked")
                Map<String, Object> error = (Map<String, Object>) responseMap.get("error");
                System.err.println(">>> VISION API ERROR: " + error.get("message"));
                return generateLocalFoodAnalysis();
            }
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) responseMap.get("candidates");
            
            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> candidate = candidates.get(0);
                @SuppressWarnings("unchecked")
                Map<String, Object> content2 = (Map<String, Object>) candidate.get("content");
                if (content2 != null) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) content2.get("parts");
                    
                    if (parts != null && !parts.isEmpty()) {
                        String aiResponse = (String) parts.get(0).get("text");
                        System.out.println(">>> VISION AI RESPONSE EXTRACTED");
                        return aiResponse.trim();
                    }
                }
            }

            System.out.println(">>> VISION PARSING FAILED - FALLBACK");
            return generateLocalFoodAnalysis();
        } catch (Exception e) {
            System.err.println(">>> VISION EXCEPTION: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            e.printStackTrace();
            return generateLocalFoodAnalysis();
        }
    }

    /**
     * 로컬 응답 생성 (API 실패 시 폴백)
     */
    private String generateLocalResponse(String prompt) {
        if (prompt.contains("체중")) {
            return "체중 데이터를 분석하고 있습니다. 꾸준한 기록으로 건강한 변화를 만들어보세요! 💪";
        } else if (prompt.contains("수면")) {
            return "수면 데이터를 분석하고 있습니다. 7-8시간의 충분한 수면을 목표로 해보세요! 😴";
        } else if (prompt.contains("걸음수")) {
            return "걸음수 데이터를 분석하고 있습니다. 하루 8,000보를 목표로 해보세요! 🚶‍♂️";
        } else if (prompt.contains("물 섭취")) {
            return "물 섭취 데이터를 분석하고 있습니다. 하루 2L 이상의 물을 마시는 것을 목표로 해보세요! 💧";
        }
        
        return "건강 데이터를 분석하고 있습니다. 꾸준한 기록으로 더 나은 건강을 만들어보세요! 🌟";
    }

    /**
     * 목표 유형 선택 시 AI 가이드
     */
    public String guideGoalTypeSelection(Long userId) {
        try {
            String prompt = "사용자가 목표 유형을 선택하는 과정에서 도움을 주세요.\n" +
                           "다음 목표 유형들에 대해 각각의 특징과 주의사항을 설명해주세요:\n" +
                           "1. 체중 감량\n" +
                           "2. 체중 증가\n" +
                           "3. 근육량 증가\n" +
                           "4. 걸음수 목표\n" +
                           "5. 수면 시간 목표\n" +
                           "6. 물 섭취량 목표\n\n" +
                           "각 목표 유형별로:\n" +
                           "- 적합한 대상\n" +
                           "- 달성하기 위한 기본 조건\n" +
                           "- 주의해야 할 점\n" +
                           "- 예상 소요 기간\n\n" +
                           "친근하고 이해하기 쉽게 설명해주세요.";
            
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("목표 유형 가이드 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalGoalTypeGuide();
        }
    }

    /**
     * 목표값 입력 시 AI 가이드
     */
    public String guideGoalValueInput(String goalType, Double currentValue, Long userId) {
        try {
            String prompt = String.format(
                "사용자가 '%s' 목표의 목표값을 설정하는 과정에서 도움을 주세요.\n" +
                "현재값: %.2f\n\n" +
                "다음 정보를 제공해주세요:\n" +
                "1. 현재값 기준으로 현실적인 목표값 범위 제안\n" +
                "2. 단계별 목표 설정 방법 (단기/중기/장기)\n" +
                "3. 목표값 설정 시 고려사항\n" +
                "4. 성공 가능성을 높이는 팁\n" +
                "5. 주의해야 할 위험 요소\n\n" +
                "구체적이고 실용적인 조언을 제공해주세요.",
                goalType, currentValue
            );
            
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("목표값 가이드 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalGoalValueGuide(goalType, currentValue);
        }
    }

    /**
     * 목표 기간 설정 시 AI 가이드
     */
    public String guideGoalTimeline(String goalType, Double targetValue, Double currentValue, Long userId) {
        try {
            double difference = Math.abs(targetValue - currentValue);
            
            String prompt = String.format(
                "사용자가 '%s' 목표의 달성 기간을 설정하는 과정에서 도움을 주세요.\n" +
                "현재값: %.2f\n" +
                "목표값: %.2f\n" +
                "차이: %.2f\n\n" +
                "다음 정보를 제공해주세요:\n" +
                "1. 목표 달성을 위한 권장 기간 (단기/중기/장기)\n" +
                "2. 각 기간별 달성 가능성\n" +
                "3. 단계별 마일스톤 제안\n" +
                "4. 기간 설정 시 고려사항\n" +
                "5. 성공적인 목표 달성을 위한 일정 관리 팁\n\n" +
                "현실적이고 달성 가능한 일정을 제안해주세요.",
                goalType, currentValue, targetValue, difference
            );
            
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("목표 기간 가이드 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalGoalTimelineGuide(goalType, targetValue, currentValue);
        }
    }

    /**
     * 목표 설정 완료 후 최종 검토
     */
    public String reviewGoalSetting(String goalType, Double targetValue, Double currentValue, String targetDate, Long userId) {
        try {
            String prompt = String.format(
                "사용자가 설정한 목표를 최종 검토하고 피드백을 제공해주세요.\n" +
                "목표 유형: %s\n" +
                "현재값: %.2f\n" +
                "목표값: %.2f\n" +
                "목표 날짜: %s\n\n" +
                "다음 관점에서 검토해주세요:\n" +
                "1. 목표의 현실성과 달성 가능성 (1-10점)\n" +
                "2. 목표의 구체성과 측정 가능성\n" +
                "3. 예상되는 어려움과 해결 방안\n" +
                "4. 성공을 위한 핵심 전략 3가지\n" +
                "5. 주간/월간 체크포인트 제안\n" +
                "6. 동기 부여 메시지\n\n" +
                "긍정적이면서도 현실적인 피드백을 제공해주세요.",
                goalType, currentValue, targetValue, targetDate
            );
            
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("목표 검토 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalGoalReview(goalType, targetValue, currentValue, targetDate);
        }
    }

    /**
     * 목표 설정 분석
     */
    public String analyzeGoalSetting(String goalType, Double targetValue, Double currentValue, String targetDate, List<Map<String, Object>> recentData) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("당신은 개인 건강 코치입니다. 다음 목표 설정을 분석하여 사용자에게 친근하고 유용한 피드백을 제공해주세요.\n");
        prompt.append("목표 유형: ").append(goalType).append("\n");
        prompt.append("현재값: ").append(currentValue).append("\n");
        prompt.append("목표값: ").append(targetValue).append("\n");
        prompt.append("목표 날짜: ").append(targetDate).append("\n");
        
        if (!recentData.isEmpty()) {
            prompt.append("최근 30일간의 건강 데이터:\n");
            for (Map<String, Object> data : recentData) {
                prompt.append("  - 날짜: ").append(data.get("record_date"));
                if (data.get("weight") != null) prompt.append(", 체중: ").append(data.get("weight")).append("kg");
                if (data.get("steps") != null) prompt.append(", 걸음수: ").append(data.get("steps")).append("보");
                if (data.get("sleep_hours") != null) prompt.append(", 수면: ").append(data.get("sleep_hours")).append("시간");
                if (data.get("water_intake") != null) prompt.append(", 물: ").append(data.get("water_intake")).append("L");
                prompt.append("\n");
            }
        }
        
        prompt.append("\n이 데이터를 바탕으로 다음 질문에 답변해주세요:\n");
        prompt.append("1. 설정된 목표가 현실적이고 달성 가능한지 평가해주세요.\n");
        prompt.append("2. 목표 달성을 위한 구체적인 조언을 2-3가지 제공해주세요.\n");
        prompt.append("3. 목표 달성 가능성을 백분율로 예측해주세요.\n");
        prompt.append("4. 긍정적이고 동기 부여가 되는 메시지를 포함해주세요.\n");
        prompt.append("답변은 150자 이내로 간결하게 작성해주세요.\n");
        
        return callGeminiAPI(prompt.toString());
    }

    // === 기존 AI 기능들 (Gemini로 통합) ===

    /**
     * AI 기반 건강 요약 생성
     */
    public String generateHealthSummary(Map<String, Object> healthData, String summaryType) {
        try {
            String prompt = buildHealthSummaryPrompt(healthData, summaryType);
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("=== 건강 요약 생성 실패 ===");
            System.err.println("오류 메시지: " + e.getMessage());
            e.printStackTrace();
            return generateLocalSummary(healthData, summaryType);
        }
    }

    /**
     * AI 추천 생성
     */
    public String generateRecommendations(Map<String, Object> healthData) {
        try {
            String prompt = buildRecommendationPrompt(healthData);
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("추천 생성 실패: " + e.getMessage());
            return generateLocalRecommendations(healthData);
        }
    }

    /**
     * 챗봇 응답 생성
     */
    public String generateChatResponse(String question, Map<String, Object> healthData) {
        try {
            String prompt = buildChatPrompt(question, healthData);
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("챗봇 응답 생성 실패: " + e.getMessage());
            return generateLocalChatResponse(question, healthData);
        }
    }

    /**
     * 음식 사진 칼로리 분석
     */
    public String analyzeFoodPhoto(String base64Image) {
        try {
            String prompt = buildFoodAnalysisPrompt();
            return callGeminiVisionAPI(prompt, base64Image);
        } catch (Exception e) {
            System.err.println("음식 사진 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalFoodAnalysis();
        }
    }

    // === 프롬프트 생성 메서드들 ===

    private String buildHealthSummaryPrompt(Map<String, Object> healthData, String summaryType) {
        return String.format(
            "다음은 사용자의 %s 건강 데이터입니다. 친근하고 이해하기 쉬운 요약을 한국어로 작성해주세요:\n\n%s",
            summaryType, healthData.toString()
        );
    }

    private String buildRecommendationPrompt(Map<String, Object> healthData) {
        return String.format(
            "다음 건강 데이터를 분석하여 개인 맞춤형 추천을 한국어로 제공해주세요:\n\n%s",
            healthData.toString()
        );
    }

    private String buildChatPrompt(String question, Map<String, Object> healthData) {
        return String.format(
            "사용자 질문: %s\n\n건강 데이터: %s\n\n위 데이터를 바탕으로 친근하고 도움이 되는 답변을 한국어로 제공해주세요.",
            question, healthData.toString()
        );
    }

    // === 로컬 폴백 메서드들 ===

    private String generateLocalSummary(Map<String, Object> healthData, String summaryType) {
        StringBuilder summary = new StringBuilder();
        
        String periodText = summaryType.equals("daily") ? "오늘" :
                           summaryType.equals("weekly") ? "이번 주" : "이번 달";
        
        summary.append(periodText).append(" 건강 상태를 분석한 결과입니다.\n\n");
        
        if (healthData.containsKey("averageWeight")) {
            summary.append("• 평균 체중: ").append(healthData.get("averageWeight")).append("kg\n");
        }
        if (healthData.containsKey("averageSteps")) {
            summary.append("• 평균 걸음수: ").append(healthData.get("averageSteps")).append("보\n");
        }
        if (healthData.containsKey("averageSleepHours")) {
            summary.append("• 평균 수면시간: ").append(healthData.get("averageSleepHours")).append("시간\n");
        }
        
        summary.append("\n").append(periodText).append(" 건강 관리를 잘하고 계시네요!");
        
        return summary.toString();
    }

    private String generateLocalRecommendations(Map<String, Object> healthData) {
        StringBuilder recommendations = new StringBuilder();
        
        if (healthData.containsKey("averageSleepHours")) {
            double sleepHours = (Double) healthData.get("averageSleepHours");
            if (sleepHours < 7) {
                recommendations.append("• 수면 시간이 부족합니다. 7-8시간의 충분한 수면을 취하도록 노력해보세요.\n");
            }
        }
        
        if (healthData.containsKey("averageSteps")) {
            double steps = (Double) healthData.get("averageSteps");
            if (steps < 8000) {
                recommendations.append("• 걸음수가 부족합니다. 하루 8,000보 이상 걷기를 목표로 해보세요.\n");
            }
        }
        
        if (recommendations.length() == 0) {
            recommendations.append("• 전반적으로 양호한 건강 상태입니다. 꾸준한 관리로 더 나은 건강을 유지해보세요.");
        }
        
        return recommendations.toString();
    }

    private String generateLocalChatResponse(String question, Map<String, Object> healthData) {
        if (question.contains("수면") || question.contains("잠")) {
            return "최근 수면 패턴을 분석해보니 평균 " + 
                   healthData.getOrDefault("averageSleepHours", "0") + 
                   "시간 정도 주무시고 계시네요. 7-8시간의 충분한 수면을 권장드립니다.";
        }
        
        if (question.contains("운동") || question.contains("걸음")) {
            return "최근 활동량을 분석해보니 평균 " + 
                   healthData.getOrDefault("averageSteps", "0") + 
                   "보 정도 걷고 계시네요. 하루 8,000보 이상을 목표로 해보세요.";
        }
        
        return "건강 데이터를 분석한 결과, 전반적으로 양호한 상태입니다. 꾸준한 관리로 더 나은 건강을 유지해보세요!";
    }

    private String buildFoodAnalysisPrompt() {
        return "이 음식 사진을 분석하여 다음 정보를 제공해주세요:\n" +
               "1. 음식의 종류와 이름\n" +
               "2. 예상 칼로리 (kcal)\n" +
               "3. 주요 영양소 (단백질, 탄수화물, 지방)\n" +
               "4. 포션 크기 추정\n" +
               "5. 건강한 식단을 위한 조언\n\n" +
               "답변은 JSON 형태로 다음과 같이 작성해주세요:\n" +
               "{\n" +
               "  \"foodName\": \"음식 이름\",\n" +
               "  \"calories\": 예상칼로리,\n" +
               "  \"protein\": 단백질g,\n" +
               "  \"carbs\": 탄수화물g,\n" +
               "  \"fat\": 지방g,\n" +
               "  \"portionSize\": \"포션 크기\",\n" +
               "  \"advice\": \"건강 조언\"\n" +
               "}";
    }

    private String generateLocalFoodAnalysis() {
        return "{\n" +
               "  \"foodName\": \"일반적인 음식\",\n" +
               "  \"calories\": 300,\n" +
               "  \"protein\": 15,\n" +
               "  \"carbs\": 40,\n" +
               "  \"fat\": 10,\n" +
               "  \"portionSize\": \"1인분\",\n" +
               "  \"advice\": \"균형 잡힌 식단을 위해 다양한 영양소를 섭취하세요!\"\n" +
               "}";
    }

    // === 목표 설정 과정 가이드 폴백 메서드들 ===

    private String generateLocalGoalTypeGuide() {
        return "🎯 **목표 유형 선택 가이드**\n\n" +
               "**1. 체중 감량**\n" +
               "• 적합한 대상: 현재 체중이 건강 범위를 초과하는 경우\n" +
               "• 기본 조건: 칼로리 부족 + 규칙적인 운동\n" +
               "• 주의사항: 급격한 감량은 피하고 주당 0.5-1kg 권장\n" +
               "• 예상 기간: 3-6개월\n\n" +
               "**2. 체중 증가**\n" +
               "• 적합한 대상: 저체중이거나 근육량 증가를 원하는 경우\n" +
               "• 기본 조건: 칼로리 과잉 + 근력 운동\n" +
               "• 주의사항: 건강한 음식으로 체중 증가\n" +
               "• 예상 기간: 3-12개월\n\n" +
               "**3. 근육량 증가**\n" +
               "• 적합한 대상: 근력 향상이나 체형 개선을 원하는 경우\n" +
               "• 기본 조건: 단백질 섭취 + 근력 운동\n" +
               "• 주의사항: 충분한 휴식과 영양 공급\n" +
               "• 예상 기간: 6-12개월\n\n" +
               "**4. 걸음수 목표**\n" +
               "• 적합한 대상: 활동량 증가를 원하는 모든 사람\n" +
               "• 기본 조건: 꾸준한 걷기 + 점진적 증가\n" +
               "• 주의사항: 무리하지 말고 점진적으로 증가\n" +
               "• 예상 기간: 1-3개월\n\n" +
               "**5. 수면 시간 목표**\n" +
               "• 적합한 대상: 수면 부족이나 수면 패턴 개선을 원하는 경우\n" +
               "• 기본 조건: 규칙적인 수면 스케줄 + 수면 환경 개선\n" +
               "• 주의사항: 7-9시간 권장, 개인차 고려\n" +
               "• 예상 기간: 2-4주\n\n" +
               "**6. 물 섭취량 목표**\n" +
               "• 적합한 대상: 수분 섭취 개선을 원하는 모든 사람\n" +
               "• 기본 조건: 하루 2-3L 섭취 + 규칙적인 수분 공급\n" +
               "• 주의사항: 과도한 섭취는 피하고 개인 상황 고려\n" +
               "• 예상 기간: 1-2주";
    }

    private String generateLocalGoalValueGuide(String goalType, Double currentValue) {
        return String.format("🎯 **%s 목표값 설정 가이드**\n\n" +
               "**현재값: %.2f**\n\n" +
               "**1. 현실적인 목표값 범위**\n" +
               "• 단기 목표 (1-3개월): 현재값의 5-10%% 변화\n" +
               "• 중기 목표 (3-6개월): 현재값의 10-20%% 변화\n" +
               "• 장기 목표 (6-12개월): 현재값의 20-30%% 변화\n\n" +
               "**2. 단계별 목표 설정**\n" +
               "• 1단계: 작은 변화로 시작 (현재값의 2-5%%)\n" +
               "• 2단계: 중간 목표 달성 후 다음 단계\n" +
               "• 3단계: 최종 목표로 점진적 접근\n\n" +
               "**3. 성공 가능성을 높이는 팁**\n" +
               "• 너무 큰 목표보다는 작고 달성 가능한 목표\n" +
               "• 주간/월간 체크포인트 설정\n" +
               "• 동기 부여를 위한 보상 시스템\n\n" +
               "**4. 주의사항**\n" +
               "• 개인의 건강 상태와 생활 패턴 고려\n" +
               "• 전문가 상담 필요시 의료진과 상의\n" +
               "• 무리한 목표는 오히려 역효과", goalType, currentValue);
    }

    private String generateLocalGoalTimelineGuide(String goalType, Double targetValue, Double currentValue) {
        double difference = Math.abs(targetValue - currentValue);
        return String.format("⏰ **%s 목표 기간 설정 가이드**\n\n" +
               "**현재값: %.2f → 목표값: %.2f (차이: %.2f)**\n\n" +
               "**1. 권장 기간**\n" +
               "• 단기 (1-3개월): 작은 변화 (%.2f의 25%%)\n" +
               "• 중기 (3-6개월): 중간 변화 (%.2f의 50%%)\n" +
               "• 장기 (6-12개월): 큰 변화 (%.2f의 100%%)\n\n" +
               "**2. 달성 가능성**\n" +
               "• 단기: 80-90%% (높음)\n" +
               "• 중기: 60-70%% (보통)\n" +
               "• 장기: 40-60%% (도전적)\n\n" +
               "**3. 단계별 마일스톤**\n" +
               "• 1개월: 25%% 진행\n" +
               "• 3개월: 50%% 진행\n" +
               "• 6개월: 75%% 진행\n" +
               "• 12개월: 100%% 달성\n\n" +
               "**4. 일정 관리 팁**\n" +
               "• 주간 목표 설정으로 세분화\n" +
               "• 월간 리뷰로 진행 상황 점검\n" +
               "• 필요시 목표 조정 가능", goalType, currentValue, targetValue, difference, difference, difference);
    }

    private String generateLocalGoalReview(String goalType, Double targetValue, Double currentValue, String targetDate) {
        return String.format("✅ **목표 설정 최종 검토**\n\n" +
               "**설정된 목표**\n" +
               "• 유형: %s\n" +
               "• 현재값: %.2f\n" +
               "• 목표값: %.2f\n" +
               "• 목표 날짜: %s\n\n" +
               "**1. 현실성 평가: 7/10점**\n" +
               "• 목표가 현실적이고 달성 가능합니다\n" +
               "• 단계별 접근이 필요합니다\n\n" +
               "**2. 구체성 평가: 8/10점**\n" +
               "• 목표가 구체적이고 측정 가능합니다\n" +
               "• 명확한 성공 기준이 있습니다\n\n" +
               "**3. 핵심 전략**\n" +
               "• 꾸준한 기록과 모니터링\n" +
               "• 주간 목표 설정으로 세분화\n" +
               "• 동기 부여를 위한 보상 시스템\n\n" +
               "**4. 체크포인트**\n" +
               "• 주간: 진행 상황 점검\n" +
               "• 월간: 목표 조정 및 전략 수정\n\n" +
               "**5. 동기 부여 메시지**\n" +
               "💪 \"작은 시작이 큰 변화를 만듭니다. 꾸준함이 성공의 열쇠입니다!\"", 
               goalType, currentValue, targetValue, targetDate);
    }

    // === 운동 분석 관련 메서드들 ===
    public String analyzeExercise(Map<String, Object> exerciseData) {
        try {
            System.out.println(">>> EXERCISE ANALYSIS START");
            String exerciseType = (String) exerciseData.get("exerciseType");
            Integer duration = (Integer) exerciseData.get("duration");
            String intensity = (String) exerciseData.get("intensity");
            Integer caloriesBurned = (Integer) exerciseData.get("caloriesBurned");
            Integer userWeight = (Integer) exerciseData.get("userWeight");
            Integer userAge = (Integer) exerciseData.get("userAge");
            Integer userHeight = (Integer) exerciseData.get("userHeight");

            String prompt = buildExerciseAnalysisPrompt(exerciseType, duration, intensity, caloriesBurned, userWeight, userAge, userHeight);
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("운동 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalExerciseAnalysis(exerciseData);
        }
    }

    public String getExerciseRecommendations(Map<String, Object> userData) {
        try {
            System.out.println(">>> EXERCISE RECOMMENDATIONS START");
            String currentExerciseType = (String) userData.get("currentExerciseType");
            Integer totalMinutes = (Integer) userData.get("totalMinutes");
            Integer averageMinutes = (Integer) userData.get("averageMinutes");
            Integer goalMinutes = (Integer) userData.get("goalMinutes");
            Integer userWeight = (Integer) userData.get("userWeight");
            Integer userAge = (Integer) userData.get("userAge");
            Integer userHeight = (Integer) userData.get("userHeight");

            String prompt = buildExerciseRecommendationPrompt(currentExerciseType, totalMinutes, averageMinutes, goalMinutes, userWeight, userAge, userHeight);
            return callGeminiAPI(prompt);
        } catch (Exception e) {
            System.err.println("운동 추천 실패: " + e.getMessage());
            e.printStackTrace();
            return generateLocalExerciseRecommendations(userData);
        }
    }

    private String buildExerciseAnalysisPrompt(String exerciseType, Integer duration, String intensity, Integer caloriesBurned, Integer userWeight, Integer userAge, Integer userHeight) {
        return String.format("운동 분석을 해주세요.\n\n" +
               "**운동 정보**\n" +
               "• 운동 종류: %s\n" +
               "• 운동 시간: %d분\n" +
               "• 운동 강도: %s\n" +
               "• 소모 칼로리: %d kcal\n" +
               "• 사용자 체중: %dkg\n" +
               "• 사용자 나이: %d세\n" +
               "• 사용자 키: %dcm\n\n" +
               "다음 항목들을 분석해주세요:\n" +
               "1. 운동 효과 평가 (칼로리 소모, 근력 향상, 심폐 기능 등)\n" +
               "2. 운동 강도 적절성 (나이와 체력 수준 고려)\n" +
               "3. 운동 시간 최적화 제안\n" +
               "4. 부상 예방 조언\n" +
               "5. 운동 후 회복 팁\n" +
               "6. 다음 운동을 위한 개선점\n\n" +
               "답변은 JSON 형태로 다음과 같이 작성해주세요:\n" +
               "{\n" +
               "  \"effectiveness\": \"운동 효과 평가\",\n" +
               "  \"intensityRating\": \"강도 적절성 (1-10점)\",\n" +
               "  \"calorieEfficiency\": \"칼로리 효율성\",\n" +
               "  \"injuryPrevention\": \"부상 예방 조언\",\n" +
               "  \"recoveryTips\": \"회복 팁\",\n" +
               "  \"improvements\": \"개선점\",\n" +
               "  \"nextWorkout\": \"다음 운동 제안\"\n" +
               "}", 
               exerciseType, duration, intensity, caloriesBurned, userWeight, userAge, userHeight);
    }

    private String buildExerciseRecommendationPrompt(String currentExerciseType, Integer totalMinutes, Integer averageMinutes, Integer goalMinutes, Integer userWeight, Integer userAge, Integer userHeight) {
        return String.format("맞춤 운동 추천을 해주세요.\n\n" +
               "**사용자 정보**\n" +
               "• 현재 주 운동: %s\n" +
               "• 주간 총 운동 시간: %d분\n" +
               "• 평균 운동 시간: %d분\n" +
               "• 목표 운동 시간: %d분\n" +
               "• 체중: %dkg\n" +
               "• 나이: %d세\n" +
               "• 키: %dcm\n\n" +
               "다음 항목들을 추천해주세요:\n" +
               "1. 현재 운동 루틴 개선안\n" +
               "2. 추가 추천 운동 (3-5개)\n" +
               "3. 운동 강도 조절 방안\n" +
               "4. 주간 운동 계획\n" +
               "5. 목표 달성을 위한 전략\n" +
               "6. 부상 예방 운동\n" +
               "7. 운동 동기 부여 팁\n\n" +
               "답변은 JSON 형태로 다음과 같이 작성해주세요:\n" +
               "{\n" +
               "  \"currentRoutineImprovement\": \"현재 루틴 개선안\",\n" +
               "  \"recommendedExercises\": [\"운동1\", \"운동2\", \"운동3\"],\n" +
               "  \"intensityAdjustment\": \"강도 조절 방안\",\n" +
               "  \"weeklyPlan\": \"주간 운동 계획\",\n" +
               "  \"goalStrategy\": \"목표 달성 전략\",\n" +
               "  \"injuryPrevention\": \"부상 예방 운동\",\n" +
               "  \"motivationTips\": \"동기 부여 팁\"\n" +
               "}", 
               currentExerciseType, totalMinutes, averageMinutes, goalMinutes, userWeight, userAge, userHeight);
    }

    private String generateLocalExerciseAnalysis(Map<String, Object> exerciseData) {
        String exerciseType = (String) exerciseData.get("exerciseType");
        Integer duration = (Integer) exerciseData.get("duration");
        String intensity = (String) exerciseData.get("intensity");
        
        return String.format("{\n" +
               "  \"effectiveness\": \"%s %d분은 좋은 운동입니다! 심폐 기능과 근력 향상에 도움이 됩니다.\",\n" +
               "  \"intensityRating\": \"7\",\n" +
               "  \"calorieEfficiency\": \"칼로리 소모가 효과적입니다. 꾸준한 운동으로 더 좋은 결과를 얻을 수 있습니다.\",\n" +
               "  \"injuryPrevention\": \"운동 전 충분한 준비운동과 운동 후 스트레칭을 잊지 마세요.\",\n" +
               "  \"recoveryTips\": \"운동 후 충분한 수분 섭취와 휴식을 취하세요.\",\n" +
               "  \"improvements\": \"운동 강도를 점진적으로 늘려보세요.\",\n" +
               "  \"nextWorkout\": \"다음에는 다른 운동과 조합해보세요.\"\n" +
               "}", exerciseType, duration);
    }

    private String generateLocalExerciseRecommendations(Map<String, Object> userData) {
        String currentExerciseType = (String) userData.get("currentExerciseType");
        Integer totalMinutes = (Integer) userData.get("totalMinutes");
        Integer goalMinutes = (Integer) userData.get("goalMinutes");
        
        return String.format("{\n" +
               "  \"currentRoutineImprovement\": \"현재 %s 운동을 잘하고 있습니다. 시간을 점진적으로 늘려보세요.\",\n" +
               "  \"recommendedExercises\": [\"걷기\", \"자전거\", \"수영\", \"요가\", \"근력운동\"],\n" +
               "  \"intensityAdjustment\": \"운동 강도를 주 2-3회는 높게, 나머지는 중간 강도로 조절하세요.\",\n" +
               "  \"weeklyPlan\": \"주 %d분 목표를 위해 매일 %d분씩 운동하세요.\",\n" +
               "  \"goalStrategy\": \"꾸준한 기록과 작은 목표 설정으로 동기를 유지하세요.\",\n" +
               "  \"injuryPrevention\": \"운동 전후 스트레칭과 충분한 휴식을 취하세요.\",\n" +
               "  \"motivationTips\": \"운동 파트너와 함께하거나 좋아하는 음악을 들으며 운동하세요.\"\n" +
               "}", currentExerciseType, goalMinutes, Math.round(goalMinutes / 7));
    }
}