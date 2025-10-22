package com.crystal.helthapp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public class UserProfileRequest {
    
    @Size(min = 2, max = 50, message = "이름은 2-50자 사이여야 합니다")
    private String name;
    
    @Email(message = "올바른 이메일 형식이 아닙니다")
    private String email;
    
    @Size(min = 10, max = 20, message = "핸드폰 번호는 10-20자 사이여야 합니다")
    private String phone;
    
    private Double height;
    
    private Double weight;
    
    private String activityLevel;
    
    @Size(max = 500, message = "자기소개는 500자 이하여야 합니다")
    private String bio;
    
    // 수동으로 getter/setter 추가 (Lombok 문제 해결용)
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    
    public Double getHeight() { return height; }
    public void setHeight(Double height) { this.height = height; }
    
    public Double getWeight() { return weight; }
    public void setWeight(Double weight) { this.weight = weight; }
    
    public String getActivityLevel() { return activityLevel; }
    public void setActivityLevel(String activityLevel) { this.activityLevel = activityLevel; }
    
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
}
