package com.crystal.helthapp.service;

import com.crystal.helthapp.dto.UserProfileRequest;
import com.crystal.helthapp.dto.UserProfileResponse;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("인증이 필요합니다. 로그인해주세요.");
        }
        
        // JwtAuthenticationFilter에서 User 객체를 직접 전달하므로
        if (authentication.getPrincipal() instanceof User) {
            return (User) authentication.getPrincipal();
        }
        
        // 폴백: 이메일로 사용자 조회
        String userEmail = authentication.getName();
        return userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: " + userEmail));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile() {
        User user = getCurrentAuthenticatedUser();
        return convertToResponse(user);
    }

    @Transactional
    public UserProfileResponse updateUserProfile(UserProfileRequest request) {
        try {
            System.out.println("UserService.updateUserProfile 시작");
            User user = getCurrentAuthenticatedUser();
            System.out.println("현재 사용자: " + user.getEmail());
            
            if (request.getName() != null && !request.getName().trim().isEmpty()) {
                user.setName(request.getName().trim());
                System.out.println("이름 업데이트: " + request.getName());
            }
            if (request.getPhone() != null && !request.getPhone().trim().isEmpty()) {
                user.setPhone(request.getPhone().trim());
                System.out.println("전화번호 업데이트: " + request.getPhone());
            }
            if (request.getHeight() != null) {
                user.setHeight(request.getHeight());
                System.out.println("키 업데이트: " + request.getHeight());
            }
            if (request.getWeight() != null) {
                user.setWeight(request.getWeight());
                System.out.println("몸무게 업데이트: " + request.getWeight());
            }
            if (request.getActivityLevel() != null && !request.getActivityLevel().trim().isEmpty()) {
                try {
                    user.setActivityLevel(User.ActivityLevel.valueOf(request.getActivityLevel().toUpperCase()));
                    System.out.println("활동 수준 업데이트: " + request.getActivityLevel());
                } catch (IllegalArgumentException e) {
                    System.err.println("잘못된 활동 수준 값: " + request.getActivityLevel());
                    // 잘못된 값이면 기본값으로 설정
                    user.setActivityLevel(User.ActivityLevel.MODERATE);
                }
            }
            if (request.getBio() != null) {
                user.setBio(request.getBio());
                System.out.println("자기소개 업데이트");
            }
            
            User updatedUser = userRepository.save(user);
            System.out.println("사용자 정보 저장 완료");
            return convertToResponse(updatedUser);
        } catch (Exception e) {
            System.err.println("UserService.updateUserProfile 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("프로필 업데이트 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @Transactional
    public void deleteCurrentUser() {
        User user = getCurrentAuthenticatedUser();
        userRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public User findById(Long userId) {
        return userRepository.findById(userId).orElse(null);
    }

    @Transactional(readOnly = true)
    public Object getHealthGoals() {
        getCurrentAuthenticatedUser(); // 사용자 인증 확인
        // 기본 목표 설정 반환 (실제 구현은 추후 추가)
        @SuppressWarnings("unused")
        Object result = new Object() {
            public String message = "건강 목표 기능은 추후 구현 예정입니다.";
        };
        return result;
    }

    @Transactional
    public Object updateHealthGoals(Object goals) {
        // 기본 목표 업데이트 반환 (실제 구현은 추후 추가)
        @SuppressWarnings("unused")
        Object result = new Object() {
            public String message = "건강 목표가 업데이트되었습니다.";
        };
        return result;
    }

    private UserProfileResponse convertToResponse(User user) {
        try {
            UserProfileResponse response = new UserProfileResponse();
            response.setId(user.getId());
            response.setName(user.getName());
            response.setEmail(user.getEmail());
            response.setPhone(user.getPhone());
            response.setHeight(user.getHeight());
            response.setWeight(user.getWeight());
            response.setActivityLevel(user.getActivityLevel() != null ? user.getActivityLevel().name() : null);
            response.setBio(user.getBio());
            response.setCreatedAt(user.getCreatedAt());
            return response;
        } catch (Exception e) {
            System.err.println("convertToResponse 오류: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("사용자 정보 변환 중 오류가 발생했습니다: " + e.getMessage());
        }
    }
}
