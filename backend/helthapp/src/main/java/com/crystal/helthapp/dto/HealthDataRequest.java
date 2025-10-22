package com.crystal.helthapp.dto;

import jakarta.validation.constraints.NotNull;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

public class HealthDataRequest {
    
    @NotNull(message = "기록 날짜는 필수입니다")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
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
    private Object energy; // String 또는 Integer
    private Object stress; // String 또는 Integer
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
    private String foodItems; // JSON 문자열로 저장
    private Double totalCalories;
    private Double totalProtein;
    private Double totalCarbs;
    private Double totalFat;
    
    // 메모
    private String notes;
    
    // 수동으로 getter/setter 추가 (Lombok 문제 해결용)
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
    
    public Object getEnergy() { return energy; }
    public void setEnergy(Object energy) { this.energy = energy; }
    
    public Object getStress() { return stress; }
    public void setStress(Object stress) { this.stress = stress; }
    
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
}
