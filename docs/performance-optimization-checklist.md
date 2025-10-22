# ⚡ 성능 최적화 체크리스트

## 📋 개요
HelthApp의 성능을 단계적으로 최적화하기 위한 우선순위별 체크리스트입니다.

---

## 🔥 P0 (Critical) - 즉시 적용 필요

### 프론트엔드 최적화

#### 1. 코드 스플리팅
- [ ] **React.lazy 도입**
  - 파일: `frontend/src/App.js`
  - 라인: 15-25
  - 작업: 라우트별 코드 분할
  - 예상 효과: 초기 로딩 시간 40% 단축

- [ ] **Suspense 경계 설정**
  - 파일: `frontend/src/App.js`
  - 라인: 30-40
  - 작업: 로딩 폴백 컴포넌트 추가
  - 예상 효과: 사용자 경험 향상

#### 2. 이미지 최적화
- [ ] **WebP 형식 지원**
  - 파일: `frontend/src/components/common/ImageUpload.js`
  - 라인: 80-100
  - 작업: WebP 변환 로직 추가
  - 예상 효과: 이미지 크기 30% 감소

- [ ] **Lazy Loading 구현**
  - 파일: `frontend/src/components/pages/Profile.js`
  - 라인: 200-220
  - 작업: `loading="lazy"` 속성 추가
  - 예상 효과: 초기 로딩 시간 20% 단축

#### 3. Critical CSS
- [ ] **인라인 CSS 추출**
  - 파일: `frontend/public/index.html`
  - 라인: 10-20
  - 작업: Above-the-fold CSS 인라인화
  - 예상 효과: First Paint 시간 15% 단축

### 백엔드 최적화

#### 4. 데이터베이스 인덱스
- [ ] **사용자 테이블 인덱스**
  - 파일: `backend/helthapp/src/main/resources/db/migration/V2__Add_User_Indexes.sql`
  - 작업: email, phone 컬럼 인덱스 추가
  - 예상 효과: 로그인 쿼리 50% 단축

- [ ] **목표 테이블 인덱스**
  - 파일: `backend/helthapp/src/main/resources/db/migration/V3__Add_Goal_Indexes.sql`
  - 작업: user_id, status, target_date 인덱스 추가
  - 예상 효과: 목표 조회 60% 단축

#### 5. 쿼리 최적화
- [ ] **N+1 문제 해결**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/repository/GoalRepository.java`
  - 라인: 45-65
  - 작업: `@EntityGraph` 또는 `fetch join` 적용
  - 예상 효과: API 응답 시간 40% 단축

- [ ] **페이징 최적화**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/service/GoalService.java`
  - 라인: 80-100
  - 작업: 커서 기반 페이징 구현
  - 예상 효과: 대용량 데이터 처리 성능 향상

---

## 🚀 P1 (High) - 단기 적용 필요

### 프론트엔드 최적화

#### 6. Memoization
- [ ] **React.memo 적용**
  - 파일: `frontend/src/components/pages/Goals.js`
  - 라인: 150-170
  - 작업: 목표 카드 컴포넌트 메모이제이션
  - 예상 효과: 불필요한 리렌더링 30% 감소

- [ ] **useMemo/useCallback 적용**
  - 파일: `frontend/src/components/pages/Home.js`
  - 라인: 50-70
  - 작업: 계산 비용이 높은 값들 메모이제이션
  - 예상 효과: 렌더링 성능 25% 향상

#### 7. 번들 최적화
- [ ] **Tree Shaking**
  - 파일: `frontend/package.json`
  - 라인: 20-30
  - 작업: 사용하지 않는 라이브러리 제거
  - 예상 효과: 번들 크기 20% 감소

- [ ] **Dynamic Import**
  - 파일: `frontend/src/services/kakaoAuthService.js`
  - 라인: 1-10
  - 작업: 카카오 SDK 동적 로딩
  - 예상 효과: 초기 번들 크기 15% 감소

