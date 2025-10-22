package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.HealthData;
import com.crystal.helthapp.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface HealthDataRepository extends JpaRepository<HealthData, Long> {
    
    // 사용자별 건강 데이터 조회
    Page<HealthData> findByUser(User user, Pageable pageable);

    // 사용자별 특정 기간 건강 데이터 조회
    List<HealthData> findByUserAndRecordDateBetween(User user, LocalDateTime startDate, LocalDateTime endDate);

    // 사용자별 최근 건강 데이터 조회 (날짜 기준 내림차순)
    List<HealthData> findByUserOrderByRecordDateDesc(User user);
    
    // 사용자별 특정 날짜 이후 건강 데이터 조회
    List<HealthData> findByUserAndRecordDateAfterOrderByRecordDateDesc(User user, LocalDateTime date);

    // 사용자별 특정 날짜 건강 데이터 조회 (Pageable 포함)
    Page<HealthData> findByUserAndRecordDateBetween(User user, LocalDateTime startOfDay, LocalDateTime endOfDay, Pageable pageable);

    // 사용자별 최신 건강 데이터 조회
    @Query("SELECT h FROM HealthData h WHERE h.user = :user ORDER BY h.recordDate DESC")
    List<HealthData> findLatestByUser(@Param("user") User user, Pageable pageable);

    // 사용자별 특정 타입의 건강 데이터 조회
    @Query("SELECT h FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate ORDER BY h.recordDate DESC")
    List<HealthData> findByUserAndRecordDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);

    // 사용자별 평균 체중 조회 (최근 30일)
    @Query("SELECT AVG(h.weight) FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate AND h.weight IS NOT NULL")
    Double findAverageWeightByUserAndDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);

    // 사용자별 평균 걸음수 조회 (최근 30일)
    @Query("SELECT AVG(h.steps) FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate AND h.steps IS NOT NULL")
    Double findAverageStepsByUserAndDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);
    
    // 사용자별 평균 수면시간 조회 (최근 30일)
    @Query("SELECT AVG(h.sleepHours) FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate AND h.sleepHours IS NOT NULL")
    Double findAverageSleepHoursByUserAndDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);

    // 사용자별 평균 물 섭취량 조회 (최근 30일)
    @Query("SELECT AVG(h.waterIntake) FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate AND h.waterIntake IS NOT NULL")
    Double findAverageWaterIntakeByUserAndDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);

    // 사용자별 평균 운동시간 조회 (최근 30일)
    @Query("SELECT AVG(h.exerciseDuration) FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate AND h.exerciseDuration IS NOT NULL")
    Double findAverageExerciseDurationByUserAndDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);

    // 사용자별 건강 데이터 통계 조회
    @Query("SELECT COUNT(h), AVG(h.weight), AVG(h.steps), AVG(h.sleepHours) FROM HealthData h WHERE h.user = :user AND h.recordDate >= :startDate")
    Object[] findHealthDataStatisticsByUserAndDateAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);

    // 사용자별 최근 건강 데이터 개수 조회
    long countByUserAndRecordDateAfter(User user, LocalDateTime date);

    // 사용자별 특정 날짜의 건강 데이터 존재 여부 확인
    boolean existsByUserAndRecordDateBetween(User user, LocalDateTime startOfDay, LocalDateTime endOfDay);

    // 사용자별 특정 ID와 사용자로 건강 데이터 조회
    Optional<HealthData> findByIdAndUser(Long id, User user);

    // 사용자별 특정 날짜 건강 데이터 조회
    List<HealthData> findByUserAndRecordDate(User user, LocalDateTime recordDate);

    // 원시 SQL 쿼리로 건강 데이터 조회 (enum 변환 없이)
    @Query(value = "SELECT id, record_date, weight, body_fat_percentage, muscle_mass, steps, calories_burned, sleep_hours, water_intake, mood, energy_level, stress_level, notes, created_at, updated_at, exercise_distance, exercise_duration, exercise_intensity, exercise_satisfaction, exercise_type, food_items, meal_type, sleep_quality, social_satisfaction, total_calories, total_carbs, total_fat, total_protein FROM health_data WHERE user_id = ?1 ORDER BY record_date DESC LIMIT 30", nativeQuery = true)
    List<Object[]> findRawHealthDataByUser(Long userId);

}