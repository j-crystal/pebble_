package com.crystal.helthapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "nutrition")
public class Nutrition {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotNull(message = "식사 날짜는 필수입니다")
    @Column(name = "meal_date", nullable = false)
    private LocalDateTime mealDate;
    
    @NotNull(message = "식사 종류는 필수입니다")
    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false)
    private MealType mealType; // 아침, 점심, 저녁, 간식
    
    @NotNull(message = "음식명은 필수입니다")
    @Column(name = "food_name", nullable = false, length = 100)
    private String foodName;
    
    @Column(name = "quantity")
    private Double quantity; // 수량
    
    @Column(name = "unit", length = 20)
    private String unit; // 단위 (g, ml, 개 등)
    
    @Column(name = "calories")
    private Integer calories; // 칼로리
    
    @Column(name = "protein")
    private Double protein; // 단백질 (g)
    
    @Column(name = "carbs")
    private Double carbs; // 탄수화물 (g)
    
    @Column(name = "fat")
    private Double fat; // 지방 (g)
    
    @Column(name = "fiber")
    private Double fiber; // 식이섬유 (g)
    
    @Column(name = "sugar")
    private Double sugar; // 당분 (g)
    
    @Column(name = "sodium")
    private Double sodium; // 나트륨 (mg)
    
    @Column(name = "notes", length = 500)
    private String notes; // 메모
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // 기본 생성자
    public Nutrition() {}
    
    // 생성자
    public Nutrition(User user, LocalDateTime mealDate, MealType mealType, String foodName) {
        this.user = user;
        this.mealDate = mealDate;
        this.mealType = mealType;
        this.foodName = foodName;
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
    
    public LocalDateTime getMealDate() {
        return mealDate;
    }
    
    public void setMealDate(LocalDateTime mealDate) {
        this.mealDate = mealDate;
    }
    
    public MealType getMealType() {
        return mealType;
    }
    
    public void setMealType(MealType mealType) {
        this.mealType = mealType;
    }
    
    public String getFoodName() {
        return foodName;
    }
    
    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }
    
    public Double getQuantity() {
        return quantity;
    }
    
    public void setQuantity(Double quantity) {
        this.quantity = quantity;
    }
    
    public String getUnit() {
        return unit;
    }
    
    public void setUnit(String unit) {
        this.unit = unit;
    }
    
    public Integer getCalories() {
        return calories;
    }
    
    public void setCalories(Integer calories) {
        this.calories = calories;
    }
    
    public Double getProtein() {
        return protein;
    }
    
    public void setProtein(Double protein) {
        this.protein = protein;
    }
    
    public Double getCarbs() {
        return carbs;
    }
    
    public void setCarbs(Double carbs) {
        this.carbs = carbs;
    }
    
    public Double getFat() {
        return fat;
    }
    
    public void setFat(Double fat) {
        this.fat = fat;
    }
    
    public Double getFiber() {
        return fiber;
    }
    
    public void setFiber(Double fiber) {
        this.fiber = fiber;
    }
    
    public Double getSugar() {
        return sugar;
    }
    
    public void setSugar(Double sugar) {
        this.sugar = sugar;
    }
    
    public Double getSodium() {
        return sodium;
    }
    
    public void setSodium(Double sodium) {
        this.sodium = sodium;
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
    public enum MealType {
        BREAKFAST,  // 아침
        LUNCH,      // 점심
        DINNER,     // 저녁
        SNACK       // 간식
    }
}

