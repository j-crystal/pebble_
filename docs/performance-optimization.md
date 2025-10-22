# 성능 최적화 체크리스트

## 🎯 개요

HelthApp의 성능을 최적화하기 위한 체계적인 체크리스트입니다. 우선순위별로 분류하여 단계적으로 적용할 수 있습니다.

## 📊 우선순위 분류

- **P0 (Critical)**: 즉시 적용 필요, 사용자 경험에 직접적 영향
- **P1 (High)**: 1-2주 내 적용, 성능 향상에 큰 효과
- **P2 (Medium)**: 1개월 내 적용, 장기적 성능 개선
- **P3 (Low)**: 향후 고려, 마이너한 최적화

## 🚀 프론트엔드 최적화

### P0 (Critical) - 즉시 적용

#### 1. 코드 스플리팅
- [ ] **React.lazy() 도입**
  ```javascript
  const Home = React.lazy(() => import('./pages/Home'));
  const Profile = React.lazy(() => import('./pages/Profile'));
  ```
  - **예상 효과**: 초기 번들 크기 40% 감소
  - **파일**: `App.js`, 각 페이지 컴포넌트

#### 2. 이미지 최적화
- [ ] **WebP 형식 지원**
  ```javascript
  const getOptimizedImageUrl = (url) => {
    const supportsWebP = document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
    return supportsWebP ? url.replace(/\.(jpg|jpeg|png)$/i, '.webp') : url;
  };
  ```
  - **예상 효과**: 이미지 크기 30% 감소
  - **파일**: `ImageUpload.js`, `Profile.js`

#### 3. 메모이제이션
- [ ] **useMemo/useCallback 적용**
  ```javascript
  const memoizedValue = useMemo(() => {
    return expensiveCalculation(data);
  }, [data]);
  
  const memoizedCallback = useCallback(() => {
    doSomething(a, b);
  }, [a, b]);
  ```
  - **예상 효과**: 불필요한 리렌더링 50% 감소
  - **파일**: `Home.js`, `Profile.js`, `SignUp.js`

### P1 (High) - 1-2주 내 적용

#### 4. Critical CSS
- [ ] **인라인 Critical CSS**
  ```html
  <style>
    /* Above-the-fold styles */
    .header, .main-content { /* critical styles */ }
  </style>
  ```
  - **예상 효과**: First Contentful Paint 20% 개선
  - **파일**: `public/index.html`

#### 5. 서비스 워커 (PWA)
- [ ] **오프라인 지원**
  ```javascript
  // sw.js
  self.addEventListener('fetch', (event) => {
    event.respondWith(
      caches.match(event.request)
        .then(response => response || fetch(event.request))
    );
  });
  ```
  - **예상 효과**: 오프라인 사용 가능, 재방문 시 즉시 로드
  - **파일**: `public/sw.js`, `src/registerSW.js`

#### 6. 디바운싱
- [ ] **입력 필드 디바운싱**
  ```javascript
  const debouncedSearch = useCallback(
    debounce((value) => {
      performSearch(value);
    }, 300),
    []
  );
  ```
  - **예상 효과**: API 호출 70% 감소
  - **파일**: `SignUp.js` (이메일/전화번호 중복 확인)

### P2 (Medium) - 1개월 내 적용

#### 7. 가상화 (Virtualization)
- [ ] **대용량 리스트 가상화**
  ```javascript
  import { FixedSizeList as List } from 'react-window';
  
  const VirtualizedList = ({ items }) => (
    <List
      height={600}
      itemCount={items.length}
      itemSize={50}
      itemData={items}
    >
      {({ index, style, data }) => (
        <div style={style}>
          {data[index].name}
        </div>
      )}
    </List>
  );
  ```
  - **예상 효과**: 대용량 데이터 렌더링 성능 향상
  - **파일**: 건강 데이터 리스트 컴포넌트

