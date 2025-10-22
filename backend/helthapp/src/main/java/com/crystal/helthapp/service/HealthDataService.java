package com.crystal.helthapp.service;

import com.crystal.helthapp.dto.HealthDataRequest;
import com.crystal.helthapp.dto.HealthDataResponse;
import com.crystal.helthapp.entity.HealthData;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.HealthDataRepository;
import com.crystal.helthapp.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

@Service
public class HealthDataService {

    private final HealthDataRepository healthDataRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;

    public HealthDataService(HealthDataRepository healthDataRepository, UserRepository userRepository, GeminiService geminiService) {
        this.healthDataRepository = healthDataRepository;
        this.userRepository = userRepository;
        this.geminiService = geminiService;
    }

    public User getCurrentAuthenticatedUser() {
        try {
            System.out.println("=== getCurrentAuthenticatedUser 시작 ===");
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            System.out.println("Authentication 객체: " + authentication);
            
            if (authentication == null) {
                System.err.println("Authentication 객체가 null입니다.");
                throw new IllegalStateException("인증된 사용자가 없습니다.");
            }
            
            if (!authentication.isAuthenticated()) {
                System.err.println("Authentication이 인증되지 않았습니다.");
                throw new IllegalStateException("인증된 사용자가 없습니다.");
            }
            
            System.out.println("Authentication 이름: " + authentication.getName());
            System.out.println("Authentication Principal: " + authentication.getPrincipal());
            System.out.println("Authentication Principal 타입: " + authentication.getPrincipal().getClass().getName());
            
            // JwtAuthenticationFilter에서 User 객체를 직접 전달하므로
            if (authentication.getPrincipal() instanceof User) {
                User user = (User) authentication.getPrincipal();
                System.out.println("User 객체 직접 반환: " + user.getEmail());
                return user;
            }
            
            // 폴백: 이메일로 사용자 조회
            String userEmail = authentication.getName();
            System.out.println("이메일로 사용자 조회: " + userEmail);
            if (userEmail == null || userEmail.trim().isEmpty()) {
                System.err.println("사용자 이메일이 null 또는 빈 문자열입니다.");
                throw new IllegalStateException("사용자 이메일을 찾을 수 없습니다.");
            }
            User user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: " + userEmail));
            System.out.println("이메일로 사용자 조회 성공: " + user.getEmail());
            return user;
        } catch (Exception e) {
            System.err.println("getCurrentAuthenticatedUser 오류: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Transactional
    public HealthDataResponse addHealthData(HealthDataRequest request) {
        User currentUser = getCurrentAuthenticatedUser();

        // 같은 날짜에 이미 데이터가 있는지 확인
        LocalDateTime recordDate = request.getRecordDate();
        LocalDateTime startOfDay = recordDate.toLocalDate().atStartOfDay();
        LocalDateTime endOfDay = recordDate.toLocalDate().atTime(23, 59, 59);
        
        List<HealthData> existingData = healthDataRepository.findByUserAndRecordDateBetween(
            currentUser, startOfDay, endOfDay
        );
        
        HealthData healthData;
        if (!existingData.isEmpty()) {
            // 기존 데이터가 있으면 업데이트
            healthData = existingData.get(0);
            System.out.println("기존 데이터 업데이트 - ID: " + healthData.getId());
        } else {
            // 새 데이터 생성
            healthData = new HealthData();
            healthData.setUser(currentUser);
            healthData.setRecordDate(request.getRecordDate());
            System.out.println("새 데이터 생성");
        }
        
        // 체중 관련 (null이 아닌 값만 업데이트)
        if (request.getWeight() != null) {
            healthData.setWeight(request.getWeight());
        }
        if (request.getBodyFatPercentage() != null) {
            healthData.setBodyFatPercentage(request.getBodyFatPercentage());
        }
        if (request.getMuscleMass() != null) {
            healthData.setMuscleMass(request.getMuscleMass());
        }
        
        // 활동 관련 (null이 아닌 값만 업데이트)
        if (request.getSteps() != null) {
            healthData.setSteps(request.getSteps());
        }
        if (request.getCaloriesBurned() != null) {
            healthData.setCaloriesBurned(request.getCaloriesBurned());
        }
        if (request.getSleepHours() != null) {
            healthData.setSleepHours(request.getSleepHours());
        }
        if (request.getWaterIntake() != null) {
            healthData.setWaterIntake(request.getWaterIntake());
        }
        
        // 기분 및 상태
        if (request.getMood() != null) {
            try {
                healthData.setMood(HealthData.Mood.valueOf(request.getMood().toUpperCase()));
            } catch (IllegalArgumentException e) {
                // 기본값 설정
                healthData.setMood(HealthData.Mood.NEUTRAL);
            }
        }
        if (request.getEnergy() != null) {
            try {
                String energyStr = request.getEnergy().toString();
                // EnergyLevel을 Integer로 변환 (1-5)
                int energyValue = Integer.parseInt(energyStr);
                healthData.setEnergyLevel(energyValue);
            } catch (Exception e) {
                healthData.setEnergyLevel(3); // MODERATE = 3
            }
        }
        if (request.getStress() != null) {
            try {
                String stressStr = request.getStress().toString();
                // StressLevel을 Integer로 변환 (1-5)
                int stressValue = Integer.parseInt(stressStr);
                healthData.setStressLevel(stressValue);
            } catch (Exception e) {
                healthData.setStressLevel(3); // MODERATE = 3
            }
        }
        if (request.getSleepQuality() != null) {
            healthData.setSleepQuality(request.getSleepQuality());
        }
        if (request.getExerciseSatisfaction() != null) {
            healthData.setExerciseSatisfaction(request.getExerciseSatisfaction());
        }
        if (request.getSocialSatisfaction() != null) {
            healthData.setSocialSatisfaction(request.getSocialSatisfaction());
        }
        
        // 운동 관련 (null이 아닌 값만 업데이트)
        if (request.getExerciseType() != null) {
            healthData.setExerciseType(request.getExerciseType());
        }
        if (request.getExerciseDuration() != null) {
            healthData.setExerciseDuration(request.getExerciseDuration());
        }
        if (request.getExerciseIntensity() != null) {
            healthData.setExerciseIntensity(request.getExerciseIntensity());
        }
        if (request.getExerciseDistance() != null) {
            healthData.setExerciseDistance(request.getExerciseDistance());
        }
        
        // 식단 관련 (null이 아닌 값만 업데이트)
        if (request.getMealType() != null) {
            healthData.setMealType(request.getMealType());
        }
        if (request.getFoodItems() != null) {
            healthData.setFoodItems(request.getFoodItems());
        }
        if (request.getTotalCalories() != null) {
            healthData.setTotalCalories(request.getTotalCalories());
        }
        if (request.getTotalProtein() != null) {
            healthData.setTotalProtein(request.getTotalProtein());
        }
        if (request.getTotalCarbs() != null) {
            healthData.setTotalCarbs(request.getTotalCarbs());
        }
        if (request.getTotalFat() != null) {
            healthData.setTotalFat(request.getTotalFat());
        }
        
        // 메모 (null이 아닌 값만 업데이트)
        if (request.getNotes() != null && !request.getNotes().trim().isEmpty()) {
            healthData.setNotes(request.getNotes());
        }

        System.out.println("저장할 건강 데이터:");
        System.out.println("  - 사용자: " + currentUser.getId());
        System.out.println("  - 기록 날짜: " + healthData.getRecordDate());
        System.out.println("  - 체중: " + healthData.getWeight());
        System.out.println("  - 걸음수: " + healthData.getSteps());
        System.out.println("  - 수면 시간: " + healthData.getSleepHours());
        System.out.println("  - 물 섭취량: " + healthData.getWaterIntake());
        System.out.println("  - 기분: " + healthData.getMood());
        System.out.println("  - 에너지 수준: " + healthData.getEnergyLevel());
        System.out.println("  - 스트레스 수준: " + healthData.getStressLevel());
        System.out.println("  - 수면 품질: " + healthData.getSleepQuality());
        System.out.println("  - 운동 종류: " + healthData.getExerciseType());
        System.out.println("  - 운동 시간: " + healthData.getExerciseDuration());
        System.out.println("  - 소모 칼로리: " + healthData.getCaloriesBurned());
        
        HealthData savedHealthData = healthDataRepository.save(healthData);
        System.out.println("건강 데이터 저장 완료 - ID: " + savedHealthData.getId());
        return convertToResponse(savedHealthData);
    }

    @Transactional(readOnly = true)
    public List<HealthDataResponse> getHealthDataByUser() {
        User currentUser = getCurrentAuthenticatedUser();
        List<HealthData> healthDataList = healthDataRepository.findByUserOrderByRecordDateDesc(currentUser);
        return healthDataList.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<HealthDataResponse> getHealthDataByUser(Pageable pageable) {
        try {
            System.out.println("getHealthDataByUser 시작");
            User currentUser = getCurrentAuthenticatedUser();
            System.out.println("현재 사용자: " + currentUser.getEmail());
            
            // 원시 데이터 조회로 enum 변환 문제 우회
            List<Map<String, Object>> rawData = getRawHealthDataForUser();
            System.out.println("원시 데이터 조회 완료: " + rawData.size() + "개");
            
            // 원시 데이터를 HealthDataResponse로 변환
            List<HealthDataResponse> responses = rawData.stream()
                    .map(this::convertRawDataToResponse)
                    .collect(Collectors.toList());
            
            System.out.println("HealthDataResponse 변환 완료: " + responses.size() + "개");
            
            // Page 객체 생성 (간단한 구현)
            return new org.springframework.data.domain.PageImpl<>(responses, pageable, responses.size());
        } catch (Exception e) {
            System.err.println("getHealthDataByUser 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("건강 데이터 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public HealthDataResponse getHealthDataById(Long id) {
        User currentUser = getCurrentAuthenticatedUser();
        HealthData healthData = healthDataRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("건강 데이터를 찾을 수 없습니다: " + id));
        return convertToResponse(healthData);
    }

    @Transactional
    public HealthDataResponse updateHealthData(Long id, HealthDataRequest request) {
        User currentUser = getCurrentAuthenticatedUser();
        HealthData healthData = healthDataRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("건강 데이터를 찾을 수 없습니다: " + id));

        // 데이터 업데이트
        healthData.setRecordDate(request.getRecordDate());
        healthData.setWeight(request.getWeight());
        healthData.setBodyFatPercentage(request.getBodyFatPercentage());
        healthData.setMuscleMass(request.getMuscleMass());
        healthData.setSteps(request.getSteps());
        healthData.setCaloriesBurned(request.getCaloriesBurned());
        healthData.setSleepHours(request.getSleepHours());
        healthData.setWaterIntake(request.getWaterIntake());
        
        if (request.getMood() != null) {
            try {
                healthData.setMood(HealthData.Mood.valueOf(request.getMood().toUpperCase()));
            } catch (IllegalArgumentException e) {
                healthData.setMood(HealthData.Mood.NEUTRAL);
            }
        }
        if (request.getEnergy() != null) {
            try {
                String energyStr = request.getEnergy().toString();
                // EnergyLevel을 Integer로 변환 (1-5)
                int energyValue = Integer.parseInt(energyStr);
                healthData.setEnergyLevel(energyValue);
            } catch (Exception e) {
                healthData.setEnergyLevel(3); // MODERATE = 3
            }
        }
        if (request.getStress() != null) {
            try {
                String stressStr = request.getStress().toString();
                // StressLevel을 Integer로 변환 (1-5)
                int stressValue = Integer.parseInt(stressStr);
                healthData.setStressLevel(stressValue);
            } catch (Exception e) {
                healthData.setStressLevel(3); // MODERATE = 3
            }
        }
        healthData.setSleepQuality(request.getSleepQuality());
        healthData.setExerciseSatisfaction(request.getExerciseSatisfaction());
        healthData.setSocialSatisfaction(request.getSocialSatisfaction());
        healthData.setExerciseType(request.getExerciseType());
        healthData.setExerciseDuration(request.getExerciseDuration());
        healthData.setExerciseIntensity(request.getExerciseIntensity());
        healthData.setExerciseDistance(request.getExerciseDistance());
        healthData.setMealType(request.getMealType());
        healthData.setFoodItems(request.getFoodItems());
        healthData.setTotalCalories(request.getTotalCalories());
        healthData.setTotalProtein(request.getTotalProtein());
        healthData.setTotalCarbs(request.getTotalCarbs());
        healthData.setTotalFat(request.getTotalFat());
        healthData.setNotes(request.getNotes());

        HealthData updatedHealthData = healthDataRepository.save(healthData);
        return convertToResponse(updatedHealthData);
    }

    @Transactional
    public void deleteHealthData(Long id) {
        User currentUser = getCurrentAuthenticatedUser();
        HealthData healthData = healthDataRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("건강 데이터를 찾을 수 없습니다: " + id));
        healthDataRepository.delete(healthData);
    }

    @Transactional(readOnly = true)
    public List<HealthDataResponse> getHealthDataByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        User currentUser = getCurrentAuthenticatedUser();
        List<HealthData> healthDataList = healthDataRepository.findByUserAndRecordDateBetween(currentUser, startDate, endDate);
        return healthDataList.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<HealthDataResponse> getHealthDataByDateRange(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable) {
        try {
            System.out.println("getHealthDataByDateRange 시작");
            User currentUser = getCurrentAuthenticatedUser();
            System.out.println("현재 사용자: " + currentUser.getEmail());
            
            // 원시 데이터 조회로 enum 변환 문제 우회
            List<Map<String, Object>> rawData = getRawHealthDataForUser();
            System.out.println("원시 데이터 조회 완료: " + rawData.size() + "개");
            
            // 원시 데이터를 HealthDataResponse로 변환
            List<HealthDataResponse> responses = rawData.stream()
                    .map(this::convertRawDataToResponse)
                    .collect(Collectors.toList());
            
            System.out.println("HealthDataResponse 변환 완료: " + responses.size() + "개");
            
            // Page 객체 생성 (간단한 구현)
            return new PageImpl<>(responses, pageable, responses.size());
        } catch (Exception e) {
            System.err.println("getHealthDataByDateRange 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("건강 데이터 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public Optional<HealthDataResponse> getHealthDataByDate(LocalDateTime recordDate) {
        User currentUser = getCurrentAuthenticatedUser();
        List<HealthData> healthDataList = healthDataRepository.findByUserAndRecordDate(currentUser, recordDate);
        if (healthDataList.isEmpty()) {
            return Optional.empty();
        } else {
            HealthData healthData = healthDataList.get(0);
            return Optional.of(convertToResponse(healthData));
        }
    }

    @Transactional(readOnly = true)
    public Object getHealthStats(LocalDateTime startDate, LocalDateTime endDate) {
        User currentUser = getCurrentAuthenticatedUser();
        
        // 기본 통계 정보 반환 (실제 구현은 추후 추가)
        return new Object() {
            public String message = "건강 통계 기능은 추후 구현 예정입니다.";
            public Long userId = currentUser.getId();
            public LocalDateTime from = startDate;
            public LocalDateTime to = endDate;
        };
    }

    @Transactional(readOnly = true)
    public Object getTodayHealthData(String date) {
        User currentUser = getCurrentAuthenticatedUser();
        
        // 오늘의 건강 데이터 반환 (실제 구현은 추후 추가)
        return new Object() {
            public String message = "오늘의 건강 데이터 기능은 추후 구현 예정입니다.";
            public Long userId = currentUser.getId();
            public String requestedDate = date;
        };
    }

    @Transactional(readOnly = true)
    public Page<HealthDataResponse> getHealthDataForUser(LocalDateTime startDate, LocalDateTime endDate, String type, Pageable pageable) {
        try {
            System.out.println("=== getHealthDataForUser 시작 ===");
            System.out.println("startDate: " + startDate);
            System.out.println("endDate: " + endDate);
            System.out.println("type: " + type);
            System.out.println("pageable: " + pageable);
            
            User currentUser = getCurrentAuthenticatedUser();
            System.out.println("현재 사용자: " + currentUser.getEmail() + " (ID: " + currentUser.getId() + ")");
            
            Page<HealthDataResponse> result;
            if (startDate != null && endDate != null) {
                System.out.println("날짜 범위로 조회: " + startDate + " ~ " + endDate);
                result = getHealthDataByDateRange(startDate, endDate, pageable);
            } else {
                System.out.println("전체 데이터 조회");
                result = getHealthDataByUser(pageable);
            }
            
            System.out.println("조회된 데이터 개수: " + result.getContent().size());
            System.out.println("=== getHealthDataForUser 완료 ===");
            return result;
        } catch (Exception e) {
            System.err.println("=== getHealthDataForUser 오류 ===");
            System.err.println("오류 메시지: " + e.getMessage());
            System.err.println("오류 타입: " + e.getClass().getSimpleName());
            e.printStackTrace();
            throw new RuntimeException("건강 데이터 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<HealthDataResponse> getRecentHealthData(int days) {
        User currentUser = getCurrentAuthenticatedUser();
        LocalDateTime startDate = LocalDateTime.now().minusDays(days);
        List<HealthData> healthDataList = healthDataRepository.findByUserAndRecordDateAfterOrderByRecordDateDesc(currentUser, startDate);
        return healthDataList.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private HealthDataResponse convertRawDataToResponse(Map<String, Object> rawData) {
        try {
            System.out.println("=== convertRawDataToResponse 시작 ===");
            System.out.println("원시 데이터: " + rawData);
            
            HealthDataResponse response = new HealthDataResponse();
            
            // 기본 정보
            response.setId((Long) rawData.get("id"));
            
            // record_date를 LocalDateTime으로 안전하게 변환
            Object recordDateObj = rawData.get("record_date");
            if (recordDateObj instanceof java.sql.Timestamp) {
                response.setRecordDate(((java.sql.Timestamp) recordDateObj).toLocalDateTime());
            } else if (recordDateObj instanceof LocalDateTime) {
                response.setRecordDate((LocalDateTime) recordDateObj);
            } else {
                response.setRecordDate(null);
                System.err.println("record_date 타입 변환 실패: " + (recordDateObj != null ? recordDateObj.getClass() : "null"));
            }
            System.out.println("기본 정보 설정 완료 - ID: " + response.getId() + ", Date: " + response.getRecordDate());
            
            // user_id 추가 (Repository 쿼리에서 user_id를 조회하지 않으므로, 필요하다면 HealthData Entity에서 User 객체를 통해 가져와야 합니다.)
            // 현재 rawData에는 user_id가 없으므로, HealthDataResponse에 user_id를 설정하려면 별도의 로직이 필요합니다.
            // 여기서는 일단 rawData에 user_id가 없다고 가정하고 넘어갑니다.
            // response.setUserId((Long) rawData.get("user_id")); 

            // 체중 관련
            response.setWeight((Double) rawData.get("weight"));
            response.setBodyFatPercentage((Double) rawData.get("body_fat_percentage"));
            response.setMuscleMass((Double) rawData.get("muscle_mass"));
            System.out.println("체중 정보 설정 완료 - Weight: " + response.getWeight() + ", BodyFat: " + response.getBodyFatPercentage() + ", MuscleMass: " + response.getMuscleMass());

            // 활동 관련
            response.setSteps((Integer) rawData.get("steps"));
            response.setCaloriesBurned((Integer) rawData.get("calories_burned"));
            response.setSleepHours((Double) rawData.get("sleep_hours"));
            response.setWaterIntake((Double) rawData.get("water_intake"));
            System.out.println("활동 정보 설정 완료 - Steps: " + response.getSteps() + ", Calories: " + response.getCaloriesBurned() + ", Sleep: " + response.getSleepHours() + ", Water: " + response.getWaterIntake());

            // 기분 및 상태
            response.setMood((String) rawData.get("mood"));
            System.out.println("mood 원시 값: " + rawData.get("mood") + " (타입: " + (rawData.get("mood") != null ? rawData.get("mood").getClass().getSimpleName() : "null") + ")");

            // energy_level과 stress_level은 이제 Integer로 직접 변환
            Object energyLevelObj = rawData.get("energy_level"); // snake_case로 변경
            System.out.println("energy_level 원시 값: " + energyLevelObj + " (타입: " + (energyLevelObj != null ? energyLevelObj.getClass().getSimpleName() : "null") + ")");
            if (energyLevelObj instanceof Integer) {
                response.setEnergy((Integer) energyLevelObj);
                System.out.println("energy_level Integer로 설정: " + response.getEnergy());
            } else if (energyLevelObj instanceof String) {
                try {
                    response.setEnergy(Integer.parseInt((String) energyLevelObj));
                    System.out.println("energy_level String에서 int로 변환: " + response.getEnergy());
                } catch (NumberFormatException e) {
                    System.err.println("energy_level String to int 변환 실패: " + energyLevelObj + ", 오류: " + e.getMessage());
                    response.setEnergy(null); // 변환 실패 시 null
                }
            } else if (energyLevelObj instanceof Number) {
                response.setEnergy(((Number) energyLevelObj).intValue());
                System.out.println("energy_level Number에서 int로 변환: " + response.getEnergy());
            } else {
                response.setEnergy(null);
                System.out.println("energy_level null로 설정");
            }
            
            Object stressLevelObj = rawData.get("stress_level"); // snake_case로 변경
            System.out.println("stress_level 원시 값: " + stressLevelObj + " (타입: " + (stressLevelObj != null ? stressLevelObj.getClass().getSimpleName() : "null") + ")");
            if (stressLevelObj instanceof Integer) {
                response.setStress((Integer) stressLevelObj);
                System.out.println("stress_level Integer로 설정: " + response.getStress());
            } else if (stressLevelObj instanceof String) {
                try {
                    response.setStress(Integer.parseInt((String) stressLevelObj));
                    System.out.println("stress_level String에서 int로 변환: " + response.getStress());
                } catch (NumberFormatException e) {
                    System.err.println("stress_level String to int 변환 실패: " + stressLevelObj + ", 오류: " + e.getMessage());
                    response.setStress(null); // 변환 실패 시 null
                }
            } else if (stressLevelObj instanceof Number) {
                response.setStress(((Number) stressLevelObj).intValue());
                System.out.println("stress_level Number에서 int로 변환: " + response.getStress());
            } else {
                response.setStress(null);
                System.out.println("stress_level null로 설정");
            }

            // 기타 필드 (생체신호 제외)
            response.setNotes((String) rawData.get("notes"));
            
            // created_at를 LocalDateTime으로 안전하게 변환
            Object createdAtObj = rawData.get("created_at");
            if (createdAtObj instanceof java.sql.Timestamp) {
                response.setCreatedAt(((java.sql.Timestamp) createdAtObj).toLocalDateTime());
            } else if (createdAtObj instanceof LocalDateTime) {
                response.setCreatedAt((LocalDateTime) createdAtObj);
            } else {
                response.setCreatedAt(null);
            }
            
            // updated_at를 LocalDateTime으로 안전하게 변환
            Object updatedAtObj = rawData.get("updated_at");
            if (updatedAtObj instanceof java.sql.Timestamp) {
                response.setUpdatedAt(((java.sql.Timestamp) updatedAtObj).toLocalDateTime());
            } else if (updatedAtObj instanceof LocalDateTime) {
                response.setUpdatedAt((LocalDateTime) updatedAtObj);
            } else {
                response.setUpdatedAt(null);
            }
            response.setExerciseDistance((Double) rawData.get("exercise_distance"));
            response.setExerciseDuration((Integer) rawData.get("exercise_duration"));
            response.setExerciseIntensity((Integer) rawData.get("exercise_intensity"));
            response.setExerciseSatisfaction((Integer) rawData.get("exercise_satisfaction"));
            response.setExerciseType((String) rawData.get("exercise_type"));
            response.setFoodItems((String) rawData.get("food_items"));
            response.setMealType((String) rawData.get("meal_type"));
            response.setSleepQuality((Integer) rawData.get("sleep_quality"));
            response.setSocialSatisfaction((Integer) rawData.get("social_satisfaction"));
            response.setTotalCalories((Double) rawData.get("total_calories"));
            response.setTotalCarbs((Double) rawData.get("total_carbs"));
            response.setTotalFat((Double) rawData.get("total_fat"));
            response.setTotalProtein((Double) rawData.get("total_protein"));
            System.out.println("모든 필드 설정 완료 (생체신호 제외)");
            
            System.out.println("=== convertRawDataToResponse 완료 ===");
            return response;
        } catch (Exception e) {
            System.err.println("=== convertRawDataToResponse 오류 ===");
            System.err.println("오류 메시지: " + e.getMessage());
            System.err.println("오류 타입: " + e.getClass().getSimpleName());
            System.err.println("원시 데이터: " + rawData);
            e.printStackTrace();
            throw new RuntimeException("원시 데이터 변환 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    private HealthDataResponse convertToResponse(HealthData healthData) {
        try {
            HealthDataResponse response = new HealthDataResponse();
            
            // 기본 정보
            response.setId(healthData.getId());
            response.setUserId(healthData.getUser() != null ? healthData.getUser().getId() : null);
            response.setRecordDate(healthData.getRecordDate());
            
            // 체중 관련
            response.setWeight(healthData.getWeight());
            response.setBodyFatPercentage(healthData.getBodyFatPercentage());
            response.setMuscleMass(healthData.getMuscleMass());
            
            // 활동 관련
            response.setSteps(healthData.getSteps());
            response.setCaloriesBurned(healthData.getCaloriesBurned());
            response.setSleepHours(healthData.getSleepHours());
            response.setWaterIntake(healthData.getWaterIntake());
            
            // 기분 및 상태 - 매우 안전한 변환
            try {
                response.setMood(healthData.getMood() != null ? healthData.getMood().name() : null);
            } catch (Exception e) {
                System.err.println("Mood enum 변환 오류 (ID: " + healthData.getId() + "): " + e.getMessage());
                response.setMood(null); // 안전한 기본값
            }
            
            try {
                response.setEnergy(healthData.getEnergyLevel());
            } catch (Exception e) {
                System.err.println("EnergyLevel 변환 오류 (ID: " + healthData.getId() + "): " + e.getMessage());
                response.setEnergy(null);
            }
            
            try {
                response.setStress(healthData.getStressLevel());
            } catch (Exception e) {
                System.err.println("StressLevel 변환 오류 (ID: " + healthData.getId() + "): " + e.getMessage());
                response.setStress(null);
            }
            response.setSleepQuality(healthData.getSleepQuality());
            response.setExerciseSatisfaction(healthData.getExerciseSatisfaction());
            response.setSocialSatisfaction(healthData.getSocialSatisfaction());
            
            // 운동 관련
            response.setExerciseType(healthData.getExerciseType());
            response.setExerciseDuration(healthData.getExerciseDuration());
            response.setExerciseIntensity(healthData.getExerciseIntensity());
            response.setExerciseDistance(healthData.getExerciseDistance());
            
            // 식단 관련
            response.setMealType(healthData.getMealType());
            response.setFoodItems(healthData.getFoodItems());
            response.setTotalCalories(healthData.getTotalCalories());
            response.setTotalProtein(healthData.getTotalProtein());
            response.setTotalCarbs(healthData.getTotalCarbs());
            response.setTotalFat(healthData.getTotalFat());
            
            // 메모
            response.setNotes(healthData.getNotes());
            
            // 생성/수정 시간
            response.setCreatedAt(healthData.getCreatedAt());
            response.setUpdatedAt(healthData.getUpdatedAt());
            
            return response;
        } catch (Exception e) {
            System.err.println("convertToResponse 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("건강 데이터 변환 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 목표 설정을 위한 현재 건강 데이터 조회
     */
    public Map<String, Object> getCurrentHealthDataForGoalSetting(Long userId) {
        try {
            System.out.println("=== getCurrentHealthDataForGoalSetting 시작 ===");
            System.out.println("전달받은 userId: " + userId);
            System.out.println("userId가 null인가?: " + (userId == null));

            if (userId == null) {
                System.err.println("사용자 ID가 null입니다!");
                Map<String, Object> errorData = new HashMap<>();
                errorData.put("hasData", false);
                errorData.put("message", "사용자 ID가 null입니다.");
                return errorData;
            }

            User user;
            try {
                user = userRepository.findById(userId)
                        .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다: " + userId));
                System.out.println("사용자 찾음: " + user.getEmail());
            } catch (Exception userError) {
                System.err.println("사용자 조회 실패: " + userError.getMessage());
                Map<String, Object> errorData = new HashMap<>();
                errorData.put("hasData", false);
                errorData.put("message", "사용자를 찾을 수 없습니다.");
                return errorData;
            }

            // 최근 30일간의 건강 데이터 조회 (원시 데이터로 안전하게)
            List<Map<String, Object>> recentRawData;
            try {
                List<Object[]> rawDataArray = healthDataRepository.findRawHealthDataByUser(userId);
                System.out.println("최근 원시 건강 데이터 개수: " + rawDataArray.size());
                
                // Object[]를 Map<String, Object>로 변환 (Repository 쿼리 순서와 일치)
                recentRawData = new ArrayList<>();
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
                    System.err.println("record_date 타입 변환 실패: " + recordDateObj.getClass());
                }
                    data.put("weight", row[2]);
                    data.put("body_fat_percentage", row[3]);
                    data.put("muscle_mass", row[4]);
                    data.put("steps", row[5]);
                    data.put("calories_burned", row[6]);
                    data.put("sleep_hours", row[7]);
                    data.put("water_intake", row[8]);
                    data.put("mood", row[9]);
                    data.put("energy_level", row[10]);
                    data.put("stress_level", row[11]);
                    data.put("notes", row[12]);

                    // created_at를 LocalDateTime으로 안전하게 변환
                    Object createdAtObj = row[13];
                    if (createdAtObj instanceof java.sql.Timestamp) {
                        data.put("created_at", ((java.sql.Timestamp) createdAtObj).toLocalDateTime());
                    } else if (createdAtObj instanceof LocalDateTime) {
                        data.put("created_at", createdAtObj);
                    } else {
                        data.put("created_at", null);
                    }

                    // updated_at를 LocalDateTime으로 안전하게 변환
                    Object updatedAtObj = row[14];
                    if (updatedAtObj instanceof java.sql.Timestamp) {
                        data.put("updated_at", ((java.sql.Timestamp) updatedAtObj).toLocalDateTime());
                    } else if (updatedAtObj instanceof LocalDateTime) {
                        data.put("updated_at", updatedAtObj);
                    } else {
                        data.put("updated_at", null);
                    }
                    data.put("exercise_distance", row[15]);
                    data.put("exercise_duration", row[16]);
                    data.put("exercise_intensity", row[17]);
                    data.put("exercise_satisfaction", row[18]);
                    data.put("exercise_type", row[19]);
                    data.put("food_items", row[20]);
                    data.put("meal_type", row[21]);
                    data.put("sleep_quality", row[22]);
                    data.put("social_satisfaction", row[23]);
                    data.put("total_calories", row[24]);
                    data.put("total_carbs", row[25]);
                    data.put("total_fat", row[26]);
                    data.put("total_protein", row[27]);
                    recentRawData.add(data);
                }
            } catch (Exception e) {
                System.err.println("원시 건강 데이터 조회 중 오류: " + e.getMessage());
                recentRawData = new ArrayList<>();
            }

            Map<String, Object> currentData = new HashMap<>();
            
            if (recentRawData.isEmpty()) {
                // 건강 데이터가 없는 경우 기본값 설정
                System.out.println("건강 데이터가 없음 - 기본값 반환");
                currentData.put("hasData", false);
                currentData.put("message", "건강 데이터가 없습니다. 먼저 건강 데이터를 입력해주세요.");
                return currentData;
            }

            // 최신 데이터 (가장 최근 기록) - 안전한 접근
            Map<String, Object> latestData;
            if (recentRawData.isEmpty()) {
                latestData = new HashMap<>();
            } else {
                latestData = recentRawData.get(0);
            }
            
            // 평균값 계산 (최근 7일간)
            List<Map<String, Object>> lastWeekData = recentRawData.stream()
                    .filter(data -> {
                        LocalDateTime recordDate = (LocalDateTime) data.get("record_date");
                        return recordDate != null && recordDate.isAfter(LocalDateTime.now().minusDays(7));
                    })
                    .collect(Collectors.toList());

            currentData.put("hasData", true);
            currentData.put("latestRecordDate", latestData.get("record_date") != null ? latestData.get("record_date") : LocalDateTime.now());
            
            // 최신 데이터
            Map<String, Object> latest = new HashMap<>();
            latest.put("weight", latestData.get("weight") != null ? latestData.get("weight") : 0.0);
            latest.put("bodyFatPercentage", latestData.get("body_fat_percentage") != null ? latestData.get("body_fat_percentage") : 0.0);
            latest.put("muscleMass", latestData.get("muscle_mass") != null ? latestData.get("muscle_mass") : 0.0);
            latest.put("steps", latestData.get("steps") != null ? latestData.get("steps") : 0);
            latest.put("sleepHours", latestData.get("sleep_hours") != null ? latestData.get("sleep_hours") : 0.0);
            latest.put("waterIntake", latestData.get("water_intake") != null ? latestData.get("water_intake") : 0.0);
            latest.put("caloriesBurned", latestData.get("calories_burned") != null ? latestData.get("calories_burned") : 0);
            latest.put("exerciseDuration", latestData.get("exercise_duration") != null ? latestData.get("exercise_duration") : 0);
            latest.put("mood", latestData.get("mood"));
            latest.put("stressLevel", latestData.get("stress_level"));
            latest.put("energyLevel", latestData.get("energy_level"));
            currentData.put("latest", latest);
            
            System.out.println("반환할 최신 데이터:");
            System.out.println("  - 체중: " + latest.get("weight"));
            System.out.println("  - 걸음수: " + latest.get("steps"));
            System.out.println("  - 수면 시간: " + latest.get("sleepHours"));
            System.out.println("  - 물 섭취량: " + latest.get("waterIntake"));
            System.out.println("  - 기분: " + latest.get("mood"));
            System.out.println("  - 에너지 수준: " + latest.get("energyLevel"));
            System.out.println("  - 스트레스 수준: " + latest.get("stressLevel"));
            System.out.println("  - 운동 시간: " + latest.get("exerciseDuration"));
            System.out.println("  - 소모 칼로리: " + latest.get("caloriesBurned"));

            // 최근 7일 평균 데이터
            if (!lastWeekData.isEmpty()) {
                Map<String, Object> weeklyAverage = new HashMap<>();
                
                double avgWeight = lastWeekData.stream()
                        .filter(data -> data.get("weight") != null)
                        .mapToDouble(data -> ((Number) data.get("weight")).doubleValue())
                        .average().orElse(0.0);
                weeklyAverage.put("weight", avgWeight);

                double avgSteps = lastWeekData.stream()
                        .filter(data -> data.get("steps") != null)
                        .mapToDouble(data -> ((Number) data.get("steps")).doubleValue())
                        .average().orElse(0.0);
                weeklyAverage.put("steps", avgSteps);

                double avgSleepHours = lastWeekData.stream()
                        .filter(data -> data.get("sleep_hours") != null)
                        .mapToDouble(data -> ((Number) data.get("sleep_hours")).doubleValue())
                        .average().orElse(0.0);
                weeklyAverage.put("sleepHours", avgSleepHours);

                double avgWaterIntake = lastWeekData.stream()
                        .filter(data -> data.get("water_intake") != null)
                        .mapToDouble(data -> ((Number) data.get("water_intake")).doubleValue())
                        .average().orElse(0.0);
                weeklyAverage.put("waterIntake", avgWaterIntake);

                double avgExerciseDuration = lastWeekData.stream()
                        .filter(data -> data.get("exercise_duration") != null)
                        .mapToDouble(data -> ((Number) data.get("exercise_duration")).doubleValue())
                        .average().orElse(0.0);
                weeklyAverage.put("exerciseDuration", avgExerciseDuration);

                currentData.put("weeklyAverage", weeklyAverage);
            }

            // 사용자 기본 정보
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("height", user.getHeight());
            userInfo.put("weight", user.getWeight());
            userInfo.put("activityLevel", user.getActivityLevel());
            currentData.put("userInfo", userInfo);

            System.out.println("getCurrentHealthDataForGoalSetting 완료");
            return currentData;
        } catch (Exception e) {
            System.err.println("getCurrentHealthDataForGoalSetting 오류: " + e.getMessage());
            e.printStackTrace();
            
            // 오류 발생 시에도 기본 응답 반환 (예외를 던지지 않음)
            Map<String, Object> errorData = new HashMap<>();
            errorData.put("hasData", false);
            errorData.put("message", "건강 데이터 조회 중 오류가 발생했습니다.");
            return errorData;
        }
    }

    // === AI 분석 메서드들 ===

    /**
     * 체중 입력 시 AI 분석
     */
    public String analyzeWeightInput(Double weight, Long userId) {
        try {
            System.out.println("=== 체중 AI 분석 시작 ===");
            System.out.println("사용자 ID: " + userId + ", 체중: " + weight);

            // 최근 7일간의 체중 데이터 조회
            List<Map<String, Object>> recentData = getRecentHealthDataForAnalysis(userId, 7);
            System.out.println("최근 데이터 개수: " + recentData.size());

            // AI 분석 호출
            System.out.println("GeminiService.analyzeWeightChange 호출 시작...");
            String analysis = geminiService.analyzeWeightChange(weight, recentData);
            System.out.println("GeminiService.analyzeWeightChange 호출 완료");

            System.out.println("체중 AI 분석 완료: " + analysis);
            return analysis;
        } catch (Exception e) {
            System.err.println("체중 AI 분석 실패: " + e.getMessage());
            e.printStackTrace();
            return "체중 데이터를 분석하고 있습니다. 꾸준한 기록으로 건강한 변화를 만들어보세요! 💪";
        }
    }

    /**
     * 수면 패턴 AI 분석
     */
    public String analyzeSleepInput(Double sleepHours, Long userId) {
        try {
            System.out.println("=== 수면 AI 분석 시작 ===");
            System.out.println("사용자 ID: " + userId + ", 수면시간: " + sleepHours);

            // 최근 7일간의 수면 데이터 조회
            List<Map<String, Object>> recentData = getRecentHealthDataForAnalysis(userId, 7);
            
            // AI 분석 호출
            String analysis = geminiService.analyzeSleepPattern(sleepHours, recentData);
            
            System.out.println("수면 AI 분석 완료: " + analysis);
            return analysis;
        } catch (Exception e) {
            System.err.println("수면 AI 분석 실패: " + e.getMessage());
            return "수면 데이터를 분석하고 있습니다. 7-8시간의 충분한 수면을 목표로 해보세요! 😴";
        }
    }

    /**
     * 걸음수 AI 분석
     */
    public String analyzeStepsInput(Integer steps, Long userId) {
        try {
            System.out.println("=== 걸음수 AI 분석 시작 ===");
            System.out.println("사용자 ID: " + userId + ", 걸음수: " + steps);

            // 최근 7일간의 걸음수 데이터 조회
            List<Map<String, Object>> recentData = getRecentHealthDataForAnalysis(userId, 7);
            
            // AI 분석 호출
            String analysis = geminiService.analyzeSteps(steps, recentData);
            
            System.out.println("걸음수 AI 분석 완료: " + analysis);
            return analysis;
        } catch (Exception e) {
            System.err.println("걸음수 AI 분석 실패: " + e.getMessage());
            return "걸음수 데이터를 분석하고 있습니다. 하루 8,000보를 목표로 해보세요! 🚶‍♂️";
        }
    }

    /**
     * 물 섭취량 AI 분석
     */
    public String analyzeWaterInput(Double waterIntake, Long userId) {
        try {
            System.out.println("=== 물 섭취 AI 분석 시작 ===");
            System.out.println("사용자 ID: " + userId + ", 물 섭취량: " + waterIntake);

            // 최근 7일간의 물 섭취 데이터 조회
            List<Map<String, Object>> recentData = getRecentHealthDataForAnalysis(userId, 7);
            
            // AI 분석 호출
            String analysis = geminiService.analyzeWaterIntake(waterIntake, recentData);
            
            System.out.println("물 섭취 AI 분석 완료: " + analysis);
            return analysis;
        } catch (Exception e) {
            System.err.println("물 섭취 AI 분석 실패: " + e.getMessage());
            return "물 섭취 데이터를 분석하고 있습니다. 하루 2L 이상의 물을 마시는 것을 목표로 해보세요! 💧";
        }
    }

    /**
     * 목표 유형 선택 시 AI 가이드
     */
    public String guideGoalTypeSelection(Long userId) {
        try {
            System.out.println("=== 목표 유형 선택 AI 가이드 시작 ===");
            System.out.println("사용자 ID: " + userId);

            String guide = geminiService.guideGoalTypeSelection(userId);
            
            System.out.println("목표 유형 선택 AI 가이드 완료");
            return guide;
        } catch (Exception e) {
            System.err.println("목표 유형 선택 AI 가이드 실패: " + e.getMessage());
            e.printStackTrace();
            return "목표 유형을 선택하는 과정에서 도움을 드리고 있습니다. 각 목표 유형의 특징을 살펴보고 본인에게 적합한 것을 선택해보세요! 🎯";
        }
    }

    /**
     * 목표값 입력 시 AI 가이드
     */
    public String guideGoalValueInput(String goalType, Double currentValue, Long userId) {
        try {
            System.out.println("=== 목표값 입력 AI 가이드 시작 ===");
            System.out.println("목표 유형: " + goalType + ", 현재값: " + currentValue + ", 사용자 ID: " + userId);

            String guide = geminiService.guideGoalValueInput(goalType, currentValue, userId);
            
            System.out.println("목표값 입력 AI 가이드 완료");
            return guide;
        } catch (Exception e) {
            System.err.println("목표값 입력 AI 가이드 실패: " + e.getMessage());
            e.printStackTrace();
            return "목표값을 설정하는 과정에서 도움을 드리고 있습니다. 현재값을 기준으로 현실적인 목표를 설정해보세요! 📊";
        }
    }

    /**
     * 목표 기간 설정 시 AI 가이드
     */
    public String guideGoalTimeline(String goalType, Double targetValue, Double currentValue, Long userId) {
        try {
            System.out.println("=== 목표 기간 설정 AI 가이드 시작 ===");
            System.out.println("목표 유형: " + goalType + ", 목표값: " + targetValue + ", 현재값: " + currentValue + ", 사용자 ID: " + userId);

            String guide = geminiService.guideGoalTimeline(goalType, targetValue, currentValue, userId);
            
            System.out.println("목표 기간 설정 AI 가이드 완료");
            return guide;
        } catch (Exception e) {
            System.err.println("목표 기간 설정 AI 가이드 실패: " + e.getMessage());
            e.printStackTrace();
            return "목표 달성 기간을 설정하는 과정에서 도움을 드리고 있습니다. 현실적이고 달성 가능한 일정을 설정해보세요! ⏰";
        }
    }

    /**
     * 목표 설정 완료 후 최종 검토
     */
    public String reviewGoalSetting(String goalType, Double targetValue, Double currentValue, String targetDate, Long userId) {
        try {
            System.out.println("=== 목표 설정 최종 검토 시작 ===");
            System.out.println("목표 유형: " + goalType + ", 목표값: " + targetValue + ", 현재값: " + currentValue + ", 목표 날짜: " + targetDate + ", 사용자 ID: " + userId);

            String review = geminiService.reviewGoalSetting(goalType, targetValue, currentValue, targetDate, userId);
            
            System.out.println("목표 설정 최종 검토 완료");
            return review;
        } catch (Exception e) {
            System.err.println("목표 설정 최종 검토 실패: " + e.getMessage());
            e.printStackTrace();
            return "설정하신 목표를 검토하고 있습니다. 현실적이고 달성 가능한 목표로 설정하셨네요! 성공을 응원합니다! 🎉";
        }
    }

    /**
     * 목표 설정 AI 분석
     */
    public String analyzeGoalSetting(String goalType, Double targetValue, Double currentValue, String targetDate, Long userId) {
        try {
            System.out.println("=== 목표 설정 AI 분석 시작 ===");
            System.out.println("목표 유형: " + goalType + ", 목표값: " + targetValue + ", 현재값: " + currentValue + ", 목표 날짜: " + targetDate);

            // 최근 30일간의 건강 데이터 조회
            List<Map<String, Object>> recentData = getRecentHealthDataForAnalysis(userId, 30);

            // AI 분석 호출
            String analysis = geminiService.analyzeGoalSetting(goalType, targetValue, currentValue, targetDate, recentData);

            System.out.println("목표 설정 AI 분석 완료: " + analysis);
            return analysis;
        } catch (Exception e) {
            System.err.println("목표 설정 AI 분석 실패: " + e.getMessage());
            return generateGoalAnalysisFallback(goalType, targetValue, currentValue);
        }
    }

    /**
     * 목표 분석 폴백 메시지 생성
     */
    private String generateGoalAnalysisFallback(String goalType, Double targetValue, Double currentValue) {
        double difference = targetValue - currentValue;
        
        switch (goalType) {
            case "weight_loss":
                if (difference > 0) {
                    return "체중 감량 목표가 설정되었습니다. 주 0.5-1kg 감량이 건강한 속도입니다. 꾸준한 운동과 식단 관리로 목표를 달성해보세요! 💪";
                } else {
                    return "현재 체중보다 낮은 목표를 설정하셨네요. 건강한 감량을 위해 현실적인 목표를 추천드립니다.";
                }
            case "weight_gain":
                if (difference > 0) {
                    return "체중 증가 목표가 설정되었습니다. 주 0.3-0.5kg 증가가 건강한 속도입니다. 충분한 영양 섭취와 근력 운동을 추천드려요! 🏋️‍♂️";
                } else {
                    return "현재 체중보다 높은 목표를 설정하셨네요. 건강한 증량을 위해 현실적인 목표를 추천드립니다.";
                }
            case "steps":
                if (targetValue >= 8000) {
                    return "걸음수 목표가 설정되었습니다. 하루 " + targetValue + "보는 훌륭한 목표입니다! 꾸준한 활동으로 건강을 유지해보세요! 🚶‍♂️";
                } else {
                    return "걸음수 목표를 설정하셨네요. 점진적으로 목표를 늘려가며 활동량을 증진해보세요!";
                }
            case "sleep":
                if (targetValue >= 7 && targetValue <= 9) {
                    return "수면 목표가 설정되었습니다. " + targetValue + "시간은 건강한 수면 시간입니다! 규칙적인 수면 패턴을 유지해보세요! 😴";
                } else {
                    return "수면 목표를 설정하셨네요. 7-9시간의 충분한 수면이 건강에 도움이 됩니다.";
                }
            case "water_intake":
                if (targetValue >= 2.0) {
                    return "물 섭취 목표가 설정되었습니다. 하루 " + targetValue + "L는 충분한 수분 섭취 목표입니다! 규칙적으로 물을 마셔보세요! 💧";
                } else {
                    return "물 섭취 목표를 설정하셨네요. 하루 2L 이상의 수분 섭취를 권장드립니다.";
                }
            default:
                return "목표가 설정되었습니다. 꾸준한 노력으로 목표를 달성해보세요! 화이팅! 🌟";
        }
    }

    /**
     * AI 분석을 위한 최근 건강 데이터 조회
     */
    private List<Map<String, Object>> getRecentHealthDataForAnalysis(Long userId, int days) {
        try {
            System.out.println("=== 최근 건강 데이터 조회 시작 ===");
            System.out.println("사용자 ID: " + userId + ", 일수: " + days);

            // 최근 N일간의 건강 데이터 조회
            List<Object[]> rawDataArray = healthDataRepository.findRawHealthDataByUser(userId);
            System.out.println("조회된 원시 데이터 개수: " + rawDataArray.size());
            
            // Object[]를 Map<String, Object>로 변환
            List<Map<String, Object>> recentData = new ArrayList<>();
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
                data.put("body_fat_percentage", row[3]);
                data.put("muscle_mass", row[4]);
                data.put("steps", row[5]);
                data.put("calories_burned", row[6]);
                data.put("sleep_hours", row[7]);
                data.put("water_intake", row[8]);
                data.put("mood", row[9]);
                data.put("energy_level", row[10]);
                data.put("stress_level", row[11]);
                data.put("notes", row[12]);
                // created_at과 updated_at을 안전하게 변환
                Object createdAtObj = row[13];
                if (createdAtObj instanceof java.sql.Timestamp) {
                    data.put("created_at", ((java.sql.Timestamp) createdAtObj).toLocalDateTime());
                } else if (createdAtObj instanceof LocalDateTime) {
                    data.put("created_at", createdAtObj);
                } else {
                    data.put("created_at", null);
                }
                
                Object updatedAtObj = row[14];
                if (updatedAtObj instanceof java.sql.Timestamp) {
                    data.put("updated_at", ((java.sql.Timestamp) updatedAtObj).toLocalDateTime());
                } else if (updatedAtObj instanceof LocalDateTime) {
                    data.put("updated_at", updatedAtObj);
                } else {
                    data.put("updated_at", null);
                }
                data.put("exercise_distance", row[15]);
                data.put("exercise_duration", row[16]);
                data.put("exercise_intensity", row[17]);
                data.put("exercise_satisfaction", row[18]);
                data.put("exercise_type", row[19]);
                data.put("food_items", row[20]);
                data.put("meal_type", row[21]);
                data.put("sleep_quality", row[22]);
                data.put("social_satisfaction", row[23]);
                data.put("total_calories", row[24]);
                data.put("total_carbs", row[25]);
                data.put("total_fat", row[26]);
                data.put("total_protein", row[27]);
                
                recentData.add(data);
            }
            
            // 최근 N일간의 데이터만 필터링
            LocalDateTime cutoffDate = LocalDateTime.now().minusDays(days);
            List<Map<String, Object>> filteredData = recentData.stream()
                    .filter(data -> {
                        LocalDateTime recordDate = (LocalDateTime) data.get("record_date");
                        return recordDate != null && recordDate.isAfter(cutoffDate);
                    })
                    .collect(Collectors.toList());
            
            System.out.println("필터링된 최근 데이터 개수: " + filteredData.size());
            return filteredData;
        } catch (Exception e) {
            System.err.println("최근 건강 데이터 조회 실패: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    /**
     * 원시 데이터 조회 (enum 변환 없이)
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRawHealthDataForUser() {
        try {
            System.out.println("=== 원시 건강 데이터 조회 시작 ===");
            User currentUser = getCurrentAuthenticatedUser();
            System.out.println("현재 사용자: " + currentUser.getEmail());
            
            // 원시 SQL 쿼리로 데이터 조회 (enum 변환 없이)
            List<Object[]> rawData = healthDataRepository.findRawHealthDataByUser(currentUser.getId());
            System.out.println("원시 데이터 조회 완료: " + rawData.size() + "개");
            
            List<Map<String, Object>> result = new ArrayList<>();
            for (Object[] row : rawData) {
                Map<String, Object> data = new HashMap<>();
                // Repository 쿼리 순서와 정확히 일치하도록 매핑
                data.put("id", row[0]);
                data.put("record_date", row[1]);  // snake_case로 변경
                data.put("weight", row[2]);
                data.put("body_fat_percentage", row[3]);
                data.put("muscle_mass", row[4]);
                data.put("steps", row[5]);
                data.put("calories_burned", row[6]);
                data.put("sleep_hours", row[7]);
                data.put("water_intake", row[8]);
                data.put("mood", row[9]);
                data.put("energy_level", row[10]);  // snake_case로 변경
                data.put("stress_level", row[11]);  // snake_case로 변경
                data.put("notes", row[12]);
                data.put("created_at", row[13]);
                data.put("updated_at", row[14]);
                data.put("exercise_distance", row[15]);
                data.put("exercise_duration", row[16]);
                data.put("exercise_intensity", row[17]);
                data.put("exercise_satisfaction", row[18]);
                data.put("exercise_type", row[19]);
                data.put("food_items", row[20]);
                data.put("meal_type", row[21]);
                data.put("sleep_quality", row[22]);
                data.put("social_satisfaction", row[23]);
                data.put("total_calories", row[24]);
                data.put("total_carbs", row[25]);
                data.put("total_fat", row[26]);
                data.put("total_protein", row[27]);
                result.add(data);
            }
            
            System.out.println("원시 데이터 변환 완료: " + result.size() + "개");
            return result;
        } catch (Exception e) {
            System.err.println("원시 건강 데이터 조회 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("원시 건강 데이터 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 데이터베이스의 잘못된 enum 값들을 수정
     */
    @Transactional(rollbackFor = Exception.class)
    public void fixInvalidEnumValues() {
        try {
            System.out.println("=== 데이터베이스 enum 값 수정 시작 ===");
            
            // 간단한 방법: SQL 직접 실행
            int totalFixed = 0;
            
            try {
                // Mood enum은 이미 DB 스키마와 일치하므로 변환 불필요
                System.out.println("Mood enum은 이미 DB 스키마와 일치함");
            } catch (Exception e) {
                System.err.println("Mood enum 확인 중 오류: " + e.getMessage());
            }
            
            try {
                // EnergyLevel은 이제 Integer이므로 변환 불필요
                System.out.println("EnergyLevel은 Integer 타입으로 변경됨");
            } catch (Exception e) {
                System.err.println("Energy Level 수정 중 오류: " + e.getMessage());
            }
            
            try {
                // StressLevel은 이제 Integer이므로 변환 불필요
                System.out.println("StressLevel은 Integer 타입으로 변경됨");
            } catch (Exception e) {
                System.err.println("Stress Level 수정 중 오류: " + e.getMessage());
            }
            
            System.out.println("=== 데이터베이스 enum 값 수정 완료 ===");
            System.out.println("총 수정된 레코드: " + totalFixed + "개");
            
        } catch (Exception e) {
            System.err.println("enum 값 수정 중 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("enum 값 수정 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * Object를 LocalDateTime으로 안전하게 변환
     */
    private LocalDateTime convertToLocalDateTime(Object obj) {
        if (obj == null) {
            return null;
        }
        if (obj instanceof java.sql.Timestamp) {
            return ((java.sql.Timestamp) obj).toLocalDateTime();
        }
        if (obj instanceof LocalDateTime) {
            return (LocalDateTime) obj;
        }
        return null;
    }
}