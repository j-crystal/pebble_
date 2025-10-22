package com.crystal.helthapp.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class KakaoService {
    
    @Value("${kakao.api.key:217d97b0e8ee27d70b535e8bf26c4952}")
    private String kakaoApiKey;
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    private static final String KAKAO_OAUTH_URL = "https://kauth.kakao.com/oauth/authorize";
    private static final String DEFAULT_REDIRECT_URI = "http://localhost:3000/kakao-callback";
    
    // Kakao OAuth URL 생성 (기본 redirect URI 사용)
    public String getOAuthUrl() {
        return getOAuthUrl(DEFAULT_REDIRECT_URI);
    }
    
    // Kakao OAuth URL 생성 (커스텀 redirect URI 사용)
    public String getOAuthUrl(String redirectUri) {
        String finalRedirectUri = redirectUri != null ? redirectUri : DEFAULT_REDIRECT_URI;
        return KAKAO_OAUTH_URL + "?client_id=" + kakaoApiKey + 
               "&redirect_uri=" + finalRedirectUri + 
               "&response_type=code" +
               "&scope=profile_nickname,account_email,profile_image";
    }
    
    // Kakao 토큰으로 사용자 정보 가져오기
    public Map<String, Object> getUserInfo(String accessToken) {
        try {
            // 개발용 Mock 데이터 (실제 카카오 API 호출 전에 테스트용)
            if ("test_token".equals(accessToken) || accessToken.startsWith("test_")) {
                System.out.println("개발용 Mock 카카오 사용자 정보 반환");
                Map<String, Object> mockUserInfo = new HashMap<>();
                mockUserInfo.put("id", 123456789L);
                mockUserInfo.put("email", "test@kakao.com");
                mockUserInfo.put("name", "테스트 사용자");
                mockUserInfo.put("profileImage", "https://via.placeholder.com/100");
                return mockUserInfo;
            }
            
            String url = "https://kapi.kakao.com/v2/user/me";
            
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + accessToken);
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<String> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, String.class
            );
            
            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode jsonNode = objectMapper.readTree(response.getBody());
                
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("id", jsonNode.get("id").asLong());
                userInfo.put("email", jsonNode.path("kakao_account").path("email").asText());
                userInfo.put("name", jsonNode.path("kakao_account").path("profile").path("nickname").asText());
                userInfo.put("profileImage", jsonNode.path("kakao_account").path("profile").path("profile_image_url").asText());
                
                return userInfo;
            } else {
                // 응답 본문에서 오류 메시지 확인
                String responseBody = response.getBody();
                System.err.println("Kakao API 오류 응답: " + responseBody);
                
                if (responseBody != null && responseBody.contains("ip mismatched")) {
                    throw new RuntimeException("IP 불일치: 카카오 개발자 콘솔에서 현재 서버 IP를 허용 IP 목록에 추가해주세요.");
                }
                
                throw new RuntimeException("Kakao API 호출 실패: " + response.getStatusCode() + " - " + responseBody);
            }
        } catch (Exception e) {
            System.err.println("Kakao 사용자 정보 조회 중 오류: " + e.getMessage());
            
            // IP 불일치 오류인 경우 특별 처리
            if (e.getMessage() != null && e.getMessage().contains("ip mismatched")) {
                throw new RuntimeException("IP 불일치: 카카오 개발자 콘솔에서 현재 서버 IP를 허용 IP 목록에 추가해주세요.");
            }
            
            throw new RuntimeException("Kakao 사용자 정보 조회 실패: " + e.getMessage());
        }
    }
    
    // Kakao 토큰 유효성 검증 (사용자 정보 가져오기로 대체)
    public boolean validateToken(String accessToken) {
        try {
            // 토큰 검증 대신 사용자 정보 가져오기로 유효성 확인
            Map<String, Object> userInfo = getUserInfo(accessToken);
            return userInfo != null && userInfo.containsKey("id");
        } catch (Exception e) {
            System.out.println("Kakao 토큰 검증 실패: " + e.getMessage());
            return false;
        }
    }
}