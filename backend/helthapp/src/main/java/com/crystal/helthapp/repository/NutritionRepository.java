package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.Nutrition;
import com.crystal.helthapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NutritionRepository extends JpaRepository<Nutrition, Long> {
    
    // 사용자별 식단 기록 조회
    List<Nutrition> findByUserOrderByMealDateDesc(User user);
    
    // 사용자별 특정 기간 식단 기록 조회
    @Query("SELECT n FROM Nutrition n WHERE n.user = :user AND n.mealDate BETWEEN :startDate AND :endDate ORDER BY n.mealDate DESC")
    List<Nutrition> findByUserAndDateRange(@Param("user") User user, 
                                         @Param("startDate") LocalDateTime startDate, 
                                         @Param("endDate") LocalDateTime endDate);
    
    // 사용자별 식사 종류별 조회
    List<Nutrition> findByUserAndMealTypeOrderByMealDateDesc(User user, Nutrition.MealType mealType);
    
    // 사용자별 최근 N개 식단 기록 조회
    @Query("SELECT n FROM Nutrition n WHERE n.user = :user ORDER BY n.mealDate DESC LIMIT :limit")
    List<Nutrition> findTopNByUserOrderByMealDateDesc(@Param("user") User user, @Param("limit") int limit);
    
    // 사용자별 총 칼로리 섭취량 계산
    @Query("SELECT SUM(n.calories) FROM Nutrition n WHERE n.user = :user")
    Integer getTotalCaloriesByUser(@Param("user") User user);
    
    // 사용자별 총 단백질 섭취량 계산
    @Query("SELECT SUM(n.protein) FROM Nutrition n WHERE n.user = :user")
    Double getTotalProteinByUser(@Param("user") User user);
    
    // 사용자별 총 탄수화물 섭취량 계산
    @Query("SELECT SUM(n.carbs) FROM Nutrition n WHERE n.user = :user")
    Double getTotalCarbsByUser(@Param("user") User user);
    
    // 사용자별 총 지방 섭취량 계산
    @Query("SELECT SUM(n.fat) FROM Nutrition n WHERE n.user = :user")
    Double getTotalFatByUser(@Param("user") User user);
}

