package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.Goal;
import com.crystal.helthapp.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface GoalRepository extends JpaRepository<Goal, Long> {

    // 사용자별 목표 조회
    Page<Goal> findByUser(User user, Pageable pageable);

    // 사용자별 활성 목표 조회
    List<Goal> findByUserAndStatus(User user, String status);

    // 사용자별 목표 타입별 조회
    List<Goal> findByUserAndType(User user, String type);

    // 사용자별 우선순위별 목표 조회
    List<Goal> findByUserAndPriority(User user, String priority);

    // 사용자별 완료된 목표 조회
    List<Goal> findByUserAndStatusOrderByCompletedAtDesc(User user, String status);

    // 사용자별 목표 통계
    @Query("SELECT COUNT(g) FROM Goal g WHERE g.user = :user")
    long countByUser(@Param("user") User user);

    @Query("SELECT COUNT(g) FROM Goal g WHERE g.user = :user AND g.status = :status")
    long countByUserAndStatus(@Param("user") User user, @Param("status") String status);

    @Query("SELECT COUNT(g) FROM Goal g WHERE g.user = :user AND g.type = :type")
    long countByUserAndType(@Param("user") User user, @Param("type") String type);

    // 사용자별 목표 달성률
    @Query("SELECT AVG(g.currentValue / g.targetValue * 100) FROM Goal g WHERE g.user = :user AND g.status = 'ACTIVE'")
    Double getAverageProgressByUser(@Param("user") User user);

    // 사용자별 목표 타입별 달성률
    @Query("SELECT g.type, AVG(g.currentValue / g.targetValue * 100) FROM Goal g WHERE g.user = :user AND g.status = 'ACTIVE' GROUP BY g.type")
    List<Object[]> getAverageProgressByUserAndType(@Param("user") User user);

    // 사용자별 최근 목표 조회
    @Query("SELECT g FROM Goal g WHERE g.user = :user ORDER BY g.createdAt DESC")
    Page<Goal> findRecentGoalsByUser(@Param("user") User user, Pageable pageable);

    // 사용자별 목표 마감일 임박 조회
    @Query("SELECT g FROM Goal g WHERE g.user = :user AND g.status = 'ACTIVE' AND g.targetDate <= :deadline ORDER BY g.targetDate ASC")
    List<Goal> findUpcomingDeadlineGoals(@Param("user") User user, @Param("deadline") LocalDateTime deadline);

    // 사용자별 목표 진행률별 조회
    @Query("SELECT g FROM Goal g WHERE g.user = :user AND g.status = 'ACTIVE' AND (g.currentValue / g.targetValue * 100) >= :minProgress ORDER BY (g.currentValue / g.targetValue * 100) DESC")
    List<Goal> findGoalsByProgress(@Param("user") User user, @Param("minProgress") Double minProgress);

    // 사용자별 목표 달성 히스토리
    @Query("SELECT g FROM Goal g WHERE g.user = :user AND g.status = 'COMPLETED' ORDER BY g.completedAt DESC")
    Page<Goal> findCompletedGoalsByUser(@Param("user") User user, Pageable pageable);

    // 사용자별 월별 목표 달성 통계
    @Query("SELECT YEAR(g.completedAt), MONTH(g.completedAt), COUNT(g) FROM Goal g WHERE g.user = :user AND g.status = 'COMPLETED' GROUP BY YEAR(g.completedAt), MONTH(g.completedAt) ORDER BY YEAR(g.completedAt) DESC, MONTH(g.completedAt) DESC")
    List<Object[]> getMonthlyCompletedGoalsByUser(@Param("user") User user);

    // 사용자별 목표 타입별 통계
    @Query("SELECT g.type, COUNT(g), AVG(g.currentValue / g.targetValue * 100) FROM Goal g WHERE g.user = :user GROUP BY g.type")
    List<Object[]> getGoalStatisticsByUserAndType(@Param("user") User user);

    // 사용자별 목표 우선순위별 통계
    @Query("SELECT g.priority, COUNT(g), AVG(g.currentValue / g.targetValue * 100) FROM Goal g WHERE g.user = :user GROUP BY g.priority")
    List<Object[]> getGoalStatisticsByUserAndPriority(@Param("user") User user);

    // 사용자별 목표 달성률 분포
    @Query("SELECT CASE " +
           "WHEN (g.currentValue / g.targetValue * 100) < 25 THEN '0-25%' " +
           "WHEN (g.currentValue / g.targetValue * 100) < 50 THEN '25-50%' " +
           "WHEN (g.currentValue / g.targetValue * 100) < 75 THEN '50-75%' " +
           "WHEN (g.currentValue / g.targetValue * 100) < 100 THEN '75-100%' " +
           "ELSE '100%+' END, COUNT(g) " +
           "FROM Goal g WHERE g.user = :user AND g.status = 'ACTIVE' " +
           "GROUP BY CASE " +
           "WHEN (g.currentValue / g.targetValue * 100) < 25 THEN '0-25%' " +
           "WHEN (g.currentValue / g.targetValue * 100) < 50 THEN '25-50%' " +
           "WHEN (g.currentValue / g.targetValue * 100) < 75 THEN '50-75%' " +
           "WHEN (g.currentValue / g.targetValue * 100) < 100 THEN '75-100%' " +
           "ELSE '100%+' END")
    List<Object[]> getGoalProgressDistribution(@Param("user") User user);
}
