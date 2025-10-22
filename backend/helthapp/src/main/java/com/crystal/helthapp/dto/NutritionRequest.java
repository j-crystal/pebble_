package com.crystal.helthapp.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class NutritionRequest {
    
    @NotNull(message = "식사 날짜는 필수입니다")
    private LocalDateTime mealDate;
    
    @NotNull(message = "식사 종류는 필수입니다")
    private String mealType; // BREAKFAST, LUNCH, DINNER, SNACK
    
    @NotNull(message = "음식명은 필수입니다")
    @Size(min = 1, max = 100, message = "음식명은 1-100자 사이여야 합니다")
    private String foodName;
    
    @Positive(message = "수량은 양수여야 합니다")
    private Double quantity;
    
    @Size(max = 20, message = "단위는 20자를 초과할 수 없습니다")
    private String unit;
    
    @Positive(message = "칼로리는 양수여야 합니다")
    private Integer calories;
    
    @Positive(message = "단백질은 양수여야 합니다")
    private Double protein;
    
    @Positive(message = "탄수화물은 양수여야 합니다")
    private Double carbs;
    
    @Positive(message = "지방은 양수여야 합니다")
    private Double fat;
    
    @Positive(message = "식이섬유는 양수여야 합니다")
    private Double fiber;
    
    @Positive(message = "당분은 양수여야 합니다")
    private Double sugar;
    
    @Positive(message = "나트륨은 양수여야 합니다")
    private Double sodium;
    
    @Size(max = 500, message = "메모는 500자를 초과할 수 없습니다")
    private String notes;
    
    // 기본 생성자
    public NutritionRequest() {}
    
    // 모든 필드 생성자
    public NutritionRequest(LocalDateTime mealDate, String mealType, String foodName, Double quantity, 
                           String unit, Integer calories, Double protein, Double carbs, Double fat, 
                           Double fiber, Double sugar, Double sodium, String notes) {
        this.mealDate = mealDate;
        this.mealType = mealType;
        this.foodName = foodName;
        this.quantity = quantity;
        this.unit = unit;
        this.calories = calories;
        this.protein = protein;
        this.carbs = carbs;
        this.fat = fat;
        this.fiber = fiber;
        this.sugar = sugar;
        this.sodium = sodium;
        this.notes = notes;
    }
    
    // Getter/Setter
    public LocalDateTime getMealDate() { return mealDate; }
    public void setMealDate(LocalDateTime mealDate) { this.mealDate = mealDate; }
    
    public String getMealType() { return mealType; }
    public void setMealType(String mealType) { this.mealType = mealType; }
    
    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }
    
    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }
    
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    
    public Integer getCalories() { return calories; }
    public void setCalories(Integer calories) { this.calories = calories; }
    
    public Double getProtein() { return protein; }
    public void setProtein(Double protein) { this.protein = protein; }
    
    public Double getCarbs() { return carbs; }
    public void setCarbs(Double carbs) { this.carbs = carbs; }
    
    public Double getFat() { return fat; }
    public void setFat(Double fat) { this.fat = fat; }
    
    public Double getFiber() { return fiber; }
    public void setFiber(Double fiber) { this.fiber = fiber; }
    
    public Double getSugar() { return sugar; }
    public void setSugar(Double sugar) { this.sugar = sugar; }
    
    public Double getSodium() { return sodium; }
    public void setSodium(Double sodium) { this.sodium = sodium; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}