#### 8. 상태 관리 최적화
- [ ] **React Query 캐싱**
  - 파일: `frontend/src/providers/QueryProvider.js`
  - 라인: 10-20
  - 작업: 캐시 TTL 및 staleTime 최적화
  - 예상 효과: API 호출 50% 감소

### 백엔드 최적화

#### 9. 연결 풀 최적화
- [ ] **HikariCP 설정**
  - 파일: `backend/helthapp/src/main/resources/application.properties`
  - 라인: 50-70
  - 작업: 커넥션 풀 크기 및 타임아웃 최적화
  - 예상 효과: DB 연결 성능 30% 향상

- [ ] **JPA 최적화**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/entity/User.java`
  - 라인: 30-50
  - 작업: `@BatchSize`, `@Fetch` 최적화
  - 예상 효과: N+1 문제 해결

#### 10. 응답 압축
- [ ] **Gzip 압축**
  - 파일: `backend/helthapp/src/main/resources/application.properties`
  - 라인: 80-90
  - 작업: `server.compression.enabled=true` 설정
  - 예상 효과: 네트워크 전송량 60% 감소

---

## 📈 P2 (Medium) - 중기 적용 필요

### 프론트엔드 최적화

#### 11. Service Worker
- [ ] **PWA 구현**
  - 파일: `frontend/public/sw.js` (신규)
  - 작업: 오프라인 캐싱 및 백그라운드 동기화
  - 예상 효과: 오프라인 사용성 향상

- [ ] **캐시 전략**
  - 파일: `frontend/public/sw.js`
  - 작업: Cache First, Network First 전략 구현
  - 예상 효과: 로딩 시간 70% 단축

#### 12. 가상화
- [ ] **목록 가상화**
  - 파일: `frontend/src/components/pages/Goals.js`
  - 라인: 200-250
  - 작업: react-window 도입
  - 예상 효과: 대용량 목록 렌더링 성능 향상

#### 13. 디바운싱/스로틀링
- [ ] **검색 입력 최적화**
  - 파일: `frontend/src/components/pages/Contact.js`
  - 라인: 100-120
  - 작업: 검색 입력 디바운싱 구현
  - 예상 효과: API 호출 80% 감소

### 백엔드 최적화

#### 14. 캐싱 전략
- [ ] **Redis 캐싱**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/service/GoalService.java`
  - 라인: 120-140
  - 작업: 자주 조회되는 데이터 캐싱
  - 예상 효과: DB 부하 50% 감소

- [ ] **HTTP 캐싱**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/controller/GoalController.java`
  - 라인: 30-50
  - 작업: Cache-Control 헤더 설정
  - 예상 효과: 정적 리소스 로딩 40% 단축

#### 15. 비동기 처리
- [ ] **이메일 발송 비동기화**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/service/PasswordResetService.java`
  - 라인: 80-100
  - 작업: @Async 어노테이션 적용
  - 예상 효과: API 응답 시간 30% 단축

---

## 🌐 P3 (Low) - 장기 적용 필요

### 운영 최적화

#### 16. CDN 도입
- [ ] **CloudFront 설정**
  - 파일: AWS CloudFront 콘솔
  - 작업: 정적 리소스 CDN 배포
  - 예상 효과: 전 세계 로딩 시간 50% 단축

- [ ] **이미지 CDN**
  - 파일: AWS S3 + CloudFront
  - 작업: 이미지 최적화 및 CDN 배포
  - 예상 효과: 이미지 로딩 70% 단축

