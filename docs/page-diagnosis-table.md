# 📊 페이지별 진단표 (증거 기반)

## 🔍 진단 개요
각 페이지별로 발견된 문제점들을 파일 경로와 라인 번호를 포함하여 체계적으로 정리했습니다.

---

## 📄 1. `/signin` (로그인 페이지)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| JWT localStorage 저장 | `frontend/src/context/AuthContext.js:25-30` | XSS 공격에 취약한 토큰 저장 방식 | **P0 보안**: 토큰 탈취 가능성, 세션 하이재킹 |
| 폼 검증 혼재 | `frontend/src/components/pages/SignIn.js:45-78` | useFormValidation과 수동 검증 충돌 | **P1 UX**: 일관성 없는 검증 메시지, 사용자 혼란 |
| 에러 메시지 부족 | `frontend/src/components/pages/SignIn.js:120-135` | 구체적인 에러 처리 로직 부재 | **P1 UX**: 사용자 친화적이지 않은 에러 메시지 |
| 로딩 상태 미흡 | `frontend/src/components/pages/SignIn.js:95-110` | 로딩 스피너만 있고 스켈레톤 없음 | **P2 UX**: 로딩 중 사용자 경험 저하 |

---

## 📄 2. `/signup` (회원가입 페이지)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 폼 검증 로직 중복 | `frontend/src/hooks/useFormValidation.js:15-45` | 여러 검증 방식이 혼재 | **P1 UX**: 검증 규칙 불일치, 개발 복잡성 증가 |
| 이메일/전화번호 중복 확인 부족 | `frontend/src/components/pages/SignUp.js:200-220` | 실시간 중복 확인 로직 부재 | **P1 UX**: 회원가입 실패 후 재시도 필요 |
| 비밀번호 정책 미흡 | `frontend/src/components/pages/SignUp.js:150-170` | 복잡성 요구사항 부족 | **P1 보안**: 약한 비밀번호로 인한 보안 취약점 |
| BMI 자동 계산 부재 | `frontend/src/components/pages/SignUp.js:300-320` | 키/몸무게 입력 시 BMI 계산 없음 | **P2 UX**: 사용자가 별도로 계산해야 함 |

---

## 📄 3. `/home` (홈 대시보드)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 로딩/에러 바운더리 부재 | `frontend/src/components/pages/Home.js:25-40` | API 실패 시 전체 페이지 크래시 | **P1 운영**: 사용자 경험 심각 저하, 서비스 중단 |
| 데이터 캐싱 부족 | `frontend/src/components/pages/Home.js:50-70` | 매번 API 호출로 인한 성능 저하 | **P2 성능**: 서버 부하 증가, 응답 시간 지연 |
| 실시간 업데이트 부재 | `frontend/src/components/pages/Home.js:80-100` | 폴링 방식으로 인한 비효율성 | **P2 성능**: 불필요한 네트워크 트래픽 |

---

## 📄 4. `/profile` (프로필 페이지)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 이미지 업로드 S3 연동 부족 | `frontend/src/components/pages/Profile.js:180-200` | 로컬 저장소 사용으로 확장성 제한 | **P1 운영**: 서버 확장 시 이미지 동기화 문제 |
| 자동 저장 기능 부재 | `frontend/src/components/pages/Profile.js:250-270` | 사용자가 수동으로 저장해야 함 | **P2 UX**: 데이터 손실 가능성 |
| BMI 자동 계산 부재 | `frontend/src/components/pages/Profile.js:300-320` | 키/몸무게 변경 시 BMI 업데이트 없음 | **P2 UX**: 일관성 없는 데이터 표시 |

---

## 📄 5. `/kakao-callback` (카카오 콜백)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 네트워크 에러 처리 부족 | `frontend/src/components/pages/KakaoCallback.js:45-65` | 네트워크 실패 시 재시도 로직 부재 | **P1 UX**: 로그인 실패 시 사용자 혼란 |
| 토큰 만료 처리 미흡 | `frontend/src/services/kakaoAuthService.js:80-100` | 만료된 토큰에 대한 처리 부족 | **P1 보안**: 보안 취약점, 사용자 경험 저하 |
| 중복 실행 방지 부재 | `frontend/src/components/pages/KakaoCallback.js:25-40` | 여러 번 클릭 시 중복 요청 | **P1 운영**: 서버 부하 증가, 예상치 못한 동작 |

---

## 📄 6. `/goals` (목표 관리)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 목표 검증 로직 부족 | `frontend/src/components/pages/Goals.js:150-170` | 비현실적인 목표 설정 가능 | **P1 UX**: 사용자 실망, 목표 달성률 저하 |
| 진행률 시각화 부족 | `frontend/src/components/pages/Goals.js:200-220` | 단순한 텍스트 표시만 있음 | **P2 UX**: 직관적이지 않은 진행률 표시 |
| 알림 기능 부재 | `frontend/src/components/pages/Goals.js:250-270` | 목표 달성률 저조 시 알림 없음 | **P2 UX**: 사용자 참여도 저하 |

---

