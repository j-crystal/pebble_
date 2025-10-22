package com.crystal.helthapp.service;

import com.crystal.helthapp.dto.SignUpRequest;
import com.crystal.helthapp.dto.SignInRequest;
import com.crystal.helthapp.dto.AuthResponse;
import com.crystal.helthapp.dto.KakaoLoginRequest;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;
    


    // 회원가입
    public AuthResponse signUp(SignUpRequest request) {
        // 이메일 중복 확인
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("이미 사용 중인 이메일입니다.");
        }

        // 핸드폰 번호 중복 확인
        if (userRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("이미 사용 중인 핸드폰 번호입니다.");
        }

        // 새 사용자 생성
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        if (request.getBirthDate() != null) {
            user.setBirthDate(request.getBirthDate().atStartOfDay());
        }
        user.setHeight(request.getHeight());
        user.setWeight(request.getWeight());
        user.setTwoFactorEnabled(request.getTwoFactorEnabled());
        user.setCreatedAt(LocalDateTime.now());
        user.setLastLoginAt(LocalDateTime.now());
        
        // Enum 값 설정
        if (request.getGender() != null) {
            try {
                user.setGender(User.Gender.valueOf(request.getGender().toUpperCase()));
            } catch (IllegalArgumentException e) {
                user.setGender(User.Gender.OTHER); // 기본값
            }
        }
        
        if (request.getActivityLevel() != null) {
            try {
                user.setActivityLevel(User.ActivityLevel.valueOf(request.getActivityLevel().toUpperCase()));
            } catch (IllegalArgumentException e) {
                user.setActivityLevel(User.ActivityLevel.MODERATE); // 기본값
            }
        }

        // 사용자 저장
        User savedUser = userRepository.save(user);

        // JWT 토큰 생성
        String token = jwtService.generateToken(savedUser.getEmail());
        String refreshToken = jwtService.generateRefreshToken(savedUser.getEmail());

        // 응답 생성
        AuthResponse response = new AuthResponse();
        response.setId(savedUser.getId());
        response.setName(savedUser.getName());
        response.setEmail(savedUser.getEmail());
        response.setPhone(savedUser.getPhone());
        response.setTwoFactorEnabled(false);
        response.setCreatedAt(savedUser.getCreatedAt());
        response.setLastLoginAt(savedUser.getLastLoginAt());
        response.setToken(token);
        response.setRefreshToken(refreshToken);

        return response;
    }

    // 로그인
    public AuthResponse signIn(SignInRequest request) {
        // 사용자 찾기
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) {
            throw new RuntimeException("존재하지 않는 이메일입니다.");
        }

        User user = userOpt.get();

        // 비밀번호 확인
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("비밀번호가 올바르지 않습니다.");
        }

        // 로그인 시간 업데이트
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        // JWT 토큰 생성
        String token = jwtService.generateToken(user.getEmail());
        String refreshToken = jwtService.generateRefreshToken(user.getEmail());

        // 응답 생성
        AuthResponse response = new AuthResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setTwoFactorEnabled(false);
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLoginAt(user.getLastLoginAt());
        response.setToken(token);
        response.setRefreshToken(refreshToken);

        return response;
    }

    // 로그아웃
    public void signOut() {
        // JWT 토큰을 블랙리스트에 추가하거나 다른 로그아웃 로직 구현
        // 현재는 단순히 성공 응답만 반환
    }

    // 현재 사용자 정보 가져오기
    public AuthResponse getCurrentUser(String token) {
        try {
            // JWT 토큰 검증
            if (token == null || token.trim().isEmpty()) {
                throw new RuntimeException("토큰이 제공되지 않았습니다.");
            }
            
            // Bearer 토큰에서 실제 토큰 추출
            String actualToken = token.startsWith("Bearer ") ? token.substring(7) : token;
            
            // JWT 토큰에서 이메일 추출
            String email = jwtService.extractEmail(actualToken);
            if (email == null || email.trim().isEmpty()) {
                throw new RuntimeException("유효하지 않은 토큰입니다.");
            }
            
            // 사용자 정보 조회
            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                throw new RuntimeException("사용자를 찾을 수 없습니다.");
            }
            
            User user = userOpt.get();
            
            // 응답 생성
            AuthResponse response = new AuthResponse();
            response.setId(user.getId());
            response.setName(user.getName());
            response.setEmail(user.getEmail());
            response.setPhone(user.getPhone());
            response.setTwoFactorEnabled(false);
            response.setCreatedAt(user.getCreatedAt());
            response.setLastLoginAt(user.getLastLoginAt());
            response.setToken(actualToken);
            
            return response;
        } catch (Exception e) {
            throw new RuntimeException("현재 사용자 정보를 가져올 수 없습니다: " + e.getMessage());
        }
    }

    // 토큰 갱신
    public AuthResponse refreshToken(String refreshToken) {
        try {
            // 리프레시 토큰 검증 (현재는 액세스 토큰과 동일하게 처리)
            if (refreshToken == null || refreshToken.trim().isEmpty()) {
                throw new RuntimeException("리프레시 토큰이 제공되지 않았습니다.");
            }
            
            // Bearer 토큰에서 실제 토큰 추출
            String actualToken = refreshToken.startsWith("Bearer ") ? refreshToken.substring(7) : refreshToken;
            
            // JWT 토큰에서 이메일 추출
            String email = jwtService.extractEmail(actualToken);
            if (email == null || email.trim().isEmpty()) {
                throw new RuntimeException("유효하지 않은 리프레시 토큰입니다.");
            }
            
            // 사용자 정보 조회
            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                throw new RuntimeException("사용자를 찾을 수 없습니다.");
            }
            
            User user = userOpt.get();
            
            // 새 액세스 토큰 및 리프레시 토큰 생성
            String newToken = jwtService.generateToken(user.getEmail());
            String newRefreshToken = jwtService.generateRefreshToken(user.getEmail());
            
            // 응답 생성
            AuthResponse response = new AuthResponse();
            response.setId(user.getId());
            response.setName(user.getName());
            response.setEmail(user.getEmail());
            response.setPhone(user.getPhone());
            response.setTwoFactorEnabled(false);
            response.setCreatedAt(user.getCreatedAt());
            response.setLastLoginAt(user.getLastLoginAt());
            response.setToken(newToken);
            response.setRefreshToken(newRefreshToken);
            
            return response;
        } catch (Exception e) {
            throw new RuntimeException("토큰 갱신에 실패했습니다: " + e.getMessage());
        }
    }

    // 비밀번호 재설정 이메일 전송
    public void sendPasswordResetEmail(String email) {
        // 비밀번호 재설정 이메일 전송 로직
        // 현재는 임시로 예외 발생
        throw new RuntimeException("비밀번호 재설정 기능은 추후 구현 예정입니다.");
    }

    // 비밀번호 재설정
    public void resetPassword(String token, String newPassword) {
        // 토큰 검증 및 비밀번호 재설정 로직
        // 현재는 임시로 예외 발생
        throw new RuntimeException("비밀번호 재설정 기능은 추후 구현 예정입니다.");
    }

    // 이메일 중복 확인
    public boolean isEmailAvailable(String email) {
        boolean exists = userRepository.findByEmail(email).isPresent();
        System.out.println("이메일 " + email + " 존재 여부: " + exists);
        return !exists;
    }

    // 핸드폰 번호 중복 확인
    public boolean isPhoneAvailable(String phone) {
        boolean exists = userRepository.findByPhone(phone).isPresent();
        System.out.println("전화번호 " + phone + " 존재 여부: " + exists);
        return !exists;
    }

    // 비밀번호 재설정 (이메일로)
    public void resetPasswordByEmail(String email, String newPassword) {
        // 사용자 찾기
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("해당 이메일로 등록된 사용자를 찾을 수 없습니다.");
        }

        User user = userOpt.get();

        // 비밀번호 암호화 및 저장
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    // 프로필 업데이트
    public AuthResponse updateProfile(String token, java.util.Map<String, Object> profileData) {
        // JWT 토큰에서 이메일 추출
        String email = jwtService.extractEmail(token.replace("Bearer ", ""));
        
        // 사용자 찾기
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("사용자를 찾을 수 없습니다.");
        }

        User user = userOpt.get();

        // 프로필 데이터 업데이트
        if (profileData.containsKey("name")) {
            user.setName((String) profileData.get("name"));
        }
        if (profileData.containsKey("phone")) {
            user.setPhone((String) profileData.get("phone"));
        }
        if (profileData.containsKey("gender")) {
            String genderStr = (String) profileData.get("gender");
            if (genderStr != null && !genderStr.isEmpty()) {
                try {
                    user.setGender(User.Gender.valueOf(genderStr));
                } catch (IllegalArgumentException e) {
                    // 잘못된 값은 무시
                }
            }
        }
        if (profileData.containsKey("birthDate")) {
            String birthDateStr = (String) profileData.get("birthDate");
            if (birthDateStr != null && !birthDateStr.isEmpty()) {
                user.setBirthDate(java.time.LocalDate.parse(birthDateStr).atStartOfDay());
            }
        }
        if (profileData.containsKey("height")) {
            Object heightObj = profileData.get("height");
            if (heightObj != null) {
                if (heightObj instanceof Number) {
                    user.setHeight(((Number) heightObj).doubleValue());
                } else if (heightObj instanceof String) {
                    try {
                        user.setHeight(Double.parseDouble((String) heightObj));
                    } catch (NumberFormatException e) {
                        // 무시
                    }
                }
            }
        }
        if (profileData.containsKey("weight")) {
            Object weightObj = profileData.get("weight");
            if (weightObj != null) {
                if (weightObj instanceof Number) {
                    user.setWeight(((Number) weightObj).doubleValue());
                } else if (weightObj instanceof String) {
                    try {
                        user.setWeight(Double.parseDouble((String) weightObj));
                    } catch (NumberFormatException e) {
                        // 무시
                    }
                }
            }
        }
        if (profileData.containsKey("activityLevel")) {
            String activityLevelStr = (String) profileData.get("activityLevel");
            if (activityLevelStr != null && !activityLevelStr.isEmpty()) {
                try {
                    user.setActivityLevel(User.ActivityLevel.valueOf(activityLevelStr));
                } catch (IllegalArgumentException e) {
                    // 잘못된 값은 무시
                }
            }
        }
        if (profileData.containsKey("bio")) {
            user.setBio((String) profileData.get("bio"));
        }

        // 사용자 저장
        userRepository.save(user);

        // 업데이트된 사용자 정보로 AuthResponse 생성
        return new AuthResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getPhone(),
            user.getTwoFactorEnabled(),
            user.getCreatedAt(),
            user.getLastLoginAt(),
            jwtService.generateToken(user.getEmail())
        );
    }

    // Kakao 회원가입
    public AuthResponse kakaoSignup(KakaoLoginRequest request) {
        try {
            // 디버그 로그 추가
            System.out.println("Kakao 회원가입 요청 데이터:");
            System.out.println("KakaoId: " + request.getKakaoId());
            System.out.println("Email: " + request.getEmail());
            System.out.println("Name: " + request.getName());
            System.out.println("Phone: " + request.getPhone());
            System.out.println("Password: " + (request.getPassword() != null ? "[설정됨]" : "[없음]"));
            System.out.println("BirthDate: " + request.getBirthDate());
            System.out.println("Gender: " + request.getGender());
            System.out.println("Height: " + request.getHeight());
            System.out.println("Weight: " + request.getWeight());
            System.out.println("ActivityLevel: " + request.getActivityLevel());
            
            // 1. 필수 정보 검증
            if (request.getKakaoId() == null) {
                throw new RuntimeException("Kakao ID가 누락되었습니다.");
            }
            if (request.getEmail() == null || request.getEmail().isEmpty()) {
                throw new RuntimeException("이메일이 누락되었습니다.");
            }
            if (request.getName() == null || request.getName().isEmpty()) {
                throw new RuntimeException("이름이 누락되었습니다.");
            }
            if (request.getPhone() == null || request.getPhone().isEmpty()) {
                throw new RuntimeException("전화번호가 누락되었습니다.");
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                throw new RuntimeException("비밀번호가 누락되었습니다.");
            }
            
            // 2. Kakao ID로 기존 사용자 확인
            Long kakaoId = request.getKakaoId();
            Optional<User> existingUser = userRepository.findByKakaoId(kakaoId);
            
            if (existingUser.isPresent()) {
                throw new RuntimeException("이미 가입된 Kakao 계정입니다.");
            }
            
            // 3. 이메일 중복 확인
            if (userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new RuntimeException("이미 사용 중인 이메일입니다.");
            }
            
            // 4. 새 사용자 생성
            User user = new User();
            user.setKakaoId(kakaoId);
            user.setEmail(request.getEmail());
            user.setName(request.getName());
            user.setPhone(request.getPhone());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setProfileImage(request.getProfileImage());
            
            // 추가 필드들 설정
            if (request.getBirthDate() != null && !request.getBirthDate().isEmpty()) {
                try {
                    java.time.LocalDate birthDate = java.time.LocalDate.parse(request.getBirthDate());
                    // 생년월일이 미래 날짜인지 확인
                    if (birthDate.isAfter(java.time.LocalDate.now())) {
                        throw new RuntimeException("생년월일은 미래 날짜일 수 없습니다.");
                    }
                    // 생년월일이 너무 오래된 날짜인지 확인 (1900년 이전)
                    if (birthDate.isBefore(java.time.LocalDate.of(1900, 1, 1))) {
                        throw new RuntimeException("생년월일이 너무 오래된 날짜입니다.");
                    }
                    user.setBirthDate(birthDate.atStartOfDay());
                } catch (java.time.format.DateTimeParseException e) {
                    throw new RuntimeException("올바른 생년월일 형식이 아닙니다. (YYYY-MM-DD)");
                }
            }
            if (request.getGender() != null && !request.getGender().isEmpty()) {
                try {
                    user.setGender(User.Gender.valueOf(request.getGender()));
                } catch (IllegalArgumentException e) {
                    throw new RuntimeException("올바른 성별을 선택해주세요. (MALE, FEMALE, OTHER)");
                }
            }
            if (request.getHeight() != null) {
                if (request.getHeight() < 100 || request.getHeight() > 250) {
                    throw new RuntimeException("키는 100-250cm 사이여야 합니다.");
                }
                user.setHeight(request.getHeight());
            }
            if (request.getWeight() != null) {
                if (request.getWeight() < 30 || request.getWeight() > 200) {
                    throw new RuntimeException("몸무게는 30-200kg 사이여야 합니다.");
                }
                user.setWeight(request.getWeight());
            }
            if (request.getActivityLevel() != null && !request.getActivityLevel().isEmpty()) {
                try {
                    user.setActivityLevel(User.ActivityLevel.valueOf(request.getActivityLevel()));
                } catch (IllegalArgumentException e) {
                    throw new RuntimeException("올바른 활동 수준을 선택해주세요. (SEDENTARY, LIGHT, MODERATE, ACTIVE, VERY_ACTIVE)");
                }
            }
            
            user.setCreatedAt(LocalDateTime.now());
            user.setLastLoginAt(LocalDateTime.now());
            user.setTwoFactorEnabled(false);
            user.setEmailVerified(true); // Kakao 이메일은 인증된 것으로 간주
            
            // 5. 사용자 저장
            userRepository.save(user);
            
            // 6. JWT 토큰 생성
            String token = jwtService.generateToken(user.getEmail());
            String refreshToken = jwtService.generateRefreshToken(user.getEmail());
            
            // 7. AuthResponse 반환
            return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getTwoFactorEnabled(),
                user.getCreatedAt(),
                user.getLastLoginAt(),
                token,
                refreshToken
            );
            
        } catch (Exception e) {
            throw new RuntimeException("Kakao 회원가입 실패: " + e.getMessage());
        }
    }

    // Kakao 로그인
    public AuthResponse kakaoLogin(KakaoLoginRequest request) {
        try {
            // 디버그 로그 추가
            System.out.println("Kakao 로그인 요청 데이터:");
            System.out.println("KakaoId: " + request.getKakaoId());
            System.out.println("Email: " + request.getEmail());
            System.out.println("Name: " + request.getName());
            System.out.println("ProfileImage: " + request.getProfileImage());
            
            // 1. 프론트엔드에서 전송된 사용자 정보 사용 (IP 제한 우회)
            if (request.getKakaoId() == null) {
                throw new RuntimeException("Kakao ID가 누락되었습니다.");
            }
            
            // 이메일이나 이름이 없으면 기본값 설정
            String email = request.getEmail();
            String name = request.getName();
            String profileImage = request.getProfileImage();
            
            if (email == null || email.isEmpty()) {
                email = "kakao_" + request.getKakaoId() + "@kakao.com";
            }
            if (name == null || name.isEmpty()) {
                name = "Kakao 사용자 " + request.getKakaoId();
            }
            if (profileImage == null) {
                profileImage = "";
            }
            
            // Kakao 로그인을 위한 기본값 설정
            String phone = request.getPhone();
            if (phone == null || phone.isEmpty()) {
                phone = ""; // Kakao에서는 전화번호를 제공하지 않음
            }
            
            // 2. Kakao ID로 기존 사용자 찾기
            Long kakaoId = request.getKakaoId();
            Optional<User> existingUser = userRepository.findByKakaoId(kakaoId);
            User user; // user 변수를 메서드 스코프에서 선언
            
            if (!existingUser.isPresent()) {
                // 기존 사용자가 없으면 자동으로 회원가입 진행
                System.out.println("Kakao 사용자가 없음, 자동 회원가입 진행");
                
                // 새 사용자 생성
                User newUser = new User();
                newUser.setKakaoId(kakaoId);
                newUser.setEmail(email);
                newUser.setName(name);
                newUser.setPhone(phone);
                newUser.setProfileImageUrl(profileImage);
                newUser.setEmailVerified(true); // Kakao는 이메일 인증 완료로 간주
                newUser.setIsActive(true);
                newUser.setCreatedAt(LocalDateTime.now());
                newUser.setLastLoginAt(LocalDateTime.now());
                
                // 기본 비밀번호 설정 (Kakao 사용자는 비밀번호 없음)
                newUser.setPassword(passwordEncoder.encode("kakao_user_" + kakaoId));
                
                user = userRepository.save(newUser);
                System.out.println("Kakao 사용자 자동 회원가입 완료: " + user.getId());
            } else {
                // 기존 사용자 - 로그인 시간 업데이트
                user = existingUser.get();
                user.setLastLoginAt(LocalDateTime.now());
                
                // 프로필 정보 업데이트 (Kakao에서 받은 최신 정보로)
                if (request.getEmail() != null && !request.getEmail().isEmpty()) {
                    user.setEmail(request.getEmail());
                }
                if (request.getName() != null && !request.getName().isEmpty()) {
                    user.setName(request.getName());
                }
                if (request.getProfileImage() != null && !request.getProfileImage().isEmpty()) {
                    user.setProfileImageUrl(request.getProfileImage());
                }
                
                user = userRepository.save(user);
                System.out.println("기존 Kakao 사용자 로그인: " + user.getId());
            }

            // 5. JWT 토큰 생성
            String token = jwtService.generateToken(user.getEmail());
            String refreshToken = jwtService.generateRefreshToken(user.getEmail());
            System.out.println("JWT 토큰 생성 완료");

            // 6. AuthResponse 반환
            AuthResponse response = new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getTwoFactorEnabled(),
                user.getCreatedAt(),
                user.getLastLoginAt(),
                token,
                refreshToken
            );
            System.out.println("AuthResponse 생성 완료: " + response.getId());
            return response;

        } catch (Exception e) {
            throw new RuntimeException("Kakao 로그인 실패: " + e.getMessage());
        }
    }
}