#### 8. 프리로딩
- [ ] **중요 리소스 프리로딩**
  ```html
  <link rel="preload" href="/fonts/main.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="prefetch" href="/api/health-data">
  ```
  - **예상 효과**: 중요한 리소스 우선 로드
  - **파일**: `public/index.html`

## 🗄️ 백엔드 최적화

### P0 (Critical) - 즉시 적용

#### 1. 데이터베이스 인덱스
- [ ] **핵심 쿼리 인덱스 추가**
  ```sql
  -- 사용자 이메일 인덱스
  CREATE INDEX idx_users_email ON users(email);
  
  -- 건강 데이터 날짜 인덱스
  CREATE INDEX idx_health_data_user_date ON health_data(user_id, created_at);
  
  -- 목표 데이터 사용자 인덱스
  CREATE INDEX idx_goals_user_id ON goals(user_id);
  ```
  - **예상 효과**: 쿼리 성능 80% 향상
  - **파일**: `src/main/resources/db/migration/`

#### 2. Connection Pool 최적화
- [ ] **HikariCP 설정**
  ```properties
  spring.datasource.hikari.maximum-pool-size=20
  spring.datasource.hikari.minimum-idle=5
  spring.datasource.hikari.connection-timeout=30000
  spring.datasource.hikari.idle-timeout=600000
  spring.datasource.hikari.max-lifetime=1800000
  ```
  - **예상 효과**: DB 연결 오버헤드 60% 감소
  - **파일**: `application.properties`

#### 3. JPA N+1 문제 해결
- [ ] **Fetch Join 적용**
  ```java
  @Query("SELECT u FROM User u JOIN FETCH u.healthData WHERE u.id = :userId")
  User findUserWithHealthData(@Param("userId") Long userId);
  ```
  - **예상 효과**: 쿼리 수 90% 감소
  - **파일**: Repository 클래스들

### P1 (High) - 1-2주 내 적용

#### 4. Redis 캐싱
- [ ] **자주 조회되는 데이터 캐싱**
  ```java
  @Cacheable(value = "userProfile", key = "#userId")
  public UserProfile getUserProfile(Long userId) {
      return userRepository.findById(userId);
  }
  ```
  - **예상 효과**: DB 부하 70% 감소
  - **파일**: Service 클래스들

#### 5. 응답 압축
- [ ] **Gzip 압축 활성화**
  ```properties
  server.compression.enabled=true
  server.compression.mime-types=text/html,text/xml,text/plain,text/css,text/javascript,application/javascript,application/json
  server.compression.min-response-size=1024
  ```
  - **예상 효과**: 네트워크 전송량 60% 감소
  - **파일**: `application.properties`

#### 6. 비동기 처리
- [ ] **@Async 메서드 도입**
  ```java
  @Async
  public CompletableFuture<Void> sendEmailAsync(String email, String content) {
      // 이메일 발송 로직
      return CompletableFuture.completedFuture(null);
  }
  ```
  - **예상 효과**: API 응답 시간 40% 단축
  - **파일**: EmailService, NotificationService

### P2 (Medium) - 1개월 내 적용

#### 7. 쿼리 최적화
- [ ] **복잡한 쿼리 최적화**
  ```java
  // Before: 여러 번의 쿼리
  List<User> users = userRepository.findAll();
  for (User user : users) {
      List<HealthData> healthData = healthDataRepository.findByUserId(user.getId());
  }
  
  // After: 단일 쿼리
  @Query("SELECT u, h FROM User u LEFT JOIN u.healthData h WHERE u.createdAt >= :date")
  List<Object[]> findUsersWithHealthData(@Param("date") LocalDateTime date);
  ```
  - **예상 효과**: 쿼리 성능 50% 향상
  - **파일**: Repository 클래스들

#### 8. 배치 처리
- [ ] **대용량 데이터 배치 처리**
  ```java
  @Scheduled(fixedRate = 3600000) // 1시간마다
  public void processHealthDataBatch() {
      // 배치 처리 로직
  }
  ```
  - **예상 효과**: 시스템 부하 분산
  - **파일**: BatchService