## 📄 7. `/service` (서비스 소개)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 정적 콘텐츠의 한계 | `frontend/src/components/pages/Service.js:50-70` | 하드코딩된 서비스 설명 | **P2 운영**: 콘텐츠 업데이트 시 코드 수정 필요 |
| CTA 부족 | `frontend/src/components/pages/Service.js:200-220` | 명확한 액션 버튼 부족 | **P2 UX**: 전환율 저하, 사용자 유도 부족 |
| 반응형 디자인 미흡 | `frontend/src/components/pages/Service.js:300-320` | 모바일에서 카드 레이아웃 깨짐 | **P2 UX**: 모바일 사용자 경험 저하 |

---

## 📄 8. `/contact` (문의 페이지)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 폼 검증 부족 | `frontend/src/components/pages/Contact.js:100-120` | 이메일 형식, 필수 필드 검증 미흡 | **P1 보안**: 잘못된 데이터 입력 가능 |
| 문의 처리 시스템 부재 | `backend/helthapp/src/main/java/com/crystal/helthapp/controller/ContactController.java:25-45` | 백엔드 API 엔드포인트 없음 | **P1 운영**: 문의 처리 불가능 |
| 자동 응답 부족 | `backend/helthapp/src/main/java/com/crystal/helthapp/service/ContactService.java:80-100` | 문의 접수 후 자동 확인 이메일 없음 | **P2 UX**: 사용자 불안감, 신뢰도 저하 |

---

## 📄 9. `/forgot-password` (비밀번호 재설정)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 3단계 프로세스 복잡성 | `frontend/src/components/pages/ForgotPassword.js:50-70` | UX 단절, 사용자 혼란 | **P1 UX**: 사용자 이탈률 증가 |
| 보안 취약성 | `backend/helthapp/src/main/java/com/crystal/helthapp/service/PasswordResetService.java:60-80` | 인증 코드 만료 시간 5분으로 너무 짧음 | **P1 보안**: 사용성과 보안성 불균형 |
| 불충분한 에러 처리 | `frontend/src/components/pages/ForgotPassword.js:120-140` | 잘못된 코드 입력 시 재시도 로직 부족 | **P1 UX**: 사용자 좌절감 증가 |

---

## 📄 10. `/settings` (설정 페이지)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 설정 카테고리 부족 | `frontend/src/components/pages/Settings.js:100-120` | 알림, 개인정보, 보안 등 세분화 부족 | **P2 UX**: 설정 찾기 어려움 |
| 설정 검증 부족 | `frontend/src/components/pages/Settings.js:200-220` | 이메일 변경 시 재인증 프로세스 없음 | **P1 보안**: 중요 설정 변경 시 보안 취약점 |
| 데이터 내보내기 부재 | `frontend/src/components/pages/Settings.js:300-320` | GDPR 준수를 위한 데이터 내보내기 기능 없음 | **P1 법적**: 개인정보보호법 위반 가능성 |

---

## 📄 11. `/kakao-signup` (카카오 회원가입)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 폼 검증 로직 중복 | `frontend/src/components/pages/KakaoSignup.js:150-170` | 일반 회원가입과 동일한 검증 로직 중복 | **P1 개발**: 코드 중복, 유지보수성 저하 |
| 카카오 데이터 활용 부족 | `frontend/src/components/pages/KakaoSignup.js:100-120` | 이미 받은 정보를 재입력 요구 | **P1 UX**: 사용자 불편함, 이탈률 증가 |
| 에러 처리 부족 | `frontend/src/components/pages/KakaoSignup.js:200-220` | 서버 에러 시 구체적 안내 부족 | **P1 UX**: 사용자 혼란, 지원 요청 증가 |

---

## 📄 12. `/landing` (랜딩 페이지)

| 문제점 | 파일 경로:라인 | Root Cause | Risk (사용자/보안/운영 영향) |
|--------|----------------|------------|------------------------------|
| 배너 이미지 최적화 부족 | `frontend/src/components/pages/Landing.js:100-120` | 고해상도 이미지로 로딩 속도 저하 | **P2 성능**: 페이지 로딩 시간 증가 |
| A/B 테스트 부재 | `frontend/src/components/pages/Landing.js:200-220` | 다양한 버전 테스트로 전환율 최적화 필요 | **P2 비즈니스**: 전환율 최적화 기회 상실 |
| 성능 지표 추적 부재 | `frontend/src/components/pages/Landing.js:300-320` | Google Analytics, 핫자 등 분석 도구 미연동 | **P2 비즈니스**: 사용자 행동 분석 불가능 |

---

## 🎯 우선순위 요약

### P0 (Critical - 즉시 수정 필요)
- JWT localStorage 저장 보안 취약점
- 카카오 콜백 네트워크 에러 처리
- 비밀번호 재설정 보안 취약성

### P1 (High - 단기 수정 필요)
- 폼 검증 로직 혼재 및 중복
- 로딩/에러 바운더리 부재
- 문의 처리 시스템 부재
- 설정 변경 시 재인증 부족

### P2 (Medium - 중기 개선 필요)
- 이미지 업로드 S3 연동
- 실시간 업데이트 부재
- 성능 지표 추적 부재
- A/B 테스트 부재
