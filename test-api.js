// API 테스트 스크립트
const API_BASE_URL = 'http://localhost:8080/api';

async function testAPI() {
    console.log('=== API 테스트 시작 ===');
    
    // 1. 서버 상태 확인
    try {
        const response = await fetch(`${API_BASE_URL}/health`, {
            method: 'GET',
            credentials: 'include'
        });
        console.log('1. 서버 상태:', response.status, response.statusText);
    } catch (error) {
        console.error('1. 서버 연결 실패:', error.message);
    }
    
    // 2. 로그인 테스트
    try {
        const loginResponse = await fetch(`${API_BASE_URL}/auth/signin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                email: 'jangsj1215@naver.com',
                password: 'password123'
            })
        });
        
        const loginResult = await loginResponse.json();
        console.log('2. 로그인 결과:', loginResponse.status, loginResult);
        
        if (loginResponse.ok) {
            // 3. 프로필 조회 테스트
            try {
                const profileResponse = await fetch(`${API_BASE_URL}/auth/profile`, {
                    method: 'GET',
                    credentials: 'include'
                });
                
                const profileResult = await profileResponse.json();
                console.log('3. 프로필 조회 결과:', profileResponse.status, profileResult);
            } catch (error) {
                console.error('3. 프로필 조회 실패:', error.message);
            }
            
            // 4. 건강데이터 조회 테스트
            try {
                const healthResponse = await fetch(`${API_BASE_URL}/health-data/current`, {
                    method: 'GET',
                    credentials: 'include'
                });
                
                const healthResult = await healthResponse.json();
                console.log('4. 건강데이터 조회 결과:', healthResponse.status, healthResult);
            } catch (error) {
                console.error('4. 건강데이터 조회 실패:', error.message);
            }
            
            // 5. 목표 목록 조회 테스트
            try {
                const goalsResponse = await fetch(`${API_BASE_URL}/goals`, {
                    method: 'GET',
                    credentials: 'include'
                });
                
                const goalsResult = await goalsResponse.json();
                console.log('5. 목표 목록 조회 결과:', goalsResponse.status, goalsResult);
            } catch (error) {
                console.error('5. 목표 목록 조회 실패:', error.message);
            }
        }
        
    } catch (error) {
        console.error('2. 로그인 실패:', error.message);
    }
    
    console.log('=== API 테스트 완료 ===');
}

// 브라우저에서 실행
if (typeof window !== 'undefined') {
    testAPI();
} else {
    // Node.js에서 실행
    const fetch = require('node-fetch');
    testAPI();
}