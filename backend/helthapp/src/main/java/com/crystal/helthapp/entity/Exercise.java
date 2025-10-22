package com.crystal.helthapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "exercises")
public class Exercise {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotNull(message = "운동 날짜는 필수입니다")
    @Column(name = "exercise_date", nullable = false)
    private LocalDateTime exerciseDate;
    
    @NotNull(message = "운동 종류는 필수입니다")
    @Column(name = "exercise_type", nullable = false, length = 50)
    private String exerciseType; // 달리기, 수영, 헬스 등
    
    @Column(name = "duration_minutes")
    private Integer durationMinutes; // 운동 시간 (분)
    
    @Column(name = "calories_burned")
    private Integer caloriesBurned; // 소모 칼로리
    
    @Column(name = "distance_km")
    private Double distanceKm; // 거리 (km)
    
    @Column(name = "intensity")
    @Enumerated(EnumType.STRING)
    private Intensity intensity; // 운동 강도
    
    @Column(name = "notes", length = 500)
    private String notes; // 운동 메모
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // 기본 생성자
    public Exercise() {}
    
    // 생성자
    public Exercise(User user, LocalDateTime exerciseDate, String exerciseType) {
        this.user = user;
        this.exerciseDate = exerciseDate;
        this.exerciseType = exerciseType;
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
    
    public LocalDateTime getExerciseDate() {
        return exerciseDate;
    }
    
    public void setExerciseDate(LocalDateTime exerciseDate) {
        this.exerciseDate = exerciseDate;
    }
    
    public String getExerciseType() {
        return exerciseType;
    }
    
    public void setExerciseType(String exerciseType) {
        this.exerciseType = exerciseType;
    }
    
    public Integer getDurationMinutes() {
        return durationMinutes;
    }
    
    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }
    
    public Integer getCaloriesBurned() {
        return caloriesBurned;
    }
    
    public void setCaloriesBurned(Integer caloriesBurned) {
        this.caloriesBurned = caloriesBurned;
    }
    
    public Double getDistanceKm() {
        return distanceKm;
    }
    
    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }
    
    public Intensity getIntensity() {
        return intensity;
    }
    
    public void setIntensity(Intensity intensity) {
        this.intensity = intensity;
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
    
    // Enum 정의
    public enum Intensity {
        LOW,        // 낮음
        MODERATE,   // 보통
        HIGH,       // 높음
        VERY_HIGH   // 매우 높음
    }
}

