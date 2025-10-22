# 카카오 로그인 IP 불일치 문제 해결 가이드

## 🔧 해결 방법

### 1단계: 카카오 개발자 콘솔 설정

1. **카카오 개발자 콘솔 접속**: https://developers.kakao.com
2. **내 애플리케이션** → **앱 설정** → **플랫폼** 선택
3. **Web 플랫폼 등록**:
   ```
   사이트 도메인: http://localhost:3000
   ```
4. **Redirect URI 추가** (여러 개 추가 가능):
   ```
   http://localhost:3000/kakao-callback
   http://127.0.0.1:3000/kakao-callback
   http://[내IP주소]:3000/kakao-callback
   ```

### 2단계: 내 IP 주소 확인

**Windows (PowerShell)**:
```powershell
ipconfig
```

**또는 브라우저에서**:
- https://whatismyipaddress.com 접속
- IPv4 주소 확인

### 3단계: 카카오 개발자 콘솔에 IP 추가

예시:
```
http://192.168.1.100:3000/kakao-callback
http://10.0.0.50:3000/kakao-callback
```

### 4단계: 코드 수정 완료

✅ 프론트엔드: 동적 redirect URI 감지
✅ 백엔드: 커스텀 redirect URI 지원
✅ 디버깅: 콘솔 로그 추가

### 5단계: 테스트

1. **브라우저 콘솔 확인**:
   ```
   현재 위치 정보: {protocol: "http:", hostname: "localhost", port: "3000"}
   개발 환경 redirect URI: http://localhost:3000/kakao-callback
   ```

2. **카카오 로그인 시도**:
   - IP 불일치 오류가 발생하지 않아야 함
   - 정상적으로 카카오 로그인 페이지로 이동

## 🚨 추가 해결 방법

### 방법 1: ngrok 사용 (권장)
```bash
# ngrok 설치 후
ngrok http 3000
```
- ngrok에서 제공하는 URL을 카카오 개발자 콘솔에 추가
- 예: `https://abc123.ngrok.io/kakao-callback`

### 방법 2: 로컬 네트워크 IP 사용
```bash
# 현재 IP 확인
ipconfig | findstr "IPv4"
```
- 결과를 카카오 개발자 콘솔에 추가

### 방법 3: 개발용 도메인 설정
- hosts 파일 수정 (C:\Windows\System32\drivers\etc\hosts)
```
127.0.0.1 dev.local
```
- 카카오 개발자 콘솔에 `http://dev.local:3000/kakao-callback` 추가

## 📝 확인 사항

1. **카카오 개발자 콘솔**:
   - [ ] Web 플랫폼 등록됨
   - [ ] Redirect URI 여러 개 추가됨
   - [ ] 앱 키 확인됨

2. **코드**:
   - [ ] 동적 redirect URI 감지 작동
   - [ ] 콘솔 로그 출력 확인
   - [ ] 카카오 로그인 정상 작동

3. **네트워크**:
   - [ ] 방화벽 설정 확인
   - [ ] 포트 3000 열려있음
   - [ ] IP 주소 정확함
