# 카카오 로그인 IP 불일치 문제 해결 가이드

## 🚨 현재 상황
- **현재 IP**: `183.98.149.180`
- **오류**: `ip mismatched! callerIp=183.98.149.180, check out registered ips.`

## 🔧 해결 방법

### 1단계: 카카오 개발자 콘솔 접속
1. https://developers.kakao.com 접속
2. 로그인 후 **내 애플리케이션** 선택

### 2단계: 앱 설정 확인
1. **앱 설정** → **플랫폼** 탭
2. **Web 플랫폼 등록** 확인:
   ```
   사이트 도메인: http://localhost:3000
   ```

### 3단계: Redirect URI 추가
**앱 설정** → **플랫폼** → **Web** → **Redirect URI**에 다음 추가:

```
http://localhost:3000/kakao-callback
http://127.0.0.1:3000/kakao-callback
http://183.98.149.180:3000/kakao-callback
```

### 4단계: **중요** - 서버 IP 허용 설정
**앱 설정** → **보안** 탭에서:

1. **IP 제한** 설정 확인
2. **허용 IP 목록**에 다음 추가:
   ```
   183.98.149.180
   ```

### 5단계: 앱 키 확인
**앱 설정** → **앱 키** 탭에서:
- **JavaScript 키**: `2c101518d1389e9cd7e082c114fe2b57`
- **REST API 키**: `217d97b0e8ee27d70b535e8bf26c4952`

## 🎯 추가 해결 방법

### 방법 1: IP 제한 해제 (개발용)
**앱 설정** → **보안** → **IP 제한** → **해제**

### 방법 2: 모든 IP 허용 (개발용)
**앱 설정** → **보안** → **허용 IP 목록**에 추가:
```
0.0.0.0/0
```

### 방법 3: ngrok 사용 (권장)
```bash
# ngrok 설치 후
ngrok http 3000
```
- ngrok에서 제공하는 URL을 Redirect URI에 추가
- 예: `https://abc123.ngrok.io/kakao-callback`

## 📝 확인 사항

### 카카오 개발자 콘솔에서 확인:
- [ ] Web 플랫폼 등록됨
- [ ] Redirect URI 여러 개 추가됨
- [ ] **IP 제한 설정 확인** (가장 중요!)
- [ ] 허용 IP 목록에 `183.98.149.180` 추가됨

### 코드에서 확인:
- [ ] 동적 redirect URI 감지 작동
- [ ] IP 불일치 오류 메시지 개선됨
- [ ] 재시도 로직 작동

## 🚀 테스트 방법

1. **브라우저 콘솔 확인**:
   ```
   현재 위치 정보: {protocol: "http:", hostname: "localhost", port: "3000"}
   개발 환경 redirect URI: http://localhost:3000/kakao-callback
   ```

2. **카카오 로그인 시도**:
   - IP 불일치 오류가 발생하지 않아야 함
   - 정상적으로 카카오 로그인 페이지로 이동

## ⚠️ 주의사항

- **IP 제한 설정**이 가장 중요한 부분입니다
- Redirect URI만 추가하는 것으로는 해결되지 않습니다
- **보안** 탭에서 **IP 제한** 설정을 반드시 확인하세요
