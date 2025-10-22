package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.Exercise;
import com.crystal.helthapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    
    // 사용자별 운동 기록 조회
    List<Exercise> findByUserOrderByExerciseDateDesc(User user);
    
    // 사용자별 특정 기간 운동 기록 조회
    @Query("SELECT e FROM Exercise e WHERE e.user = :user AND e.exerciseDate BETWEEN :startDate AND :endDate ORDER BY e.exerciseDate DESC")
    List<Exercise> findByUserAndDateRange(@Param("user") User user, 
                                        @Param("startDate") LocalDateTime startDate, 
                                        @Param("endDate") LocalDateTime endDate);
    
    // 사용자별 운동 종류별 조회
    List<Exercise> findByUserAndExerciseTypeOrderByExerciseDateDesc(User user, String exerciseType);
    
    // 사용자별 최근 N개 운동 기록 조회
    @Query("SELECT e FROM Exercise e WHERE e.user = :user ORDER BY e.exerciseDate DESC LIMIT :limit")
    List<Exercise> findTopNByUserOrderByExerciseDateDesc(@Param("user") User user, @Param("limit") int limit);
    
    // 사용자별 총 운동 시간 계산
    @Query("SELECT SUM(e.durationMinutes) FROM Exercise e WHERE e.user = :user")
    Integer getTotalExerciseMinutesByUser(@Param("user") User user);
    
    // 사용자별 총 소모 칼로리 계산
    @Query("SELECT SUM(e.caloriesBurned) FROM Exercise e WHERE e.user = :user")
    Integer getTotalCaloriesBurnedByUser(@Param("user") User user);
}

