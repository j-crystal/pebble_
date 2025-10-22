package com.crystal.helthapp.service;

import com.crystal.helthapp.entity.Inquiry;
import com.crystal.helthapp.repository.InquiryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class ContactService {

    @Autowired
    private InquiryRepository inquiryRepository;
    
    @Autowired
    private EmailService emailService;
    
    @Value("${app.contact.admin-email:jangsj1215@naver.com}")
    private String adminEmail;
    
    @Value("${app.email.dev-mode:true}")
    private boolean devMode;

    /**
     * 문의 제출
     */
    public Inquiry submitInquiry(Map<String, Object> inquiryData) {
        try {
            Inquiry inquiry = new Inquiry();
            
            // 기본 정보 설정
            inquiry.setName((String) inquiryData.get("name"));
            inquiry.setEmail((String) inquiryData.get("email"));
            inquiry.setPhone((String) inquiryData.get("phone"));
            inquiry.setSubject((String) inquiryData.get("subject"));
            inquiry.setMessage((String) inquiryData.get("message"));
            inquiry.setCategory((String) inquiryData.get("category"));
            inquiry.setPriority((String) inquiryData.get("priority"));
            
            // 상태 및 시간 설정
            inquiry.setStatus("PENDING");
            inquiry.setCreatedAt(LocalDateTime.now());
            inquiry.setUpdatedAt(LocalDateTime.now());
            
            // IP 주소 및 User-Agent 저장 (보안 로깅용)
            inquiry.setIpAddress((String) inquiryData.get("ipAddress"));
            inquiry.setUserAgent((String) inquiryData.get("userAgent"));
            
            // 스팸 방지: 동일 IP에서 1시간 내 5개 이상 문의 제한
            if (isSpamInquiry(inquiry.getIpAddress())) {
                throw new RuntimeException("너무 많은 문의를 제출했습니다. 잠시 후 다시 시도해주세요.");
            }
            
            Inquiry savedInquiry = inquiryRepository.save(inquiry);
            
            // 자동 응답 이메일 발송 (선택사항)
            sendAutoReplyEmail(savedInquiry);
            
            return savedInquiry;
            
        } catch (Exception e) {
            throw new RuntimeException("문의 제출 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 문의 목록 조회
     */
    public Page<Inquiry> getInquiries(Pageable pageable, String status, String category) {
        try {
            if (status != null && category != null) {
                return inquiryRepository.findByStatusAndCategory(status, category, pageable);
            } else if (status != null) {
                return inquiryRepository.findByStatus(status, pageable);
            } else if (category != null) {
                return inquiryRepository.findByCategory(category, pageable);
            } else {
                return inquiryRepository.findAll(pageable);
            }
        } catch (Exception e) {
            throw new RuntimeException("문의 목록 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 문의 상세 조회
     */
    public Inquiry getInquiry(Long id) {
        try {
            Optional<Inquiry> inquiry = inquiryRepository.findById(id);
            return inquiry.orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("문의 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 문의 답변
     */
    public Inquiry replyToInquiry(Long id, String reply) {
        try {
            Optional<Inquiry> inquiryOpt = inquiryRepository.findById(id);
            if (inquiryOpt.isEmpty()) {
                return null;
            }
            
            Inquiry inquiry = inquiryOpt.get();
            inquiry.setReply(reply);
            inquiry.setStatus("RESOLVED");
            inquiry.setUpdatedAt(LocalDateTime.now());
            inquiry.setRepliedAt(LocalDateTime.now());
            
            return inquiryRepository.save(inquiry);
            
        } catch (Exception e) {
            throw new RuntimeException("답변 등록 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 문의 상태 변경
     */
    public Inquiry updateInquiryStatus(Long id, String status) {
        try {
            Optional<Inquiry> inquiryOpt = inquiryRepository.findById(id);
            if (inquiryOpt.isEmpty()) {
                return null;
            }
            
            Inquiry inquiry = inquiryOpt.get();
            inquiry.setStatus(status);
            inquiry.setUpdatedAt(LocalDateTime.now());
            
            return inquiryRepository.save(inquiry);
            
        } catch (Exception e) {
            throw new RuntimeException("상태 변경 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 문의 통계 조회
     */
    public Map<String, Object> getInquiryStatistics() {
        try {
            Map<String, Object> statistics = new HashMap<>();
            
            // 전체 문의 수
            long totalInquiries = inquiryRepository.count();
            statistics.put("totalInquiries", totalInquiries);
            
            // 상태별 문의 수
            statistics.put("pendingInquiries", inquiryRepository.countByStatus("PENDING"));
            statistics.put("inProgressInquiries", inquiryRepository.countByStatus("IN_PROGRESS"));
            statistics.put("resolvedInquiries", inquiryRepository.countByStatus("RESOLVED"));
            statistics.put("closedInquiries", inquiryRepository.countByStatus("CLOSED"));
            
            // 카테고리별 문의 수
            statistics.put("generalInquiries", inquiryRepository.countByCategory("general"));
            statistics.put("technicalInquiries", inquiryRepository.countByCategory("technical"));
            statistics.put("billingInquiries", inquiryRepository.countByCategory("billing"));
            statistics.put("featureInquiries", inquiryRepository.countByCategory("feature"));
            statistics.put("bugInquiries", inquiryRepository.countByCategory("bug"));
            
            // 우선순위별 문의 수
            statistics.put("highPriorityInquiries", inquiryRepository.countByPriority("high"));
            statistics.put("mediumPriorityInquiries", inquiryRepository.countByPriority("medium"));
            statistics.put("lowPriorityInquiries", inquiryRepository.countByPriority("low"));
            
            // 최근 7일간 문의 수
            LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
            statistics.put("recentInquiries", inquiryRepository.countByCreatedAtAfter(weekAgo));
            
            return statistics;
            
        } catch (Exception e) {
            throw new RuntimeException("통계 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 스팸 문의 검사
     */
    private boolean isSpamInquiry(String ipAddress) {
        try {
            if (ipAddress == null) return false;
            
            LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
            long recentInquiries = inquiryRepository.countByIpAddressAndCreatedAtAfter(ipAddress, oneHourAgo);
            
            return recentInquiries >= 5; // 1시간 내 5개 이상이면 스팸으로 간주
            
        } catch (Exception e) {
            // 스팸 검사 실패 시 허용
            return false;
        }
    }

    /**
     * 자동 응답 이메일 발송
     */
    private void sendAutoReplyEmail(Inquiry inquiry) {
        try {
            if (devMode) {
                // 개발 모드: 콘솔에 출력
                System.out.println("=".repeat(80));
                System.out.println("📧 [개발 모드] 문의 접수 알림");
                System.out.println("문의 ID: " + inquiry.getId());
                System.out.println("이름: " + inquiry.getName());
                System.out.println("이메일: " + inquiry.getEmail());
                System.out.println("제목: " + inquiry.getSubject());
                System.out.println("카테고리: " + inquiry.getCategory());
                System.out.println("우선순위: " + inquiry.getPriority());
                System.out.println("내용: " + inquiry.getMessage());
                System.out.println("관리자 이메일: " + adminEmail);
                System.out.println("=".repeat(80));
            } else {
                // 프로덕션 모드: 실제 이메일 발송
                sendInquiryNotificationToAdmin(inquiry);
                sendAutoReplyToUser(inquiry);
            }
            
        } catch (Exception e) {
            // 이메일 발송 실패는 문의 제출에 영향을 주지 않음
            System.err.println("자동 응답 이메일 발송 실패: " + e.getMessage());
        }
    }
    
    /**
     * 관리자에게 문의 알림 이메일 발송
     */
    private void sendInquiryNotificationToAdmin(Inquiry inquiry) {
        try {
            emailService.sendInquiryNotification(
                adminEmail,
                inquiry.getId().toString(),
                inquiry.getName(),
                inquiry.getEmail(),
                inquiry.getSubject(),
                inquiry.getCategory(),
                inquiry.getPriority(),
                inquiry.getMessage()
            );
            
        } catch (Exception e) {
            System.err.println("관리자 알림 이메일 발송 실패: " + e.getMessage());
        }
    }
    
    /**
     * 사용자에게 자동 응답 이메일 발송
     */
    private void sendAutoReplyToUser(Inquiry inquiry) {
        try {
            emailService.sendAutoReplyToUser(
                inquiry.getEmail(),
                inquiry.getName(),
                inquiry.getSubject()
            );
            
        } catch (Exception e) {
            System.err.println("사용자 자동 응답 이메일 발송 실패: " + e.getMessage());
        }
    }
}
