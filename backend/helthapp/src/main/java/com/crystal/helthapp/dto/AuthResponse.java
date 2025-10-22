package com.crystal.helthapp.dto;

import java.time.LocalDateTime;

public class AuthResponse {
    
    private Long id;
    private String name;
    private String email;
    private String phone;
    private boolean twoFactorEnabled;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;
    private String token;
    private String refreshToken;
    
    // 기본 생성자
    public AuthResponse() {}
    
    // 생성자
    public AuthResponse(Long id, String name, String email, String phone, boolean twoFactorEnabled, 
                       LocalDateTime createdAt, LocalDateTime lastLoginAt, String token) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.twoFactorEnabled = twoFactorEnabled;
        this.createdAt = createdAt;
        this.lastLoginAt = lastLoginAt;
        this.token = token;
    }
    
    // refreshToken 포함 생성자
    public AuthResponse(Long id, String name, String email, String phone, boolean twoFactorEnabled, 
                       LocalDateTime createdAt, LocalDateTime lastLoginAt, String token, String refreshToken) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.twoFactorEnabled = twoFactorEnabled;
        this.createdAt = createdAt;
        this.lastLoginAt = lastLoginAt;
        this.token = token;
        this.refreshToken = refreshToken;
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
    
    public String getPhone() {
        return phone;
    }
    
    public void setPhone(String phone) {
        this.phone = phone;
    }
    
    public boolean isTwoFactorEnabled() {
        return twoFactorEnabled;
    }
    
    public void setTwoFactorEnabled(boolean twoFactorEnabled) {
        this.twoFactorEnabled = twoFactorEnabled;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getLastLoginAt() {
        return lastLoginAt;
    }
    
    public void setLastLoginAt(LocalDateTime lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }
    
    public String getToken() {
        return token;
    }
    
    public void setToken(String token) {
        this.token = token;
    }
    
    public String getRefreshToken() {
        return refreshToken;
    }
    
    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }
}