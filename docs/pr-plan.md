# 🚀 우선순위별 PR 계획

## 📋 PR 개요
총 6개의 소규모 PR로 나누어 안전하고 체계적으로 개선사항을 적용합니다.

---

## 🔥 PR #1: 인증/세션 보안 강화 (P0)

### 📝 PR 제목
`feat: JWT localStorage → httpOnly cookie 마이그레이션 및 Refresh Token 도입`

### 🎯 변화 범위
**백엔드 파일:**
- `backend/helthapp/src/main/java/com/crystal/helthapp/controller/AuthController.java`
- `backend/helthapp/src/main/java/com/crystal/helthapp/filter/JwtAuthenticationFilter.java`
- `backend/helthapp/src/main/java/com/crystal/helthapp/dto/AuthResponse.java`
- `backend/helthapp/src/main/java/com/crystal/helthapp/service/JwtService.java`
- `backend/helthapp/src/main/java/com/crystal/helthapp/service/AuthService.java`
- `backend/helthapp/src/main/resources/application.properties`

**프론트엔드 파일:**
- `frontend/src/services/api.js`
- `frontend/src/context/AuthContext.js`

### 📊 예상 diff 규모
**L (Large)** - 약 200-300 라인 변경

### ⚠️ 위험도
**Medium** - 기존 사용자 세션 영향 가능성

### 🔄 롤백 방법
1. `application.properties`에서 `app.jwt.refresh-expiration` 제거
2. `AuthController.java`에서 쿠키 설정 코드 제거
3. `api.js`에서 dual-read 로직 제거
4. 기존 localStorage 방식으로 복원

### 🧪 자동화된 테스트 (권장)
```javascript
// 인증 테스트
describe('Authentication Security', () => {
  test('should set httpOnly cookies on login', () => {
    // 쿠키 설정 확인
  });
  
  test('should handle token refresh', () => {
    // 토큰 갱신 로직 테스트
  });
  
  test('should migrate from localStorage', () => {
    // 기존 토큰 마이그레이션 테스트
  });
});
```

---

## 🔄 PR #2: Token Refresh & 401 처리 개선 (P0)

### 📝 PR 제목
`feat: 동시 401 요청에 대한 단일 refresh 처리 및 요청 큐잉 구현`

### 🎯 변화 범위
**프론트엔드 파일:**
- `frontend/src/services/api.js` (라인 80-150)

### 📊 예상 diff 규모
**M (Medium)** - 약 50-80 라인 변경

### ⚠️ 위험도
**Low** - 기존 기능에 영향 없음

### 🔄 롤백 방법
1. `api.js`에서 `requestQueue` 및 `isRefreshing` 로직 제거
2. 기존 단순 refresh 로직으로 복원

### 🧪 자동화된 테스트 (권장)
```javascript
describe('Token Refresh Queue', () => {
  test('should handle concurrent 401 requests', () => {
    // 동시 요청 처리 테스트
  });
  
  test('should queue requests during refresh', () => {
    // 요청 큐잉 테스트
  });
});
```

---

## 🎯 PR #3: 카카오 로그인/콜백 안정화 (P0/P1)

### 📝 PR 제목
`feat: 카카오 로그인 에러 처리 강화 및 중복 실행 방지`

### 🎯 변화 범위
**프론트엔드 파일:**
- `frontend/src/components/pages/KakaoCallback.js`
- `frontend/src/services/kakaoAuthService.js`

### 📊 예상 diff 규모
**M (Medium)** - 약 60-90 라인 변경

### ⚠️ 위험도
**Low** - 에러 처리 개선만 포함

### 🔄 롤백 방법
1. `KakaoCallback.js`에서 중복 방지 로직 제거
2. `kakaoAuthService.js`에서 재시도 로직 제거

### 🧪 자동화된 테스트 (권장)
```javascript
describe('Kakao Login Stability', () => {
  test('should prevent duplicate execution', () => {
    // 중복 실행 방지 테스트
  });
  
  test('should handle network errors gracefully', () => {
    // 네트워크 에러 처리 테스트
  });
});
```

---

## 📝 PR #4: 폼 검증 재정비 (P1)

### 📝 PR 제목
`feat: react-hook-form + zod 기반 통합 폼 검증 시스템 도입`

### 🎯 변화 범위
**프론트엔드 파일:**
- `frontend/src/schemas/validationSchemas.js` (신규)
- `frontend/src/components/common/FormField.js` (신규)
- `frontend/src/components/common/SelectField.js` (신규)
- `frontend/src/components/common/TextareaField.js` (신규)
- `frontend/src/components/pages/SignIn.js`
- `frontend/src/components/pages/SignUp.js`
- `frontend/package.json`

### 📊 예상 diff 규모
**L (Large)** - 약 300-400 라인 변경

### ⚠️ 위험도
**Medium** - 폼 동작 변경 가능성

### 🔄 롤백 방법
1. 새로운 컴포넌트 파일들 삭제
2. 기존 `useFormValidation` 훅으로 복원
3. `package.json`에서 새 의존성 제거

### 🧪 자동화된 테스트 (권장)
```javascript
describe('Form Validation', () => {
  test('should validate email format', () => {
    // 이메일 검증 테스트
  });
  
  test('should validate password strength', () => {
    // 비밀번호 강도 검증 테스트
  });
  
  test('should show consistent error messages', () => {
    // 일관된 에러 메시지 테스트
  });
});
```

---

## 🏠 PR #5: 홈 대시보드 로딩·에러 처리 (P1)

