package com.crystal.helthapp.controller;

import com.crystal.helthapp.dto.SignUpRequest;
import com.crystal.helthapp.dto.SignInRequest;
import com.crystal.helthapp.dto.AuthResponse;
import com.crystal.helthapp.dto.KakaoLoginRequest;
import com.crystal.helthapp.dto.UserProfileRequest;
import com.crystal.helthapp.dto.UserProfileResponse;
import com.crystal.helthapp.service.AuthService;
import com.crystal.helthapp.service.EmailService;
import com.crystal.helthapp.service.KakaoService;
import com.crystal.helthapp.service.UserService;
import com.crystal.helthapp.dto.ApiResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private final AuthService authService;
    private final EmailService emailService;
    private final KakaoService kakaoService;
    private final UserService userService;

    public AuthController(AuthService authService, EmailService emailService, KakaoService kakaoService, UserService userService) {
        this.authService = authService;
        this.emailService = emailService;
        this.kakaoService = kakaoService;
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody SignUpRequest request, HttpServletResponse response) {
        try {
            AuthResponse authResponse = authService.signUp(request);
            
            // httpOnly 쿠키 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 3600); // 1시간
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 1209600); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(authResponse, "회원가입이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<AuthResponse>> signup(@Valid @RequestBody SignUpRequest request, HttpServletResponse response) {
        try {
            AuthResponse authResponse = authService.signUp(request);
            
            // httpOnly 쿠키 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 3600); // 1시간
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 1209600); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(authResponse, "회원가입이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody SignInRequest request, HttpServletResponse response) {
        try {
            AuthResponse authResponse = authService.signIn(request);
            
            // httpOnly 쿠키 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 60 * 60); // 1시간 (application.properties와 일치)
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 14 * 24 * 60 * 60); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.ok(ApiResponse.success(authResponse, "로그인이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/signin")
    public ResponseEntity<ApiResponse<AuthResponse>> signin(@Valid @RequestBody SignInRequest request, HttpServletResponse response) {
        try {
            AuthResponse authResponse = authService.signIn(request);
            
            // httpOnly 쿠키 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 60 * 60); // 1시간 (application.properties와 일치)
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 14 * 24 * 60 * 60); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.ok(ApiResponse.success(authResponse, "로그인이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletResponse response) {
        try {
            // 쿠키 삭제
            deleteCookie(response, "access_token");
            deleteCookie(response, "refresh_token");
            
            return ResponseEntity.ok(ApiResponse.success(null, "로그아웃이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("로그아웃 중 오류가 발생했습니다"));
        }
    }

    @PostMapping("/signout")
    public ResponseEntity<ApiResponse<Void>> signout(HttpServletResponse response) {
        try {
            // 쿠키 삭제
            deleteCookie(response, "access_token");
            deleteCookie(response, "refresh_token");
            
            return ResponseEntity.ok(ApiResponse.success(null, "로그아웃이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("로그아웃 중 오류가 발생했습니다"));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(
            @CookieValue(value = "refresh_token", required = false) String refreshToken,
            @RequestBody(required = false) Map<String, String> requestBody,
            HttpServletResponse response) {
        try {
            // 쿠키에서 refresh token을 먼저 시도하고, 없으면 request body에서 시도
            String tokenToUse = refreshToken;
            if (tokenToUse == null && requestBody != null) {
                tokenToUse = requestBody.get("refreshToken");
            }
            
            if (tokenToUse == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Refresh token이 없습니다"));
            }
            
            AuthResponse authResponse = authService.refreshToken(tokenToUse);
            
            // 새로운 토큰을 쿠키로 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 60 * 60); // 1시간 (application.properties와 일치)
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 14 * 24 * 60 * 60); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.ok(ApiResponse.success(authResponse, "토큰이 갱신되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("토큰 갱신에 실패했습니다: " + e.getMessage()));
        }
    }


    @PostMapping("/check-email")
    public ResponseEntity<ApiResponse<Boolean>> checkEmail(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            boolean isAvailable = authService.isEmailAvailable(email);
            return ResponseEntity.ok(ApiResponse.success(isAvailable, isAvailable ? "사용 가능한 이메일입니다" : "이미 사용 중인 이메일입니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("이메일 확인 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/check-phone")
    public ResponseEntity<ApiResponse<Boolean>> checkPhone(@RequestBody Map<String, String> request) {
        try {
            String phone = request.get("phone");
            boolean isAvailable = authService.isPhoneAvailable(phone);
            return ResponseEntity.ok(ApiResponse.success(isAvailable, isAvailable ? "사용 가능한 전화번호입니다" : "이미 사용 중인 전화번호입니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("전화번호 확인 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/check-email-availability")
    public ResponseEntity<ApiResponse<Boolean>> checkEmailAvailability(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            System.out.println("이메일 중복 확인 요청: " + email);
            boolean isAvailable = authService.isEmailAvailable(email);
            System.out.println("이메일 사용 가능 여부: " + isAvailable);
            return ResponseEntity.ok(ApiResponse.success(isAvailable, isAvailable ? "사용 가능한 이메일입니다" : "이미 사용 중인 이메일입니다"));
        } catch (Exception e) {
            System.out.println("이메일 중복 확인 에러: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("이메일 확인 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/check-phone-availability")
    public ResponseEntity<ApiResponse<Boolean>> checkPhoneAvailability(@RequestBody Map<String, String> request) {
        try {
            String phone = request.get("phone");
            System.out.println("전화번호 중복 확인 요청: " + phone);
            boolean isAvailable = authService.isPhoneAvailable(phone);
            System.out.println("전화번호 사용 가능 여부: " + isAvailable);
            return ResponseEntity.ok(ApiResponse.success(isAvailable, isAvailable ? "사용 가능한 전화번호입니다" : "이미 사용 중인 전화번호입니다"));
        } catch (Exception e) {
            System.out.println("전화번호 중복 확인 에러: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("전화번호 확인 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/send-verification")
    public ResponseEntity<ApiResponse<Void>> sendVerification(@RequestBody Map<String, String> request) {
        try {
            System.out.println("=== 이메일 인증 코드 발송 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            String email = request.get("email");
            System.out.println("이메일: " + email);
            
            if (email == null || email.trim().isEmpty()) {
                System.err.println("이메일이 비어있음");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("이메일 주소를 입력해주세요"));
            }
            
            emailService.sendVerificationCode(email);
            System.out.println("이메일 인증 코드 발송 성공");
            return ResponseEntity.ok(ApiResponse.success(null, "인증 이메일이 발송되었습니다"));
        } catch (Exception e) {
            System.err.println("이메일 인증 코드 발송 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("인증 이메일 발송에 실패했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/verify-email")
    public ResponseEntity<ApiResponse<Boolean>> verifyEmail(@RequestBody Map<String, String> request) {
        try {
            System.out.println("=== 이메일 인증 코드 검증 요청 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            String email = request.get("email");
            String code = request.get("code");
            System.out.println("이메일: " + email);
            System.out.println("인증 코드: " + code);
            
            if (email == null || email.trim().isEmpty()) {
                System.err.println("이메일이 비어있음");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("이메일 주소를 입력해주세요"));
            }
            
            if (code == null || code.trim().isEmpty()) {
                System.err.println("인증 코드가 비어있음");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("인증 코드를 입력해주세요"));
            }
            
            boolean isValid = emailService.verifyCode(email, code);
            System.out.println("인증 결과: " + isValid);
            
            if (isValid) {
                System.out.println("이메일 인증 성공");
                return ResponseEntity.ok(ApiResponse.success(true, "이메일 인증이 완료되었습니다"));
            } else {
                System.out.println("이메일 인증 실패");
                return ResponseEntity.ok(ApiResponse.success(false, "인증 코드가 올바르지 않거나 만료되었습니다"));
            }
        } catch (Exception e) {
            System.err.println("이메일 인증 중 오류 발생: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("인증 처리 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/reset-password-request")
    public ResponseEntity<ApiResponse<Void>> resetPasswordRequest(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            authService.sendPasswordResetEmail(email);
            return ResponseEntity.ok(ApiResponse.success(null, "비밀번호 재설정 이메일이 발송되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("비밀번호 재설정 이메일 발송에 실패했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/reset-password-verified")
    public ResponseEntity<ApiResponse<String>> resetPasswordVerified(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String newPassword = request.get("newPassword");
            
            if (email == null || newPassword == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("이메일과 새 비밀번호가 필요합니다"));
            }
            
            if (newPassword.length() < 8) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("비밀번호는 최소 8자 이상이어야 합니다"));
            }
            
            authService.resetPasswordByEmail(email, newPassword);
            return ResponseEntity.ok(ApiResponse.success("비밀번호가 성공적으로 변경되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("비밀번호 변경에 실패했습니다: " + e.getMessage()));
        }
    }

    @PostMapping("/kakao-user-info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getKakaoUserInfo(@RequestBody Map<String, String> request) {
        try {
            String accessToken = request.get("accessToken");
            Map<String, Object> userInfo = kakaoService.getUserInfo(accessToken);
            return ResponseEntity.ok(ApiResponse.success(userInfo, "Kakao 사용자 정보를 성공적으로 가져왔습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Kakao 사용자 정보 조회에 실패했습니다: " + e.getMessage()));
        }
    }


    @PostMapping("/kakao-signup")
    public ResponseEntity<ApiResponse<AuthResponse>> kakaoSignup(@RequestBody KakaoLoginRequest request, HttpServletResponse response) {
        try {
            AuthResponse authResponse = authService.kakaoSignup(request);
            
            // httpOnly 쿠키 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 3600); // 1시간
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 1209600); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.ok(ApiResponse.success(authResponse, "Kakao 회원가입이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Kakao 회원가입에 실패했습니다: " + e.getMessage()));
        }
    }


    @PostMapping("/kakao-login")
    public ResponseEntity<ApiResponse<AuthResponse>> kakaoLogin(@RequestBody KakaoLoginRequest request, HttpServletResponse response) {
        try {
            AuthResponse authResponse = authService.kakaoLogin(request);
            
            // httpOnly 쿠키 설정
            setHttpOnlyCookie(response, "access_token", authResponse.getToken(), 3600); // 1시간
            setHttpOnlyCookie(response, "refresh_token", authResponse.getRefreshToken(), 1209600); // 14일
            
            // 응답에서 토큰 제거 (보안)
            authResponse.setToken(null);
            authResponse.setRefreshToken(null);
            
            return ResponseEntity.ok(ApiResponse.success(authResponse, "Kakao 로그인이 완료되었습니다"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Kakao 로그인에 실패했습니다: " + e.getMessage()));
        }
    }

    // 쿠키 설정 헬퍼 메서드
    private void setHttpOnlyCookie(HttpServletResponse response, String name, String value, int maxAge) {
        // Cookie 객체를 사용하여 여러 쿠키 설정 가능
        Cookie cookie = new Cookie(name, value);
        cookie.setHttpOnly(true);
        cookie.setSecure(false); // 개발 환경에서는 false
        cookie.setPath("/");
        cookie.setMaxAge(maxAge);
        // SameSite 설정은 Spring Boot 2.6+에서 자동 처리
        response.addCookie(cookie);
        System.out.println("쿠키 설정: " + name + "=" + (value != null ? value.substring(0, Math.min(20, value.length())) + "..." : "null"));
    }

    // 프로필 업데이트
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(@Valid @RequestBody UserProfileRequest request) {
        try {
            System.out.println("=== 프로필 업데이트 시작 ===");
            System.out.println("요청 데이터: " + request);
            
            UserProfileResponse response = userService.updateUserProfile(request);
            
            System.out.println("프로필 업데이트 성공");
            return ResponseEntity.ok(ApiResponse.success(response, "프로필이 성공적으로 업데이트되었습니다"));
        } catch (Exception e) {
            System.err.println("프로필 업데이트 실패: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("프로필 업데이트에 실패했습니다: " + e.getMessage()));
        }
    }

    // 현재 사용자 프로필 조회
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile() {
        try {
            UserProfileResponse response = userService.getCurrentUserProfile();
            return ResponseEntity.ok(ApiResponse.success(response, "프로필 조회 성공"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("프로필 조회에 실패했습니다: " + e.getMessage()));
        }
    }


    // 쿠키 삭제 헬퍼 메서드
    private void deleteCookie(HttpServletResponse response, String name) {
        Cookie cookie = new Cookie(name, null);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }
}