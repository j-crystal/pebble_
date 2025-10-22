package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.ApiResponse;
import com.crystal.helthapp.entity.Inquiry;
import com.crystal.helthapp.service.ContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(origins = "http://localhost:3000")
public class ContactController {

    @Autowired
    private ContactService contactService;

    /**
     * 문의 제출
     */
    @PostMapping("/inquiry")
    public ResponseEntity<ApiResponse<Inquiry>> submitInquiry(@RequestBody Map<String, Object> inquiryData) {
        try {
            // 필수 필드 검증
            if (!inquiryData.containsKey("name") || !inquiryData.containsKey("email") || 
                !inquiryData.containsKey("subject") || !inquiryData.containsKey("message")) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("필수 필드가 누락되었습니다."));
            }

            // 이메일 형식 검증
            String email = (String) inquiryData.get("email");
            if (!email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("유효하지 않은 이메일 형식입니다."));
            }

            // 전화번호 형식 검증 (선택사항)
            if (inquiryData.containsKey("phone") && inquiryData.get("phone") != null) {
                String phone = (String) inquiryData.get("phone");
                if (!phone.isEmpty() && !phone.matches("^010-?\\d{4}-?\\d{4}$")) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("유효하지 않은 전화번호 형식입니다."));
                }
            }

            // 스팸 방지: 메시지 길이 제한
            String message = (String) inquiryData.get("message");
            if (message.length() > 5000) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("문의 내용은 5000자를 초과할 수 없습니다."));
            }

            Inquiry inquiry = contactService.submitInquiry(inquiryData);
            
            return ResponseEntity.ok(ApiResponse.success(inquiry, "문의가 성공적으로 제출되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("문의 제출 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 문의 목록 조회 (관리자용)
     */
    @GetMapping("/inquiries")
    public ResponseEntity<ApiResponse<Page<Inquiry>>> getInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category) {
        try {
            Pageable pageable = PageRequest.of(page, limit);
            Page<Inquiry> inquiries = contactService.getInquiries(pageable, status, category);
            
            return ResponseEntity.ok(ApiResponse.success(inquiries, "문의 목록을 조회했습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("문의 목록 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 문의 상세 조회
     */
    @GetMapping("/inquiry/{id}")
    public ResponseEntity<ApiResponse<Inquiry>> getInquiry(@PathVariable Long id) {
        try {
            Inquiry inquiry = contactService.getInquiry(id);
            if (inquiry == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(ApiResponse.success(inquiry, "문의를 조회했습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("문의 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 문의 답변 (관리자용)
     */
    @PostMapping("/inquiry/{id}/reply")
    public ResponseEntity<ApiResponse<Inquiry>> replyToInquiry(
            @PathVariable Long id,
            @RequestBody Map<String, String> replyData) {
        try {
            String reply = replyData.get("reply");
            if (reply == null || reply.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("답변 내용이 필요합니다."));
            }

            Inquiry inquiry = contactService.replyToInquiry(id, reply);
            if (inquiry == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(ApiResponse.success(inquiry, "답변이 성공적으로 등록되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("답변 등록 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 문의 상태 변경 (관리자용)
     */
    @PutMapping("/inquiry/{id}/status")
    public ResponseEntity<ApiResponse<Inquiry>> updateInquiryStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusData) {
        try {
            String status = statusData.get("status");
            if (status == null || status.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("상태 값이 필요합니다."));
            }

            // 유효한 상태 값 검증
            if (!status.equals("PENDING") && !status.equals("IN_PROGRESS") && 
                !status.equals("RESOLVED") && !status.equals("CLOSED")) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("유효하지 않은 상태 값입니다."));
            }

            Inquiry inquiry = contactService.updateInquiryStatus(id, status);
            if (inquiry == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(ApiResponse.success(inquiry, "상태가 성공적으로 변경되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("상태 변경 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * 문의 통계 (관리자용)
     */
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInquiryStatistics() {
        try {
            Map<String, Object> statistics = contactService.getInquiryStatistics();
            return ResponseEntity.ok(ApiResponse.success(statistics, "문의 통계를 조회했습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("통계 조회 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }
}