### 📝 PR 제목
`feat: React Query 도입 및 ErrorBoundary 적용으로 로딩/에러 상태 개선`

### 🎯 변화 범위
**프론트엔드 파일:**
- `frontend/src/providers/QueryProvider.js` (신규)
- `frontend/src/components/common/LoadingSkeleton.js` (신규)
- `frontend/src/components/pages/Home.js`
- `frontend/src/App.js`
- `frontend/package.json`

### 📊 예상 diff 규모
**M (Medium)** - 약 100-150 라인 변경

### ⚠️ 위험도
**Low** - UI 개선만 포함

### 🔄 롤백 방법
1. `QueryProvider` 제거
2. `Home.js`에서 `useQuery` 제거
3. 기존 `useEffect` 방식으로 복원

### 🧪 자동화된 테스트 (권장)
```javascript
describe('Home Dashboard', () => {
  test('should show loading skeleton', () => {
    // 로딩 스켈레톤 테스트
  });
  
  test('should handle API errors gracefully', () => {
    // API 에러 처리 테스트
  });
  
  test('should cache data properly', () => {
    // 데이터 캐싱 테스트
  });
});
```

---

## 🖼️ PR #6: 프로필 이미지 업로드 개선 (P2)

### 📝 PR 제목
`feat: 로컬 파일 업로드 시스템 및 자동 BMI 계산 기능 추가`

### 🎯 변화 범위
**백엔드 파일:**
- `backend/helthapp/src/main/java/com/crystal/helthapp/controller/UploadController.java` (신규)
- `backend/helthapp/src/main/java/com/crystal/helthapp/service/S3UploadService.java` (신규)
- `backend/helthapp/src/main/java/com/crystal/helthapp/config/WebConfig.java` (신규)
- `backend/helthapp/src/main/resources/application.properties`

**프론트엔드 파일:**
- `frontend/src/services/s3UploadService.js` (신규)
- `frontend/src/components/common/ImageUpload.js` (신규)
- `frontend/src/components/pages/Profile.js`

### 📊 예상 diff 규모
**L (Large)** - 약 400-500 라인 변경

### ⚠️ 위험도
**Medium** - 파일 업로드 기능 추가

### 🔄 롤백 방법
1. 업로드 관련 파일들 삭제
2. `Profile.js`에서 이미지 업로드 기능 제거
3. `application.properties`에서 업로드 설정 제거

### 🧪 자동화된 테스트 (권장)
```javascript
describe('Image Upload', () => {
  test('should upload image successfully', () => {
    // 이미지 업로드 테스트
  });
  
  test('should validate file type and size', () => {
    // 파일 검증 테스트
  });
  
  test('should calculate BMI automatically', () => {
    // BMI 자동 계산 테스트
  });
});
```

---

## 📊 PR 실행 순서 및 일정

### Week 1: 보안 강화 (P0)
- **Day 1-2**: PR #1 (인증/세션 보안)
- **Day 3**: PR #2 (Token Refresh)
- **Day 4-5**: PR #3 (카카오 로그인 안정화)

### Week 2: UX 개선 (P1)
- **Day 1-3**: PR #4 (폼 검증 재정비)
- **Day 4-5**: PR #5 (홈 대시보드 개선)

### Week 3: 기능 추가 (P2)
- **Day 1-5**: PR #6 (프로필 이미지 업로드)

---

## 🎯 각 PR별 성공 기준

### PR #1 성공 기준
- [ ] 로그인 시 httpOnly 쿠키 설정 확인
- [ ] 기존 localStorage 토큰 마이그레이션 동작
- [ ] Refresh Token 자동 갱신 동작
- [ ] 로그아웃 시 쿠키 삭제 확인

### PR #2 성공 기준
- [ ] 동시 401 요청 시 단일 refresh 발생
- [ ] 대기 중인 요청들이 새 토큰으로 재시도
- [ ] Refresh 실패 시 적절한 에러 처리

### PR #3 성공 기준
- [ ] 네트워크 에러 시 재시도 로직 동작
- [ ] 중복 클릭 시 중복 요청 방지
- [ ] 사용자 친화적 에러 메시지 표시

### PR #4 성공 기준
- [ ] 모든 폼에서 일관된 검증 규칙 적용
- [ ] 실시간 검증 피드백 제공
- [ ] 서버측과 동일한 검증 규칙

### PR #5 성공 기준
- [ ] API 호출 시 로딩 스켈레톤 표시
- [ ] API 실패 시 에러 UI 표시
- [ ] 데이터 캐싱으로 성능 향상

### PR #6 성공 기준
- [ ] 이미지 업로드 및 미리보기 동작
- [ ] 키/몸무게 변경 시 BMI 자동 계산
- [ ] 파일 타입 및 크기 검증 동작

---

## 🔍 리스크 관리

### 공통 리스크
1. **의존성 충돌**: 새 라이브러리 도입 시 기존 의존성과 충돌 가능성
2. **브라우저 호환성**: httpOnly 쿠키 지원 브라우저 확인 필요
3. **사용자 세션**: 기존 로그인 사용자 세션 영향 최소화

### 완화 방안
1. **단계적 배포**: 각 PR을 순차적으로 배포하여 문제 조기 발견
2. **롤백 계획**: 각 PR별 상세한 롤백 절차 준비
3. **모니터링**: 배포 후 사용자 세션 및 에러 로그 모니터링
4. **테스트**: 각 PR별 자동화된 테스트 작성 및 실행
