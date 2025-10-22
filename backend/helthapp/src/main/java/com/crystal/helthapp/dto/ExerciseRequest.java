package com.crystal.helthapp.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class ExerciseRequest {
    
    @NotNull(message = "운동 날짜는 필수입니다")
    private LocalDateTime exerciseDate;
    
    @NotNull(message = "운동 종류는 필수입니다")
    @Size(min = 1, max = 50, message = "운동 종류는 1-50자 사이여야 합니다")
    private String exerciseType;
    
    @Positive(message = "운동 시간은 양수여야 합니다")
    private Integer durationMinutes;
    
    @Positive(message = "소모 칼로리는 양수여야 합니다")
    private Integer caloriesBurned;
    
    @Positive(message = "거리는 양수여야 합니다")
    private Double distanceKm;
    
    private String intensity; // LOW, MODERATE, HIGH, VERY_HIGH
    
    @Size(max = 500, message = "메모는 500자를 초과할 수 없습니다")
    private String notes;
    
    // 기본 생성자
    public ExerciseRequest() {}
    
    // 모든 필드 생성자
    public ExerciseRequest(LocalDateTime exerciseDate, String exerciseType, Integer durationMinutes, 
                          Integer caloriesBurned, Double distanceKm, String intensity, String notes) {
        this.exerciseDate = exerciseDate;
        this.exerciseType = exerciseType;
        this.durationMinutes = durationMinutes;
        this.caloriesBurned = caloriesBurned;
        this.distanceKm = distanceKm;
        this.intensity = intensity;
        this.notes = notes;
    }
    
    // Getter/Setter
    public LocalDateTime getExerciseDate() { return exerciseDate; }
    public void setExerciseDate(LocalDateTime exerciseDate) { this.exerciseDate = exerciseDate; }
    
    public String getExerciseType() { return exerciseType; }
    public void setExerciseType(String exerciseType) { this.exerciseType = exerciseType; }
    
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    
    public Integer getCaloriesBurned() { return caloriesBurned; }
    public void setCaloriesBurned(Integer caloriesBurned) { this.caloriesBurned = caloriesBurned; }
    
    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }
    
    public String getIntensity() { return intensity; }
    public void setIntensity(String intensity) { this.intensity = intensity; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}

