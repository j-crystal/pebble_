package com.crystal.helthapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "health_data")
public class HealthData {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotNull(message = "날짜는 필수입니다")
    @Column(name = "record_date", nullable = false)
    private LocalDateTime recordDate;
    
    @Column(name = "weight")
    private Double weight; // kg
    
    @Column(name = "body_fat_percentage")
    private Double bodyFatPercentage; // 체지방률
    
    @Column(name = "muscle_mass")
    private Double muscleMass; // 근육량
    
    // 생체 신호 관련 컬럼 제거 (의료용으로 복잡함)
    
    @Column(name = "steps")
    private Integer steps; // 걸음수
    
    @Column(name = "calories_burned")
    private Integer caloriesBurned; // 소모 칼로리
    
    @Column(name = "sleep_hours")
    private Double sleepHours; // 수면 시간
    
    @Column(name = "water_intake")
    private Double waterIntake; // 물 섭취량 (리터)
    
    @Column(name = "mood")
    @Enumerated(EnumType.STRING)
    private Mood mood; // 기분 상태
    
    @Column(name = "notes", length = 1000)
    private String notes; // 메모
    
    // 생체 신호 관련 컬럼 제거 (의료용으로 복잡함)
    
    @Column(name = "stress_level")
    private Integer stressLevel; // 스트레스 수준 (1-5)
    
    @Column(name = "energy_level")
    private Integer energyLevel; // 에너지 수준 (1-5)
    
    @Column(name = "sleep_quality")
    private Integer sleepQuality; // 수면 품질
    
    @Column(name = "exercise_satisfaction")
    private Integer exerciseSatisfaction; // 운동 만족도
    
    @Column(name = "social_satisfaction")
    private Integer socialSatisfaction; // 사회적 만족도
    
    @Column(name = "exercise_type")
    private String exerciseType; // 운동 종류
    
    @Column(name = "exercise_duration")
    private Integer exerciseDuration; // 운동 시간
    
    @Column(name = "exercise_intensity")
    private Integer exerciseIntensity; // 운동 강도
    
    @Column(name = "exercise_distance")
    private Double exerciseDistance; // 운동 거리
    
    @Column(name = "meal_type")
    private String mealType; // 식사 종류
    
    @Column(name = "food_items", length = 2000)
    private String foodItems; // 음식 목록 (JSON)
    
    @Column(name = "total_calories")
    private Double totalCalories; // 총 칼로리
    
    @Column(name = "total_protein")
    private Double totalProtein; // 총 단백질
    
    @Column(name = "total_carbs")
    private Double totalCarbs; // 총 탄수화물
    
    @Column(name = "total_fat")
    private Double totalFat; // 총 지방
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // 기본 생성자
    public HealthData() {}
    
