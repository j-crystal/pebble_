package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.HealthSummary;
import com.crystal.helthapp.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface HealthSummaryRepository extends JpaRepository<HealthSummary, Long> {
    
    // 사용자별 건강 요약 조회
    Page<HealthSummary> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    
    // 사용자별 특정 타입의 최신 요약 조회
    Optional<HealthSummary> findTopByUserAndSummaryTypeOrderByCreatedAtDesc(User user, HealthSummary.SummaryType summaryType);
    
    // 사용자별 특정 기간의 요약 조회
    List<HealthSummary> findByUserAndCreatedAtBetweenOrderByCreatedAtDesc(User user, LocalDateTime startDate, LocalDateTime endDate);
    
    // 사용자별 특정 타입의 요약 목록 조회
    List<HealthSummary> findByUserAndSummaryTypeOrderByCreatedAtDesc(User user, HealthSummary.SummaryType summaryType);
    
    // 사용자별 최근 N개 요약 조회
    @Query("SELECT hs FROM HealthSummary hs WHERE hs.user = :user ORDER BY hs.createdAt DESC")
    List<HealthSummary> findRecentSummariesByUser(@Param("user") User user, Pageable pageable);
    
    // 특정 기간에 생성된 요약 개수 조회
    long countByUserAndCreatedAtBetween(User user, LocalDateTime startDate, LocalDateTime endDate);
}

