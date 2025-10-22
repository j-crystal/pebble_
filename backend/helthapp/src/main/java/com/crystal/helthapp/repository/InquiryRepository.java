package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.Inquiry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface InquiryRepository extends JpaRepository<Inquiry, Long> {

    // 상태별 문의 조회
    Page<Inquiry> findByStatus(String status, Pageable pageable);

    // 카테고리별 문의 조회
    Page<Inquiry> findByCategory(String category, Pageable pageable);

    // 상태와 카테고리별 문의 조회
    Page<Inquiry> findByStatusAndCategory(String status, String category, Pageable pageable);

    // 이메일별 문의 조회
    Page<Inquiry> findByEmail(String email, Pageable pageable);

    // 우선순위별 문의 조회
    Page<Inquiry> findByPriority(String priority, Pageable pageable);

    // 날짜 범위별 문의 조회
    Page<Inquiry> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    // 특정 날짜 이후 문의 조회
    Page<Inquiry> findByCreatedAtAfter(LocalDateTime date, Pageable pageable);

    // 상태별 문의 수
    long countByStatus(String status);

    // 카테고리별 문의 수
    long countByCategory(String category);

    // 우선순위별 문의 수
    long countByPriority(String priority);

    // 특정 날짜 이후 문의 수
    long countByCreatedAtAfter(LocalDateTime date);

    // IP 주소와 날짜로 문의 수 조회 (스팸 방지용)
    long countByIpAddressAndCreatedAtAfter(String ipAddress, LocalDateTime date);

    // 답변되지 않은 문의 조회
    @Query("SELECT i FROM Inquiry i WHERE i.reply IS NULL OR i.reply = ''")
    Page<Inquiry> findUnrepliedInquiries(Pageable pageable);

    // 최근 문의 조회 (최신순)
    @Query("SELECT i FROM Inquiry i ORDER BY i.createdAt DESC")
    Page<Inquiry> findRecentInquiries(Pageable pageable);

    // 우선순위가 높은 문의 조회
    @Query("SELECT i FROM Inquiry i WHERE i.priority = 'high' ORDER BY i.createdAt ASC")
    Page<Inquiry> findHighPriorityInquiries(Pageable pageable);

    // 특정 기간 동안의 문의 통계
    @Query("SELECT COUNT(i) FROM Inquiry i WHERE i.createdAt BETWEEN :startDate AND :endDate")
    long countInquiriesBetweenDates(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // 카테고리별 문의 통계
    @Query("SELECT i.category, COUNT(i) FROM Inquiry i GROUP BY i.category")
    Object[] getInquiryCountByCategory();

    // 상태별 문의 통계
    @Query("SELECT i.status, COUNT(i) FROM Inquiry i GROUP BY i.status")
    Object[] getInquiryCountByStatus();

    // 월별 문의 통계
    @Query("SELECT YEAR(i.createdAt), MONTH(i.createdAt), COUNT(i) FROM Inquiry i GROUP BY YEAR(i.createdAt), MONTH(i.createdAt) ORDER BY YEAR(i.createdAt) DESC, MONTH(i.createdAt) DESC")
    Object[] getMonthlyInquiryStatistics();
}