    // 생성자
    public HealthData(User user, LocalDateTime recordDate) {
        this.user = user;
        this.recordDate = recordDate;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public LocalDateTime getRecordDate() {
        return recordDate;
    }
    
    public void setRecordDate(LocalDateTime recordDate) {
        this.recordDate = recordDate;
    }
    
    public Double getWeight() {
        return weight;
    }
    
    public void setWeight(Double weight) {
        this.weight = weight;
    }
    
    public Double getBodyFatPercentage() {
        return bodyFatPercentage;
    }
    
    public void setBodyFatPercentage(Double bodyFatPercentage) {
        this.bodyFatPercentage = bodyFatPercentage;
    }
    
    public Double getMuscleMass() {
        return muscleMass;
    }
    
    public void setMuscleMass(Double muscleMass) {
        this.muscleMass = muscleMass;
    }
    
    // 생체 신호 관련 getter/setter 제거
    
    public Integer getSteps() {
        return steps;
    }
    
    public void setSteps(Integer steps) {
        this.steps = steps;
    }
    
    public Integer getCaloriesBurned() {
        return caloriesBurned;
    }
    
    public void setCaloriesBurned(Integer caloriesBurned) {
        this.caloriesBurned = caloriesBurned;
    }
    
    public Double getSleepHours() {
        return sleepHours;
    }
    
    public void setSleepHours(Double sleepHours) {
        this.sleepHours = sleepHours;
    }
    
    public Double getWaterIntake() {
        return waterIntake;
    }
    
    public void setWaterIntake(Double waterIntake) {
        this.waterIntake = waterIntake;
    }
    
    public Mood getMood() {
        return mood;
    }
    
    public void setMood(Mood mood) {
        this.mood = mood;
    }
    
    public String getNotes() {
        return notes;
    }
    
    public void setNotes(String notes) {
        this.notes = notes;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    // 생체 신호 관련 getter/setter 제거
    
    public Integer getStressLevel() {
        return stressLevel;
    }
    
    public void setStressLevel(Integer stressLevel) {
        this.stressLevel = stressLevel;
    }
    
    public Integer getEnergyLevel() {
        return energyLevel;
    }
    
    public void setEnergyLevel(Integer energyLevel) {
        this.energyLevel = energyLevel;
    }
    
    public Integer getSleepQuality() {
        return sleepQuality;
    }
    
    public void setSleepQuality(Integer sleepQuality) {
        this.sleepQuality = sleepQuality;
    }
    
    public Integer getExerciseSatisfaction() {
        return exerciseSatisfaction;
    }
    
    public void setExerciseSatisfaction(Integer exerciseSatisfaction) {
        this.exerciseSatisfaction = exerciseSatisfaction;
    }
    
    public Integer getSocialSatisfaction() {
        return socialSatisfaction;
    }
    
    public void setSocialSatisfaction(Integer socialSatisfaction) {
        this.socialSatisfaction = socialSatisfaction;
    }
    
    public String getExerciseType() {
        return exerciseType;
    }
    
    public void setExerciseType(String exerciseType) {
        this.exerciseType = exerciseType;
    }
    
    public Integer getExerciseDuration() {
        return exerciseDuration;
    }
    
    public void setExerciseDuration(Integer exerciseDuration) {
        this.exerciseDuration = exerciseDuration;
    }
    
    public Integer getExerciseIntensity() {
        return exerciseIntensity;
    }
    
    public void setExerciseIntensity(Integer exerciseIntensity) {
        this.exerciseIntensity = exerciseIntensity;
    }
    
    public Double getExerciseDistance() {
        return exerciseDistance;
    }
    
    public void setExerciseDistance(Double exerciseDistance) {
        this.exerciseDistance = exerciseDistance;
    }
    
    public String getMealType() {
        return mealType;
    }
    
    public void setMealType(String mealType) {
        this.mealType = mealType;
    }
    
    public String getFoodItems() {
        return foodItems;
    }
    
    public void setFoodItems(String foodItems) {
        this.foodItems = foodItems;
    }
    
    public Double getTotalCalories() {
        return totalCalories;
    }
    
    public void setTotalCalories(Double totalCalories) {
        this.totalCalories = totalCalories;
    }
    
    public Double getTotalProtein() {
        return totalProtein;
    }
    
    public void setTotalProtein(Double totalProtein) {
        this.totalProtein = totalProtein;
    }
    
    public Double getTotalCarbs() {
        return totalCarbs;
    }
    
    public void setTotalCarbs(Double totalCarbs) {
        this.totalCarbs = totalCarbs;
    }
    
    public Double getTotalFat() {
        return totalFat;
    }
    
    public void setTotalFat(Double totalFat) {
        this.totalFat = totalFat;
    }
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Enum 정의
    public enum Mood {
        VERY_GOOD,  // 매우 좋음 (DB 스키마와 일치)
        GOOD,       // 좋음
        NEUTRAL,    // 보통 (DB 스키마와 일치)
        BAD,        // 나쁨
        VERY_BAD    // 매우 나쁨 (DB 스키마와 일치)
    }
    
}

