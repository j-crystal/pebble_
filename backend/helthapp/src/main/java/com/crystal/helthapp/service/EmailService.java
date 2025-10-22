package com.crystal.helthapp.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;
    
    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }
    
    @Value("${spring.mail.username:noreply@helthapp.com}")
    private String fromEmail;
    
    @Value("${app.email.dev-mode:true}")
    private boolean devMode;
    
    // 인증 코드 저장소 (email -> {code, timestamp})
    private final ConcurrentHashMap<String, VerificationCode> verificationCodes = new ConcurrentHashMap<>();
    
    // 인증 코드 유효 시간 (5분)
    private static final long CODE_EXPIRATION_TIME = TimeUnit.MINUTES.toMillis(5);
    
    /**
     * 6자리 랜덤 인증 코드 생성
     */
    private String generateVerificationCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000); // 100000 ~ 999999
        return String.valueOf(code);
    }
    
    /**
     * 이메일 인증 코드 발송
     */
    public void sendVerificationCode(String toEmail) throws MessagingException {
        String code = generateVerificationCode();
        
        // 인증 코드 저장
        verificationCodes.put(toEmail, new VerificationCode(code, System.currentTimeMillis()));
        
        if (devMode) {
            // 개발 모드: 이메일 발송 없이 콘솔에만 출력
            log.warn("=".repeat(80));
            log.warn("📧 [개발 모드] 이메일 인증 코드");
            log.warn("수신자: {}", toEmail);
            log.warn("인증 코드: {}", code);
            log.warn("유효시간: 5분");
            log.warn("=".repeat(80));
        } else {
            // 프로덕션 모드: 실제 이메일 발송
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                
                helper.setFrom(fromEmail);
                helper.setTo(toEmail);
                helper.setSubject("[Helthapp] 이메일 인증 코드");
                
                String htmlContent = buildVerificationEmailHtml(code);
                helper.setText(htmlContent, true);
                
                mailSender.send(message);
                
                log.info("인증 코드 발송 완료: {} (유효시간: 5분)", toEmail);
            } catch (Exception e) {
                log.error("이메일 발송 실패: {}", e.getMessage());
                throw new MessagingException("이메일 발송에 실패했습니다. 개발 모드를 사용하려면 app.email.dev-mode=true로 설정하세요.");
            }
        }
    }
    
    /**
     * 이메일 인증 코드 검증
     */
    public boolean verifyCode(String email, String code) {
        VerificationCode stored = verificationCodes.get(email);
        
        if (stored == null) {
            log.warn("인증 코드 없음: {}", email);
            return false;
        }
        
        // 만료 확인
        long currentTime = System.currentTimeMillis();
        if (currentTime - stored.timestamp > CODE_EXPIRATION_TIME) {
            verificationCodes.remove(email);
            log.warn("인증 코드 만료: {}", email);
            return false;
        }
        
        // 코드 확인
        if (stored.code.equals(code)) {
            verificationCodes.remove(email);
            log.info("이메일 인증 성공: {}", email);
            return true;
        }
        
        log.warn("인증 코드 불일치: {}", email);
        return false;
    }
    
    /**
     * 인증 이메일 HTML 템플릿
     */
    private String buildVerificationEmailHtml(String code) {
        return """
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>이메일 인증</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; background-color: #f5f5f5;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px; text-align: center; border-radius: 16px 16px 0 0;">
                                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                                            🏥 Helthapp
                                        </h1>
                                        <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 14px;">
                                            AI 기반 건강 관리 플랫폼
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 50px 40px;">
                                        <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: 700;">
                                            이메일 인증 코드
                                        </h2>
                                        <p style="margin: 0 0 30px 0; color: #6b7280; font-size: 16px; line-height: 1.6;">
                                            안녕하세요!<br>
                                            회원가입을 완료하기 위해 아래 인증 코드를 입력해주세요.
                                        </p>
                                        
                                        <!-- Verification Code Box -->
                                        <div style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 30px; border-radius: 12px; text-align: center; margin: 30px 0;">
                                            <p style="margin: 0 0 10px 0; color: #e0e7ff; font-size: 14px; font-weight: 600; letter-spacing: 1px;">
                                                인증 코드
                                            </p>
                                            <p style="margin: 0; color: #ffffff; font-size: 42px; font-weight: 800; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                                                %s
                                            </p>
                                        </div>
                                        
                                        <!-- Info Box -->
                                        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px 20px; border-radius: 8px; margin: 30px 0;">
                                            <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                                                ⏱️ <strong>유효시간:</strong> 5분<br>
                                                🔒 본인이 요청하지 않았다면 이 메일을 무시하세요.
                                            </p>
                                        </div>
                                        
                                        <p style="margin: 30px 0 0 0; color: #9ca3af; font-size: 13px; line-height: 1.6;">
                                            문의사항이 있으시면 언제든지 연락주세요.<br>
                                            감사합니다.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 30px 40px; text-align: center; border-radius: 0 0 16px 16px; border-top: 1px solid #e5e7eb;">
                                        <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                                            © 2024 Helthapp. All rights reserved.
                                        </p>
                                        <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                                            이 메일은 Helthapp 회원가입 시 자동으로 발송되었습니다.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """.formatted(code);
    }
    
    /**
     * 문의 알림 이메일 발송 (관리자용)
     */
    public void sendInquiryNotification(String adminEmail, String inquiryId, String name, 
                                      String email, String subject, String category, 
                                      String priority, String message) throws MessagingException {
        if (devMode) {
            // 개발 모드: 콘솔에 출력
            log.warn("=".repeat(80));
            log.warn("📧 [개발 모드] 문의 알림 이메일");
            log.warn("관리자 이메일: {}", adminEmail);
            log.warn("문의 ID: {}", inquiryId);
            log.warn("이름: {}", name);
            log.warn("이메일: {}", email);
            log.warn("제목: {}", subject);
            log.warn("카테고리: {}", category);
            log.warn("우선순위: {}", priority);
            log.warn("내용: {}", message);
            log.warn("=".repeat(80));
        } else {
            // 프로덕션 모드: 실제 이메일 발송
            try {
                MimeMessage messageObj = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(messageObj, true, "UTF-8");
                
                helper.setFrom(fromEmail);
                helper.setTo(adminEmail);
                helper.setSubject("[Helthapp] 새로운 문의가 접수되었습니다 - " + subject);
                
                String htmlContent = buildInquiryNotificationHtml(inquiryId, name, email, subject, category, priority, message);
                helper.setText(htmlContent, true);
                
                mailSender.send(messageObj);
                
                log.info("문의 알림 이메일 발송 완료: {}", adminEmail);
            } catch (Exception e) {
                log.error("문의 알림 이메일 발송 실패: {}", e.getMessage());
                throw new MessagingException("문의 알림 이메일 발송에 실패했습니다.");
            }
        }
    }
    
    /**
     * 사용자 자동 응답 이메일 발송
     */
    public void sendAutoReplyToUser(String userEmail, String name, String subject) throws MessagingException {
        if (devMode) {
            // 개발 모드: 콘솔에 출력
            log.warn("=".repeat(80));
            log.warn("📧 [개발 모드] 사용자 자동 응답 이메일");
            log.warn("사용자 이메일: {}", userEmail);
            log.warn("이름: {}", name);
            log.warn("제목: {}", subject);
            log.warn("=".repeat(80));
        } else {
            // 프로덕션 모드: 실제 이메일 발송
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                
                helper.setFrom(fromEmail);
                helper.setTo(userEmail);
                helper.setSubject("[Helthapp] 문의 접수 확인 - " + subject);
                
                String htmlContent = buildAutoReplyHtml(name, subject);
                helper.setText(htmlContent, true);
                
                mailSender.send(message);
                
                log.info("사용자 자동 응답 이메일 발송 완료: {}", userEmail);
            } catch (Exception e) {
                log.error("사용자 자동 응답 이메일 발송 실패: {}", e.getMessage());
                throw new MessagingException("자동 응답 이메일 발송에 실패했습니다.");
            }
        }
    }
    
    /**
     * 문의 알림 이메일 HTML 템플릿
     */
    private String buildInquiryNotificationHtml(String inquiryId, String name, String email, 
                                              String subject, String category, String priority, String message) {
        return """
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>문의 알림</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; background-color: #f5f5f5;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px; text-align: center; border-radius: 16px 16px 0 0;">
                                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                                            🏥 Helthapp
                                        </h1>
                                        <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 14px;">
                                            새로운 문의가 접수되었습니다
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 50px 40px;">
                                        <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: 700;">
                                            📋 문의 상세 정보
                                        </h2>
                                        
                                        <div style="background-color: #f8fafc; border-radius: 12px; padding: 30px; margin-bottom: 30px;">
                                            <table width="100%%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td style="padding: 8px 0; font-weight: 600; color: #374151; width: 120px;">문의 ID:</td>
                                                    <td style="padding: 8px 0; color: #6b7280;">%s</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; font-weight: 600; color: #374151;">이름:</td>
                                                    <td style="padding: 8px 0; color: #6b7280;">%s</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; font-weight: 600; color: #374151;">이메일:</td>
                                                    <td style="padding: 8px 0; color: #6b7280;">%s</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; font-weight: 600; color: #374151;">제목:</td>
                                                    <td style="padding: 8px 0; color: #6b7280;">%s</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; font-weight: 600; color: #374151;">카테고리:</td>
                                                    <td style="padding: 8px 0; color: #6b7280;">%s</td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; font-weight: 600; color: #374151;">우선순위:</td>
                                                    <td style="padding: 8px 0; color: #6b7280;">%s</td>
                                                </tr>
                                            </table>
                                        </div>
                                        
                                        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
                                            <h3 style="margin: 0 0 15px 0; color: #92400e; font-size: 18px; font-weight: 600;">
                                                📝 문의 내용
                                            </h3>
                                            <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">%s</p>
                                        </div>
                                        
                                        <div style="background-color: #dbeafe; border-radius: 8px; padding: 20px;">
                                            <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
                                                ⏰ <strong>접수 시간:</strong> %s<br>
                                                🔗 <strong>관리자 페이지:</strong> <a href="http://localhost:3000/admin/inquiries" style="color: #3b82f6;">문의 관리 페이지</a>
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 30px 40px; text-align: center; border-radius: 0 0 16px 16px; border-top: 1px solid #e5e7eb;">
                                        <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                                            © 2024 Helthapp. All rights reserved.
                                        </p>
                                        <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                                            이 메일은 Helthapp 문의 접수 시 자동으로 발송되었습니다.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """.formatted(inquiryId, name, email, subject, category, priority, message, 
                         java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
    }
    
    /**
     * 자동 응답 이메일 HTML 템플릿
     */
    private String buildAutoReplyHtml(String name, String subject) {
        return """
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>문의 접수 확인</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; background-color: #f5f5f5;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #10b981 0%%, #059669 100%%); padding: 40px; text-align: center; border-radius: 16px 16px 0 0;">
                                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                                            ✅ Helthapp
                                        </h1>
                                        <p style="margin: 10px 0 0 0; color: #d1fae5; font-size: 14px;">
                                            문의가 성공적으로 접수되었습니다
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 50px 40px;">
                                        <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: 700;">
                                            안녕하세요, %s님!
                                        </h2>
                                        
                                        <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                            Helthapp에 문의해주셔서 감사합니다. 아래 내용으로 문의가 접수되었습니다.
                                        </p>
                                        
                                        <div style="background-color: #f0fdf4; border-radius: 12px; padding: 30px; margin-bottom: 30px; border-left: 4px solid #10b981;">
                                            <h3 style="margin: 0 0 15px 0; color: #065f46; font-size: 18px; font-weight: 600;">
                                                📋 접수된 문의
                                            </h3>
                                            <p style="margin: 0; color: #065f46; font-size: 14px; line-height: 1.6;">
                                                <strong>제목:</strong> %s<br>
                                                <strong>접수 시간:</strong> %s
                                            </p>
                                        </div>
                                        
                                        <div style="background-color: #fef3c7; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                                            <h3 style="margin: 0 0 15px 0; color: #92400e; font-size: 16px; font-weight: 600;">
                                                ⏰ 처리 안내
                                            </h3>
                                            <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                                                • 문의 내용을 검토한 후 <strong>1-2 영업일</strong> 내에 답변드리겠습니다.<br>
                                                • 긴급한 문의의 경우 <strong>support@helthapp.com</strong>으로 직접 연락주세요.<br>
                                                • 추가 문의사항이 있으시면 언제든지 연락주세요.
                                            </p>
                                        </div>
                                        
                                        <p style="margin: 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                                            Helthapp을 이용해주셔서 감사합니다.<br>
                                            더 나은 서비스를 위해 항상 노력하겠습니다.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 30px 40px; text-align: center; border-radius: 0 0 16px 16px; border-top: 1px solid #e5e7eb;">
                                        <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                                            © 2024 Helthapp. All rights reserved.
                                        </p>
                                        <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                                            이 메일은 Helthapp 문의 접수 시 자동으로 발송되었습니다.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """.formatted(name, subject, 
                         java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
    }

    /**
     * 만료된 인증 코드 정리 (스케줄러로 실행 권장)
     */
    public void cleanExpiredCodes() {
        long currentTime = System.currentTimeMillis();
        verificationCodes.entrySet().removeIf(entry -> 
            currentTime - entry.getValue().timestamp > CODE_EXPIRATION_TIME
        );
        log.info("만료된 인증 코드 정리 완료");
    }
    
    /**
     * 인증 코드 저장 클래스
     */
    private static class VerificationCode {
        String code;
        long timestamp;
        
        VerificationCode(String code, long timestamp) {
            this.code = code;
            this.timestamp = timestamp;
        }
    }
}

