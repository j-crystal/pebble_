package com.crystal.helthapp.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.entity.HealthSummary;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.HealthDataRepository;
import com.crystal.helthapp.repository.HealthSummaryRepository;
import com.crystal.helthapp.repository.UserRepository;

@Service
public class AIHealthService {

    @Autowired
    private HealthDataRepository healthDataRepository;
    
    @Autowired
    private HealthSummaryRepository healthSummaryRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private GeminiService geminiService;

    /**
     * AI 기반 건강 상태 요약 생성
     */
    public ApiResponse<HealthSummary> generateHealthSummary(Long userId, HealthSummary.SummaryType summaryType) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

            // 기간 설정
            LocalDateTime[] period = getPeriodRange(summaryType);
            LocalDateTime periodStart = period[0];
            LocalDateTime periodEnd = period[1];

            // 해당 기간의 건강 데이터 조회 (원시 데이터로 안전하게)
            List<Map<String, Object>> healthRawDataList;
            try {
                List<Object[]> rawDataArray = healthDataRepository.findRawHealthDataByUser(userId);
                System.out.println("AI Health Summary - 조회된 원시 건강 데이터 개수: " + rawDataArray.size());
                
                // Object[]를 Map<String, Object>로 변환
                healthRawDataList = new ArrayList<>();
                for (Object[] row : rawDataArray) {
                    Map<String, Object> data = new HashMap<>();
                    data.put("id", row[0]);
                    
                    // record_date를 LocalDateTime으로 안전하게 변환
                    Object recordDateObj = row[1];
                    if (recordDateObj instanceof java.sql.Timestamp) {
                        data.put("record_date", ((java.sql.Timestamp) recordDateObj).toLocalDateTime());
                    } else if (recordDateObj instanceof LocalDateTime) {
                        data.put("record_date", recordDateObj);
                    } else {
                        data.put("record_date", null);
                    }
                    
                    data.put("weight", row[2]);
                    data.put("steps", row[5]);
                    data.put("sleep_hours", row[7]);
                    data.put("water_intake", row[8]);
                    data.put("mood", row[9]);
                    healthRawDataList.add(data);
                }
            } catch (Exception e) {
                System.err.println("AI Health Summary - 원시 건강 데이터 조회 중 오류: " + e.getMessage());
                // 오류 시 기본 요약 제공
                return createDefaultHealthSummary(user, summaryType, periodStart, periodEnd);
            }

            if (healthRawDataList.isEmpty()) {
                // 건강 데이터가 없을 때 기본 요약 제공
                System.out.println("AI Health Summary - 건강 데이터가 없어 기본 요약 제공");
                return createDefaultHealthSummary(user, summaryType, periodStart, periodEnd);
            }

            // 실제 건강 데이터 통계 계산
            Map<String, Object> statistics = calculateHealthStatistics(healthRawDataList);
            
            // AI 요약 생성 (Gemini API 사용)
            String aiSummary = geminiService.generateHealthSummary(statistics, summaryType.toString());
            String recommendations = geminiService.generateRecommendations(statistics);

            // HealthSummary 엔티티 생성 및 저장
            HealthSummary healthSummary = new HealthSummary();
            healthSummary.setUser(user);
            healthSummary.setSummaryType(summaryType);
            healthSummary.setPeriodStart(periodStart);
            healthSummary.setPeriodEnd(periodEnd);
            healthSummary.setAiGeneratedSummary(aiSummary);
            healthSummary.setKeyMetrics(statistics.toString());
            healthSummary.setRecommendations(recommendations);

            HealthSummary savedSummary = healthSummaryRepository.save(healthSummary);

