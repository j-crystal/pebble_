package com.crystal.helthapp.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.entity.Goal;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.GoalRepository;

@Service
public class GoalService {

    @Autowired
    private GoalRepository goalRepository;

    @Autowired
    private UserService userService;

    /**
     * 목표 생성
     */
    public ApiResponse<Goal> createGoal(Long userId, Map<String, Object> goalData) {
        try {
            System.out.println("=== GoalService.createGoal 시작 ===");
            System.out.println("userId: " + userId);
            System.out.println("목표 데이터 전체: " + goalData);
            System.out.println("type: " + goalData.get("type"));
            System.out.println("title: " + goalData.get("title"));
            System.out.println("targetValue: " + goalData.get("targetValue"));
            System.out.println("currentValue: " + goalData.get("currentValue"));
            System.out.println("targetDate: " + goalData.get("targetDate"));
            System.out.println("priority: " + goalData.get("priority"));
            
            // 사용자 조회
            User user = userService.findById(userId);
            if (user == null) {
                System.err.println("사용자를 찾을 수 없음: " + userId);
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            // 목표 생성
            Goal goal = new Goal();
            goal.setUser(user);
            goal.setType((String) goalData.get("type"));
            goal.setTitle((String) goalData.get("title"));
            goal.setDescription((String) goalData.get("description"));
            
            // targetValue 처리
            Object targetValueObj = goalData.get("targetValue");
            if (targetValueObj != null) {
                try {
                    goal.setTargetValue(Double.valueOf(targetValueObj.toString()));
                } catch (NumberFormatException e) {
                    System.err.println("잘못된 목표값 형식: " + targetValueObj);
                    return ApiResponse.error("목표값 형식이 올바르지 않습니다.");
                }
            } else {
                System.err.println("목표값이 없음");
                return ApiResponse.error("목표값은 필수입니다.");
            }
            
            // currentValue 처리
            Object currentValueObj = goalData.get("currentValue");
            if (currentValueObj != null) {
                try {
                    goal.setCurrentValue(Double.valueOf(currentValueObj.toString()));
                } catch (NumberFormatException e) {
                    System.err.println("잘못된 현재값 형식: " + currentValueObj);
                    goal.setCurrentValue(0.0);
                }
            } else {
                goal.setCurrentValue(0.0);
            }
            
            // targetDate 처리
            Object targetDateObj = goalData.get("targetDate");
            if (targetDateObj != null && !targetDateObj.toString().trim().isEmpty()) {
                try {
                    goal.setTargetDate(LocalDateTime.parse(targetDateObj.toString()));
                } catch (Exception e) {
                    System.err.println("잘못된 목표 날짜 형식: " + targetDateObj);
                    return ApiResponse.error("목표 날짜 형식이 올바르지 않습니다.");
                }
            } else {
                System.err.println("목표 날짜가 없음");
                return ApiResponse.error("목표 날짜는 필수입니다.");
            }
            
            goal.setPriority((String) goalData.getOrDefault("priority", "medium"));
            goal.setStatus("ACTIVE");

            Goal savedGoal = goalRepository.save(goal);
            System.out.println("목표 생성 완료: " + savedGoal.getId());
            
            return ApiResponse.success(savedGoal, "목표가 성공적으로 생성되었습니다.");
        } catch (Exception e) {
            System.err.println("GoalService.createGoal 오류: " + e.getMessage());
            e.printStackTrace();
            return ApiResponse.error("목표 생성 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 목록 조회
     */
    public ApiResponse<Page<Goal>> getGoals(Long userId, Pageable pageable) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Page<Goal> goals = goalRepository.findByUser(user, pageable);
            return ApiResponse.success(goals, "목표 목록을 조회했습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 목록 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 상세 조회
     */
    public ApiResponse<Goal> getGoal(Long userId, Long goalId) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Optional<Goal> goal = goalRepository.findById(goalId);
            if (goal.isEmpty() || !goal.get().getUser().getId().equals(userId)) {
                return ApiResponse.error("목표를 찾을 수 없습니다.");
            }

            return ApiResponse.success(goal.get(), "목표를 조회했습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 수정
     */
    public ApiResponse<Goal> updateGoal(Long userId, Long goalId, Map<String, Object> goalData) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Optional<Goal> goalOpt = goalRepository.findById(goalId);
            if (goalOpt.isEmpty() || !goalOpt.get().getUser().getId().equals(userId)) {
                return ApiResponse.error("목표를 찾을 수 없습니다.");
            }

            Goal goal = goalOpt.get();
            
            // 수정 가능한 필드만 업데이트
            if (goalData.containsKey("title")) {
                goal.setTitle((String) goalData.get("title"));
            }
            if (goalData.containsKey("description")) {
                goal.setDescription((String) goalData.get("description"));
            }
            if (goalData.containsKey("targetValue")) {
                Object targetValueObj = goalData.get("targetValue");
                if (targetValueObj != null) {
                    goal.setTargetValue(Double.valueOf(targetValueObj.toString()));
                }
            }
            if (goalData.containsKey("targetDate")) {
                Object targetDateObj = goalData.get("targetDate");
                if (targetDateObj != null && !targetDateObj.toString().trim().isEmpty()) {
                    try {
                        goal.setTargetDate(LocalDateTime.parse(targetDateObj.toString()));
                    } catch (Exception e) {
                        return ApiResponse.error("목표 날짜 형식이 올바르지 않습니다.");
                    }
                }
            }
            if (goalData.containsKey("priority")) {
                goal.setPriority((String) goalData.get("priority"));
            }

            Goal updatedGoal = goalRepository.save(goal);
            return ApiResponse.success(updatedGoal, "목표가 성공적으로 수정되었습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 수정 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 삭제
     */
    public ApiResponse<Void> deleteGoal(Long userId, Long goalId) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Optional<Goal> goal = goalRepository.findById(goalId);
            if (goal.isEmpty() || !goal.get().getUser().getId().equals(userId)) {
                return ApiResponse.error("목표를 찾을 수 없습니다.");
            }

            goalRepository.delete(goal.get());
            return ApiResponse.success(null, "목표가 성공적으로 삭제되었습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 삭제 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 진행률 업데이트
     */
    public ApiResponse<Goal> updateProgress(Long userId, Long goalId, Double currentValue) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Optional<Goal> goalOpt = goalRepository.findById(goalId);
            if (goalOpt.isEmpty() || !goalOpt.get().getUser().getId().equals(userId)) {
                return ApiResponse.error("목표를 찾을 수 없습니다.");
            }

            Goal goal = goalOpt.get();
            goal.setCurrentValue(currentValue);

            // 목표 달성 체크
            if (currentValue >= goal.getTargetValue() && goal.getStatus().equals("ACTIVE")) {
                goal.setStatus("COMPLETED");
                goal.setCompletedAt(LocalDateTime.now());
            }

            Goal updatedGoal = goalRepository.save(goal);
            return ApiResponse.success(updatedGoal, "진행률이 성공적으로 업데이트되었습니다.");
        } catch (Exception e) {
            return ApiResponse.error("진행률 업데이트 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 통계 조회
     */
    public ApiResponse<Map<String, Object>> getGoalStatistics(Long userId) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Map<String, Object> statistics = new HashMap<>();
            
            // 전체 목표 수
            long totalGoals = goalRepository.countByUser(user);
            statistics.put("totalGoals", totalGoals);
            
            // 활성 목표 수
            long activeGoals = goalRepository.countByUserAndStatus(user, "ACTIVE");
            statistics.put("activeGoals", activeGoals);
            
            // 완료된 목표 수
            long completedGoals = goalRepository.countByUserAndStatus(user, "COMPLETED");
            statistics.put("completedGoals", completedGoals);
            
            // 평균 진행률
            Double averageProgress = goalRepository.getAverageProgressByUser(user);
            statistics.put("averageProgress", averageProgress != null ? averageProgress : 0.0);
            
            // 타입별 통계
            List<Object[]> typeStats = goalRepository.getGoalStatisticsByUserAndType(user);
            Map<String, Object> typeStatistics = new HashMap<>();
            for (Object[] stat : typeStats) {
                Map<String, Object> typeStat = new HashMap<>();
                typeStat.put("count", stat[1]);
                typeStat.put("averageProgress", stat[2]);
                typeStatistics.put((String) stat[0], typeStat);
            }
            statistics.put("typeStatistics", typeStatistics);
            
            // 우선순위별 통계
            List<Object[]> priorityStats = goalRepository.getGoalStatisticsByUserAndPriority(user);
            Map<String, Object> priorityStatistics = new HashMap<>();
            for (Object[] stat : priorityStats) {
                Map<String, Object> priorityStat = new HashMap<>();
                priorityStat.put("count", stat[1]);
                priorityStat.put("averageProgress", stat[2]);
                priorityStatistics.put((String) stat[0], priorityStat);
            }
            statistics.put("priorityStatistics", priorityStatistics);
            
            // 진행률 분포
            List<Object[]> progressDistribution = goalRepository.getGoalProgressDistribution(user);
            Map<String, Long> progressStats = new HashMap<>();
            for (Object[] stat : progressDistribution) {
                progressStats.put((String) stat[0], (Long) stat[1]);
            }
            statistics.put("progressDistribution", progressStats);
            
            return ApiResponse.success(statistics, "목표 통계를 조회했습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 통계 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 달성 히스토리 조회
     */
    public ApiResponse<Page<Goal>> getGoalHistory(Long userId, Pageable pageable) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            Page<Goal> completedGoals = goalRepository.findCompletedGoalsByUser(user, pageable);
            return ApiResponse.success(completedGoals, "목표 달성 히스토리를 조회했습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 히스토리 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 추천
     */
    public ApiResponse<List<Map<String, Object>>> getRecommendedGoals(Long userId) {
        try {
            User user = userService.findById(userId);
            if (user == null) {
                return ApiResponse.error("사용자를 찾을 수 없습니다.");
            }

            // 사용자 데이터 기반 목표 추천 로직
            List<Map<String, Object>> recommendations = new java.util.ArrayList<>();
            
            // BMI 기반 목표 추천
            if (user.getHeight() != null && user.getWeight() != null) {
                double bmi = user.getWeight() / Math.pow(user.getHeight() / 100.0, 2);
                
                if (bmi > 25) {
                    Map<String, Object> weightLossGoal = new HashMap<>();
                    weightLossGoal.put("type", "weight_loss");
                    weightLossGoal.put("title", "건강한 체중 감량");
                    weightLossGoal.put("description", "BMI를 고려한 안전한 체중 감량 목표입니다.");
                    weightLossGoal.put("targetValue", Math.max(1.0, (user.getWeight() - 70) * 0.1));
                    weightLossGoal.put("priority", "high");
                    recommendations.add(weightLossGoal);
                } else if (bmi < 18.5) {
                    Map<String, Object> weightGainGoal = new HashMap<>();
                    weightGainGoal.put("type", "weight_gain");
                    weightGainGoal.put("title", "건강한 체중 증가");
                    weightGainGoal.put("description", "BMI를 고려한 안전한 체중 증가 목표입니다.");
                    weightGainGoal.put("targetValue", Math.max(1.0, (70 - user.getWeight()) * 0.1));
                    weightGainGoal.put("priority", "medium");
                    recommendations.add(weightGainGoal);
                }
            }
            
            // 활동 수준 기반 목표 추천
            if (user.getActivityLevel() != null) {
                switch (user.getActivityLevel()) {
                    case SEDENTARY:
                        Map<String, Object> cardioGoal = new HashMap<>();
                        cardioGoal.put("type", "cardio");
                        cardioGoal.put("title", "유산소 운동 시작");
                        cardioGoal.put("description", "건강한 생활을 위한 유산소 운동 목표입니다.");
                        cardioGoal.put("targetValue", 30.0);
                        cardioGoal.put("priority", "high");
                        recommendations.add(cardioGoal);
                        break;
                    case LIGHT:
                        Map<String, Object> stepsGoal = new HashMap<>();
                        stepsGoal.put("type", "steps");
                        stepsGoal.put("title", "일일 걸음 수 증가");
                        stepsGoal.put("description", "활동량을 늘리기 위한 걸음 수 목표입니다.");
                        stepsGoal.put("targetValue", 8000.0);
                        stepsGoal.put("priority", "medium");
                        recommendations.add(stepsGoal);
                        break;
                    case MODERATE:
                        Map<String, Object> strengthGoal = new HashMap<>();
                        strengthGoal.put("type", "strength");
                        strengthGoal.put("title", "근력 운동 강화");
                        strengthGoal.put("description", "현재 활동 수준을 유지하면서 근력 운동을 추가하세요.");
                        strengthGoal.put("targetValue", 45.0);
                        strengthGoal.put("priority", "medium");
                        recommendations.add(strengthGoal);
                        break;
                    case ACTIVE:
                        Map<String, Object> enduranceGoal = new HashMap<>();
                        enduranceGoal.put("type", "endurance");
                        enduranceGoal.put("title", "지구력 향상");
                        enduranceGoal.put("description", "현재 활동 수준을 유지하면서 지구력을 향상시키세요.");
                        enduranceGoal.put("targetValue", 60.0);
                        enduranceGoal.put("priority", "low");
                        recommendations.add(enduranceGoal);
                        break;
                    case VERY_ACTIVE:
                        Map<String, Object> recoveryGoal = new HashMap<>();
                        recoveryGoal.put("type", "recovery");
                        recoveryGoal.put("title", "회복 및 유지");
                        recoveryGoal.put("description", "현재 높은 활동 수준을 유지하면서 적절한 회복을 하세요.");
                        recoveryGoal.put("targetValue", 30.0);
                        recoveryGoal.put("priority", "low");
                        recommendations.add(recoveryGoal);
                        break;
                }
            }
            
            return ApiResponse.success(recommendations, "목표 추천을 조회했습니다.");
        } catch (Exception e) {
            return ApiResponse.error("목표 추천 중 오류가 발생했습니다: " + e.getMessage());
        }
    }
}