#### 17. 모니터링
- [ ] **성능 모니터링**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/config/MonitoringConfig.java`
  - 작업: Micrometer + Prometheus 설정
  - 예상 효과: 성능 병목 지점 파악

- [ ] **에러 추적**
  - 파일: `frontend/src/utils/errorTracking.js`
  - 작업: Sentry 연동
  - 예상 효과: 에러 조기 발견 및 해결

#### 18. 보안 최적화
- [ ] **Rate Limiting**
  - 파일: `backend/helthapp/src/main/java/com/crystal/helthapp/config/SecurityConfig.java`
  - 작업: API 호출 제한 설정
  - 예상 효과: DDoS 공격 방지

---

## 📊 성능 측정 지표

### Core Web Vitals
- [ ] **LCP (Largest Contentful Paint)**
  - 목표: < 2.5초
  - 현재: 측정 필요
  - 개선 후: < 1.5초

- [ ] **FID (First Input Delay)**
  - 목표: < 100ms
  - 현재: 측정 필요
  - 개선 후: < 50ms

- [ ] **CLS (Cumulative Layout Shift)**
  - 목표: < 0.1
  - 현재: 측정 필요
  - 개선 후: < 0.05

### API 성능
- [ ] **응답 시간**
  - 목표: < 200ms
  - 현재: 측정 필요
  - 개선 후: < 100ms

- [ ] **처리량 (TPS)**
  - 목표: > 1000 TPS
  - 현재: 측정 필요
  - 개선 후: > 2000 TPS

### 리소스 사용량
- [ ] **메모리 사용량**
  - 목표: < 512MB
  - 현재: 측정 필요
  - 개선 후: < 256MB

- [ ] **CPU 사용률**
  - 목표: < 70%
  - 현재: 측정 필요
  - 개선 후: < 50%

---

## 🎯 우선순위별 실행 계획

### Week 1-2: P0 항목
1. 코드 스플리팅 구현
2. 이미지 최적화 적용
3. 데이터베이스 인덱스 추가
4. 쿼리 최적화

### Week 3-4: P1 항목
1. Memoization 적용
2. 번들 최적화
3. 연결 풀 최적화
4. 응답 압축 설정

### Week 5-8: P2 항목
1. Service Worker 구현
2. Redis 캐싱 도입
3. 비동기 처리 최적화
4. HTTP 캐싱 설정

### Week 9-12: P3 항목
1. CDN 도입
2. 모니터링 시스템 구축
3. 보안 최적화
4. 성능 측정 및 튜닝

---

## 🔍 성능 측정 도구

### 프론트엔드
- [ ] **Lighthouse**: Core Web Vitals 측정
- [ ] **React DevTools Profiler**: 컴포넌트 성능 분석
- [ ] **Bundle Analyzer**: 번들 크기 분석
- [ ] **WebPageTest**: 실제 사용자 환경 테스트

### 백엔드
- [ ] **JProfiler**: JVM 성능 프로파일링
- [ ] **Micrometer**: 애플리케이션 메트릭 수집
- [ ] **Prometheus + Grafana**: 모니터링 대시보드
- [ ] **JMeter**: 부하 테스트

---

## 📈 예상 효과 요약

### 단기 효과 (P0 + P1)
- 초기 로딩 시간: 50% 단축
- API 응답 시간: 40% 단축
- 번들 크기: 30% 감소
- DB 쿼리 성능: 60% 향상

### 중기 효과 (P2)
- 캐시 히트율: 80% 달성
- 오프라인 사용성: 90% 향상
- 네트워크 사용량: 60% 감소
- 서버 부하: 50% 감소

### 장기 효과 (P3)
- 전 세계 로딩 시간: 70% 단축
- 시스템 가용성: 99.9% 달성
- 보안 강화: DDoS 방어
- 모니터링: 실시간 성능 추적

---

## 🚨 주의사항

### 성능 최적화 시 고려사항
1. **측정 우선**: 최적화 전후 성능 측정 필수
2. **점진적 적용**: 한 번에 하나씩 적용하여 효과 측정
3. **사용자 경험**: 성능 향상이 UX 저하로 이어지지 않도록 주의
4. **유지보수성**: 복잡한 최적화는 유지보수 비용 고려
5. **호환성**: 다양한 브라우저 및 디바이스 호환성 확인

### 롤백 계획
- 각 최적화 항목별 롤백 절차 준비
- 성능 저하 시 즉시 이전 상태로 복원
- A/B 테스트를 통한 점진적 적용