## 🌐 운영 최적화

### P1 (High) - 1-2주 내 적용

#### 1. CDN 설정
- [ ] **정적 파일 CDN 배포**
  ```javascript
  // 이미지 URL을 CDN으로 변경
  const CDN_BASE_URL = 'https://d1234567890.cloudfront.net';
  const getImageUrl = (path) => `${CDN_BASE_URL}/${path}`;
  ```
  - **예상 효과**: 정적 파일 로딩 시간 70% 단축
  - **파일**: 이미지 관련 컴포넌트들

#### 2. 캐시 TTL 정책
- [ ] **적절한 캐시 TTL 설정**
  ```java
  // 건강 데이터: 5분
  @Cacheable(value = "healthData", key = "#userId + '_' + #date")
  public HealthData getHealthData(Long userId, LocalDate date) { }
  
  // 사용자 프로필: 30분
  @Cacheable(value = "userProfile", key = "#userId")
  public UserProfile getUserProfile(Long userId) { }
  ```
  - **예상 효과**: 캐시 히트율 80% 달성
  - **파일**: Service 클래스들

#### 3. Rate Limiting
- [ ] **API 호출 제한**
  ```java
  @RateLimiter(name = "api", fallbackMethod = "fallbackMethod")
  public ResponseEntity<String> apiMethod() {
      return ResponseEntity.ok("Success");
  }
  ```
  - **예상 효과**: 서버 부하 제어, DDoS 방지
  - **파일**: Controller 클래스들

### P2 (Medium) - 1개월 내 적용

#### 4. 모니터링 및 알림
- [ ] **성능 모니터링 설정**
  ```java
  @Timed(name = "api.response.time", description = "API response time")
  public ResponseEntity<String> apiMethod() {
      return ResponseEntity.ok("Success");
  }
  ```
  - **예상 효과**: 성능 이슈 조기 발견
  - **파일**: 모든 Controller, Service

#### 5. 로그 최적화
- [ ] **구조화된 로깅**
  ```java
  log.info("User login attempt: userId={}, ip={}, userAgent={}", 
           userId, ip, userAgent);
  ```
  - **예상 효과**: 로그 분석 효율성 향상
  - **파일**: 모든 클래스

## 📊 성능 측정 지표

### 프론트엔드 지표
- **First Contentful Paint (FCP)**: < 1.5초
- **Largest Contentful Paint (LCP)**: < 2.5초
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms

### 백엔드 지표
- **API 응답 시간**: < 200ms (95th percentile)
- **데이터베이스 쿼리 시간**: < 50ms
- **에러율**: < 0.1%
- **가용성**: > 99.9%

### 네트워크 지표
- **번들 크기**: < 500KB (gzipped)
- **이미지 최적화**: WebP 형식 사용
- **캐시 히트율**: > 80%

## 🎯 적용 순서

### Week 1-2: Critical 최적화
1. 코드 스플리팅
2. 데이터베이스 인덱스
3. Connection Pool 최적화
4. 메모이제이션

### Week 3-4: High 우선순위
1. Redis 캐싱
2. 이미지 최적화
3. 응답 압축
4. CDN 설정

### Month 2: Medium 우선순위
1. 가상화
2. 배치 처리
3. 모니터링 설정
4. 로그 최적화

## 📈 예상 성능 개선 효과

### 로딩 시간
- **초기 로딩**: 3초 → 1.5초 (50% 개선)
- **페이지 전환**: 1초 → 0.3초 (70% 개선)
- **이미지 로딩**: 2초 → 0.6초 (70% 개선)

### 서버 성능
- **API 응답**: 500ms → 150ms (70% 개선)
- **DB 쿼리**: 200ms → 30ms (85% 개선)
- **동시 사용자**: 100 → 1000 (10배 향상)

### 사용자 경험
- **반응성**: 즉시 반응
- **안정성**: 99.9% 가용성
- **확장성**: 수평적 확장 가능
