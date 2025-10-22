# 시스템 아키텍처 개선안

## 📋 개요

현재 HelthApp의 아키텍처를 분석하고 보안, 성능, 확장성을 고려한 개선안을 제시합니다.

## 🎯 목표

1. **보안 강화**: JWT → httpOnly Cookie 마이그레이션
2. **성능 최적화**: 캐싱, CDN, 데이터베이스 최적화
3. **확장성 향상**: 마이크로서비스 준비, 모니터링 강화
4. **사용자 경험 개선**: 실시간 동기화, 오프라인 지원

## 🔧 현재 아키텍처 분석

### 문제점
- JWT 토큰이 localStorage에 저장 (XSS 취약)
- 단일 서버 구조 (확장성 제한)
- H2 인메모리 DB (데이터 영속성 부족)
- 실시간 기능 부재
- 모니터링 시스템 부재

## 🚀 권장 아키텍처 변경

### 1. 인증 시스템 개선

#### 현재: JWT + localStorage
```
Frontend → localStorage → API 요청
```

#### 개선: httpOnly Cookie + Refresh Token
```
Frontend → httpOnly Cookie → API 요청
                ↓
        Refresh Token (Redis)
```

**구현 계획:**
- Access Token: 15분 만료, httpOnly Cookie
- Refresh Token: 14일 만료, Redis 저장
- 자동 갱신 메커니즘 구현

### 2. 세션/캐시 시스템

#### Redis 도입
```
Application Server ← Redis Cache ← Database
```

**캐시 전략:**
- 사용자 세션: Refresh Token 검증
- 건강 데이터: 5분 TTL
- 사용자 프로필: 30분 TTL
- API 응답: 1분 TTL

### 3. 이미지 저장소

#### 현재: 로컬 파일 시스템
#### 개선: S3 + CloudFront CDN

```
Frontend → S3 (이미지 저장) → CloudFront (CDN)
```

**구현 계획:**
- S3 버킷 생성 및 권한 설정
- CloudFront CDN 설정
- 이미지 리사이징 및 최적화
- WebP 형식 지원

### 4. 실시간 기능

#### WebSocket 또는 Server-Sent Events
```
Frontend ← WebSocket ← Backend ← Database
```

**사용 사례:**
- 실시간 건강 데이터 동기화
- 알림 시스템
- 채팅 기능 (향후)

### 5. 데이터베이스 마이그레이션

#### H2 → PostgreSQL
```
H2 (개발) → PostgreSQL (운영)
```

**마이그레이션 계획:**
- Flyway를 통한 스키마 버전 관리
- 데이터 마이그레이션 스크립트
- 백업 및 복구 전략

### 6. 모니터링 시스템

#### APM + 로그 집계
```
Application → Elastic APM → Kibana
     ↓
Application Logs → ELK Stack
```

**모니터링 항목:**
- API 응답 시간
- 에러율
- 데이터베이스 성능
- 사용자 활동 추적

## 📊 아키텍처 다이어그램

```mermaid
graph TB
    subgraph "Frontend"
        A[React App]
        B[PWA]
    end
    
    subgraph "CDN"
        C[CloudFront]
    end
    
    subgraph "Load Balancer"
        D[ALB/NLB]
    end
    
    subgraph "Application Layer"
        E[Spring Boot App 1]
        F[Spring Boot App 2]
        G[Spring Boot App N]
    end
    
    subgraph "Cache Layer"
        H[Redis Cluster]
    end
    
    subgraph "Database Layer"
        I[PostgreSQL Primary]
        J[PostgreSQL Replica]
    end
    
    subgraph "Storage"
        K[S3 Bucket]
    end
    
    subgraph "Monitoring"
        L[Elastic APM]
        M[ELK Stack]
    end
    
    A --> C
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    E --> H
    F --> H
    G --> H
    E --> I
    F --> I
    G --> I
    I --> J
    E --> K
    F --> K
    G --> K
    E --> L
    F --> L
    G --> L
    E --> M
    F --> M
    G --> M
```

## 🔄 마이그레이션 로드맵

### Phase 1: 보안 강화 (1-2주)
- [x] JWT → httpOnly Cookie 마이그레이션
- [x] Refresh Token 구현
- [ ] Redis 세션 저장소 도입

### Phase 2: 성능 최적화 (2-3주)
- [ ] PostgreSQL 마이그레이션
- [ ] Redis 캐싱 구현
- [ ] CDN 설정

### Phase 3: 실시간 기능 (3-4주)
- [ ] WebSocket 구현
- [ ] 실시간 알림 시스템
- [ ] 데이터 동기화

### Phase 4: 모니터링 (1-2주)
- [ ] APM 도입
- [ ] 로그 집계 시스템
- [ ] 알림 규칙 설정

## 📈 예상 효과

### 보안
- XSS 공격 방지 (httpOnly Cookie)
- CSRF 공격 방지 (SameSite Cookie)
- 토큰 탈취 위험 감소

### 성능
- API 응답 시간 50% 단축 (캐싱)
- 이미지 로딩 시간 70% 단축 (CDN)
- 데이터베이스 부하 60% 감소

### 확장성
- 수평적 확장 가능
- 마이크로서비스 전환 준비
- 실시간 기능 지원

## 💰 비용 추정

### AWS 서비스 (월)
- EC2 (t3.medium x2): $60
- RDS PostgreSQL: $50
- ElastiCache Redis: $30
- S3 + CloudFront: $20
- **총 예상 비용: $160/월**

### 모니터링 도구
- Elastic APM: $95/월
- **총 운영 비용: $255/월**

## 🎯 성공 지표

### 기술적 지표
- API 응답 시간 < 200ms
- 에러율 < 0.1%
- 가용성 > 99.9%

### 비즈니스 지표
- 사용자 만족도 향상
- 시스템 안정성 증대
- 개발 생산성 향상
