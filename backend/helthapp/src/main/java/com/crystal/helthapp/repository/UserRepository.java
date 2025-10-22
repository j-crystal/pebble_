package com.crystal.helthapp.repository;

import com.crystal.helthapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    /**
     * 이메일로 사용자 찾기
     */
    Optional<User> findByEmail(String email);
    
    /**
     * 이메일 존재 여부 확인
     */
    boolean existsByEmail(String email);
    
    /**
     * 핸드폰 번호로 사용자 찾기
     */
    Optional<User> findByPhone(String phone);
    
    /**
     * 핸드폰 번호 존재 여부 확인
     */
    boolean existsByPhone(String phone);
    
    /**
     * Kakao ID로 사용자 찾기
     */
    Optional<User> findByKakaoId(Long kakaoId);
    
    /**
     * 이름으로 사용자 검색 (부분 일치)
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:name%")
    java.util.List<User> findByNameContaining(@Param("name") String name);
    
    /**
     * 활성 사용자 수 조회
     */
    @Query("SELECT COUNT(u) FROM User u")
    long countActiveUsers();
}