            return ApiResponse.success(savedSummary, "건강 요약이 생성되었습니다.");
        } catch (Exception e) {
            System.err.println("AI Health Summary 생성 실패: " + e.getMessage());
            e.printStackTrace();
            return ApiResponse.error("건강 요약 생성 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 기간 범위 계산
     */
    private LocalDateTime[] getPeriodRange(HealthSummary.SummaryType summaryType) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime start;
        
        switch (summaryType) {
            case DAILY:
                start = now.toLocalDate().atStartOfDay();
                break;
            case WEEKLY:
                start = now.minusDays(7);
                break;
            case MONTHLY:
                start = now.minusDays(30);
                break;
            default:
                start = now.minusDays(7);
        }
        
        return new LocalDateTime[]{start, now};
    }

    /**
     * 실제 건강 데이터 통계 계산
     */
    private Map<String, Object> calculateHealthStatistics(List<Map<String, Object>> healthDataList) {
        Map<String, Object> statistics = new HashMap<>();
        
        if (healthDataList.isEmpty()) {
            statistics.put("totalRecords", 0);
            statistics.put("message", "건강 데이터가 없습니다");
            return statistics;
        }

        // 기본 통계
        statistics.put("totalRecords", healthDataList.size());
        statistics.put("period", "최근 " + healthDataList.size() + "일간");

        // 체중 통계
        List<Double> weights = healthDataList.stream()
                .filter(data -> data.get("weight") != null)
                .map(data -> ((Number) data.get("weight")).doubleValue())
                .collect(Collectors.toList());
        
        if (!weights.isEmpty()) {
            double avgWeight = weights.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double minWeight = weights.stream().mapToDouble(Double::doubleValue).min().orElse(0.0);
            double maxWeight = weights.stream().mapToDouble(Double::doubleValue).max().orElse(0.0);
            
            statistics.put("averageWeight", Math.round(avgWeight * 10.0) / 10.0);
            statistics.put("minWeight", Math.round(minWeight * 10.0) / 10.0);
            statistics.put("maxWeight", Math.round(maxWeight * 10.0) / 10.0);
            statistics.put("weightChange", Math.round((maxWeight - minWeight) * 10.0) / 10.0);
        }

        // 걸음수 통계
        List<Integer> steps = healthDataList.stream()
                .filter(data -> data.get("steps") != null)
                .map(data -> ((Number) data.get("steps")).intValue())
                .collect(Collectors.toList());
        
        if (!steps.isEmpty()) {
            double avgSteps = steps.stream().mapToInt(Integer::intValue).average().orElse(0.0);
            int totalSteps = steps.stream().mapToInt(Integer::intValue).sum();
            
            statistics.put("averageSteps", Math.round(avgSteps));
            statistics.put("totalSteps", totalSteps);
        }

        // 수면 통계
        List<Double> sleepHours = healthDataList.stream()
                .filter(data -> data.get("sleep_hours") != null)
                .map(data -> ((Number) data.get("sleep_hours")).doubleValue())
                .collect(Collectors.toList());
        
        if (!sleepHours.isEmpty()) {
            double avgSleep = sleepHours.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double minSleep = sleepHours.stream().mapToDouble(Double::doubleValue).min().orElse(0.0);
            double maxSleep = sleepHours.stream().mapToDouble(Double::doubleValue).max().orElse(0.0);
            
            statistics.put("averageSleepHours", Math.round(avgSleep * 10.0) / 10.0);
            statistics.put("minSleepHours", Math.round(minSleep * 10.0) / 10.0);
            statistics.put("maxSleepHours", Math.round(maxSleep * 10.0) / 10.0);
        }

        // 물 섭취 통계
        List<Double> waterIntake = healthDataList.stream()
                .filter(data -> data.get("water_intake") != null)
                .map(data -> ((Number) data.get("water_intake")).doubleValue())
                .collect(Collectors.toList());
        
        if (!waterIntake.isEmpty()) {
            double avgWater = waterIntake.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double totalWater = waterIntake.stream().mapToDouble(Double::doubleValue).sum();
            
            statistics.put("averageWaterIntake", Math.round(avgWater * 10.0) / 10.0);
            statistics.put("totalWaterIntake", Math.round(totalWater * 10.0) / 10.0);
        }

        // 기분 통계
        Map<String, Long> moodCounts = healthDataList.stream()
                .filter(data -> data.get("mood") != null)
                .collect(Collectors.groupingBy(
                    data -> data.get("mood").toString(),
                    Collectors.counting()
                ));
        
        if (!moodCounts.isEmpty()) {
            statistics.put("moodDistribution", moodCounts);
            String mostCommonMood = moodCounts.entrySet().stream()
                    .max(Map.Entry.comparingByValue())
                    .map(Map.Entry::getKey)
                    .orElse("NEUTRAL");
            statistics.put("mostCommonMood", mostCommonMood);
        }

        return statistics;
    }

    /**
     * 기본 건강 요약 생성 (데이터가 없을 때)
     */
    private ApiResponse<HealthSummary> createDefaultHealthSummary(User user, HealthSummary.SummaryType summaryType, 
                                                                  LocalDateTime periodStart, LocalDateTime periodEnd) {
        try {
            HealthSummary healthSummary = new HealthSummary();
            healthSummary.setUser(user);
            healthSummary.setSummaryType(summaryType);
            healthSummary.setPeriodStart(periodStart);
            healthSummary.setPeriodEnd(periodEnd);
            healthSummary.setAiGeneratedSummary("건강 데이터가 없습니다. 꾸준히 기록해서 건강한 변화를 만들어보세요! 💪");
            healthSummary.setKeyMetrics("{\"totalRecords\": 0, \"message\": \"건강 데이터가 없습니다\"}");
            healthSummary.setRecommendations("• 매일 체중, 걸음수, 수면 시간을 기록해보세요\n• 꾸준한 기록이 건강 관리의 첫걸음입니다");

            HealthSummary savedSummary = healthSummaryRepository.save(healthSummary);
            return ApiResponse.success(savedSummary, "기본 건강 요약이 생성되었습니다.");
        } catch (Exception e) {
            System.err.println("기본 건강 요약 생성 실패: " + e.getMessage());
            return ApiResponse.error("건강 요약 생성 중 오류가 발생했습니다: " + e.getMessage());
        }
    }
}
