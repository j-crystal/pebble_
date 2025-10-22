package com.crystal.helthapp.dto;

import java.time.LocalDateTime;

public class HealthDataResponse {
    
    private Long id;
    private Long userId;
    private LocalDateTime recordDate;
    
    // 체중 관련
    private Double weight;
    private Double bodyFatPercentage;
    private Double muscleMass;
    
    // 활동 관련
    private Integer steps;
    private Integer caloriesBurned;
    private Double sleepHours;
    private Double waterIntake;
    
    // 기분 및 상태
    private String mood;
    private Integer energy;
    private Integer stress;
    private Integer sleepQuality;
    private Integer exerciseSatisfaction;
    private Integer socialSatisfaction;
    
    // 운동 관련
    private String exerciseType;
    private Integer exerciseDuration;
    private Integer exerciseIntensity;
    private Double exerciseDistance;
    
    // 식단 관련
    private String mealType;
    private String foodItems;
    private Double totalCalories;
    private Double totalProtein;
    private Double totalCarbs;
    private Double totalFat;
    
    // 메모
    private String notes;
    
    // 생성/수정 시간
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // 수동으로 getter/setter 추가 (Lombok 문제 해결용)
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    
    public LocalDateTime getRecordDate() { return recordDate; }
    public void setRecordDate(LocalDateTime recordDate) { this.recordDate = recordDate; }
    
    public Double getWeight() { return weight; }
    public void setWeight(Double weight) { this.weight = weight; }
    
    public Double getBodyFatPercentage() { return bodyFatPercentage; }
    public void setBodyFatPercentage(Double bodyFatPercentage) { this.bodyFatPercentage = bodyFatPercentage; }
    
    public Double getMuscleMass() { return muscleMass; }
    public void setMuscleMass(Double muscleMass) { this.muscleMass = muscleMass; }
    
    // 생체 신호 관련 getter/setter 제거
    
    public Integer getSteps() { return steps; }
    public void setSteps(Integer steps) { this.steps = steps; }
    
    public Integer getCaloriesBurned() { return caloriesBurned; }
    public void setCaloriesBurned(Integer caloriesBurned) { this.caloriesBurned = caloriesBurned; }
    
    public Double getSleepHours() { return sleepHours; }
    public void setSleepHours(Double sleepHours) { this.sleepHours = sleepHours; }
    
    public Double getWaterIntake() { return waterIntake; }
    public void setWaterIntake(Double waterIntake) { this.waterIntake = waterIntake; }
    
    // 생체 신호 관련 getter/setter 제거
    
    public String getMood() { return mood; }
    public void setMood(String mood) { this.mood = mood; }
    
    public Integer getEnergy() { return energy; }
    public void setEnergy(Integer energy) { this.energy = energy; }
    
    public Integer getStress() { return stress; }
    public void setStress(Integer stress) { this.stress = stress; }
    
    public Integer getSleepQuality() { return sleepQuality; }
    public void setSleepQuality(Integer sleepQuality) { this.sleepQuality = sleepQuality; }
    
    public Integer getExerciseSatisfaction() { return exerciseSatisfaction; }
    public void setExerciseSatisfaction(Integer exerciseSatisfaction) { this.exerciseSatisfaction = exerciseSatisfaction; }
    
    public Integer getSocialSatisfaction() { return socialSatisfaction; }
    public void setSocialSatisfaction(Integer socialSatisfaction) { this.socialSatisfaction = socialSatisfaction; }
    
    public String getExerciseType() { return exerciseType; }
    public void setExerciseType(String exerciseType) { this.exerciseType = exerciseType; }
    
    public Integer getExerciseDuration() { return exerciseDuration; }
    public void setExerciseDuration(Integer exerciseDuration) { this.exerciseDuration = exerciseDuration; }
    
    public Integer getExerciseIntensity() { return exerciseIntensity; }
    public void setExerciseIntensity(Integer exerciseIntensity) { this.exerciseIntensity = exerciseIntensity; }
    
    public Double getExerciseDistance() { return exerciseDistance; }
    public void setExerciseDistance(Double exerciseDistance) { this.exerciseDistance = exerciseDistance; }
    
    public String getMealType() { return mealType; }
    public void setMealType(String mealType) { this.mealType = mealType; }
    
    public String getFoodItems() { return foodItems; }
    public void setFoodItems(String foodItems) { this.foodItems = foodItems; }
    
    public Double getTotalCalories() { return totalCalories; }
    public void setTotalCalories(Double totalCalories) { this.totalCalories = totalCalories; }
    
    public Double getTotalProtein() { return totalProtein; }
    public void setTotalProtein(Double totalProtein) { this.totalProtein = totalProtein; }
    
    public Double getTotalCarbs() { return totalCarbs; }
    public void setTotalCarbs(Double totalCarbs) { this.totalCarbs = totalCarbs; }
    
    public Double getTotalFat() { return totalFat; }
    public void setTotalFat(Double totalFat) { this.totalFat = totalFat; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
