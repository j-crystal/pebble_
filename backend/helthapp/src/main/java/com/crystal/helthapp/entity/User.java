package com.crystal.helthapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users", indexes = {
    @Index(name = "idx_email", columnList = "email"),
    @Index(name = "idx_kakao_id", columnList = "kakao_id"),
    @Index(name = "idx_phone", columnList = "phone")
})
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "이름은 필수입니다")
    @Size(min = 2, max = 50, message = "이름은 2-50자 사이여야 합니다")
    @Column(nullable = false, length = 50)
    private String name;
    
    @Email(message = "올바른 이메일 형식이 아닙니다")
    @NotBlank(message = "이메일은 필수입니다")
    @Column(nullable = false, unique = true, length = 100)
    private String email;
    
    @Size(min = 6, message = "비밀번호는 최소 6자 이상이어야 합니다")
    @Column(nullable = true) // Kakao 로그인을 위해 nullable 허용
    private String password;
    
    @Column(nullable = true, unique = true, length = 20) // Kakao 로그인을 위해 nullable 허용
    private String phone;
    
    @Column(name = "birth_date")
    private LocalDateTime birthDate;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private Gender gender;
    
    @Column(name = "height")
    private Double height; // cm
    
    @Column(name = "weight")
    private Double weight; // kg
    
    @Column(name = "activity_level")
    @Enumerated(EnumType.STRING)
    private ActivityLevel activityLevel;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;
    
    @Column(name = "two_factor_enabled")
    private Boolean twoFactorEnabled = false;
    
    @Column(name = "profile_image_url", length = 500)
    private String profileImageUrl; // 프로필 이미지 URL
    
    @Column(name = "bio", length = 500)
    private String bio; // 자기소개
    
    @Column(name = "kakao_id", unique = true)
    private Long kakaoId; // Kakao 사용자 ID
    
    @Column(name = "profile_image", length = 500)
    private String profileImage; // 프로필 이미지 URL (Kakao)
    
    @Column(name = "email_verified")
    private Boolean emailVerified = false; // 이메일 인증 여부
    
    @Column(name = "goal_weight")
    private Double goalWeight; // 목표 체중
    
    @Column(name = "target_calories")
    private Integer targetCalories; // 목표 칼로리
    
    @Column(name = "is_active")
    private Boolean isActive = true; // 계정 활성화 상태
    
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @com.fasterxml.jackson.annotation.JsonIgnore // JSON 직렬화 시 제외
    private List<HealthData> healthDataList = new ArrayList<>();
    
    // 기본 생성자
    public User() {}
    
    // 생성자
    public User(String name, String email, String password) {
        this.name = name;
        this.email = email;
        this.password = password;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public String getPhone() {
        return phone;
    }
    
    public void setPhone(String phone) {
        this.phone = phone;
    }
    
    public LocalDateTime getBirthDate() {
        return birthDate;
    }
    
    public void setBirthDate(LocalDateTime birthDate) {
        this.birthDate = birthDate;
    }
    
    public Gender getGender() {
        return gender;
    }
    
    public void setGender(Gender gender) {
        this.gender = gender;
    }
    
    public Double getHeight() {
        return height;
    }
    
    public void setHeight(Double height) {
        this.height = height;
    }
    
    public Double getWeight() {
        return weight;
    }
    
    public void setWeight(Double weight) {
        this.weight = weight;
    }
    
    public ActivityLevel getActivityLevel() {
        return activityLevel;
    }
    
    public void setActivityLevel(ActivityLevel activityLevel) {
        this.activityLevel = activityLevel;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public LocalDateTime getLastLoginAt() {
        return lastLoginAt;
    }
    
    public void setLastLoginAt(LocalDateTime lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }
    
    public Boolean getTwoFactorEnabled() {
        return twoFactorEnabled;
    }
    
    public void setTwoFactorEnabled(Boolean twoFactorEnabled) {
        this.twoFactorEnabled = twoFactorEnabled;
    }
    
    public List<HealthData> getHealthDataList() {
        return healthDataList;
    }
    
    public void setHealthDataList(List<HealthData> healthDataList) {
        this.healthDataList = healthDataList;
    }
    
    public String getProfileImageUrl() {
        return profileImageUrl;
    }
    
    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }
    
    public String getBio() {
        return bio;
    }
    
    public void setBio(String bio) {
        this.bio = bio;
    }
    
    public Double getGoalWeight() {
        return goalWeight;
    }
    
    public void setGoalWeight(Double goalWeight) {
        this.goalWeight = goalWeight;
    }
    
    public Integer getTargetCalories() {
        return targetCalories;
    }
    
    public void setTargetCalories(Integer targetCalories) {
        this.targetCalories = targetCalories;
    }
    
    public Boolean getIsActive() {
        return isActive;
    }
    
    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
    
    public Long getKakaoId() {
        return kakaoId;
    }
    
    public void setKakaoId(Long kakaoId) {
        this.kakaoId = kakaoId;
    }
    
    public String getProfileImage() {
        return profileImage;
    }
    
    public void setProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }
    
    public Boolean getEmailVerified() {
        return emailVerified;
    }
    
    public void setEmailVerified(Boolean emailVerified) {
        this.emailVerified = emailVerified;
    }
    
    // Enum 정의
    public enum Gender {
        MALE, FEMALE, OTHER
    }
    
    public enum ActivityLevel {
        SEDENTARY,    // 거의 운동 안함
        LIGHT,        // 가벼운 운동 (주 1-3회)
        MODERATE,     // 적당한 운동 (주 3-5회)
        ACTIVE,       // 활발한 운동 (주 6-7회)
        VERY_ACTIVE   // 매우 활발한 운동 (주 2회 이상)
    }
}

