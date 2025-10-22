# Health App - AI Health Manager

건강 관리를 위한 AI 기반 웹 애플리케이션입니다.

## 🚀 주요 기능

- **건강 데이터 관리**: 체중, 수면, 운동, 영양, 물 섭취, 기분 등 종합적인 건강 데이터 입력 및 관리
- **AI 건강 분석**: AI 기반 건강 요약, 추천사항, 트렌드 분석
- **목표 설정**: 개인 맞춤형 건강 목표 설정 및 진행률 추적
- **대시보드**: 통합된 건강 데이터 시각화
- **AI 챗봇**: 건강 관련 질문에 대한 AI 응답

## 🛠 기술 스택

### Frontend
- React.js
- Tailwind CSS
- React Hook Form
- Zod (스키마 검증)
- Recharts (데이터 시각화)

### Backend
- Spring Boot
- Spring Security
- Spring Data JPA
- MySQL
- JWT 인증
- Ollama (로컬 AI)

## 📁 프로젝트 구조

```
healthapp/
├── frontend/                 # React 프론트엔드
│   ├── src/
│   │   ├── components/      # React 컴포넌트
│   │   ├── services/        # API 서비스
│   │   ├── context/         # React Context
│   │   └── utils/           # 유틸리티 함수
│   └── package.json
├── backend/helthapp/        # Spring Boot 백엔드
│   ├── src/main/java/
│   │   ├── controller/      # REST API 컨트롤러
│   │   ├── service/         # 비즈니스 로직
│   │   ├── repository/      # 데이터 접근 계층
│   │   ├── entity/          # JPA 엔티티
│   │   ├── dto/             # 데이터 전송 객체
│   │   └── config/          # 설정 클래스
│   └── build.gradle
└── README.md
```

## 🚀 실행 방법

### 백엔드 실행
```bash
cd backend/helthapp
./gradlew bootRun
```

### 프론트엔드 실행
```bash
cd frontend
npm install
npm start
```

## 🔧 환경 설정

### 데이터베이스
- MySQL 8.0 이상
- 데이터베이스명: `helthapp`
- 사용자명: `root`
- 비밀번호: `rootpassword`

### AI 기능
- Ollama 설치 필요
- 모델: `llama2:3b`

## 📝 API 엔드포인트

### 인증
- `POST /api/auth/signin` - 로그인
- `POST /api/auth/signup` - 회원가입
- `GET /api/auth/profile` - 프로필 조회
- `PUT /api/auth/profile` - 프로필 수정

### 건강 데이터
- `GET /api/health-data` - 건강 데이터 목록
- `POST /api/health-data` - 건강 데이터 생성
- `GET /api/health-data/current` - 현재 건강 데이터

### 목표 관리
- `GET /api/goals` - 목표 목록
- `POST /api/goals` - 목표 생성
- `PUT /api/goals/{id}` - 목표 수정
- `DELETE /api/goals/{id}` - 목표 삭제

### AI 기능
- `POST /api/ai/summary` - AI 건강 요약
- `GET /api/ai/recommendations` - AI 추천사항
- `POST /api/ai/chat` - AI 챗봇

## 👥 개발자

- **개발자**: 장수정
- **이메일**: jangsj1215@naver.com

## 📄 라이선스

이 프로젝트는 개인 학습 목적으로 개발되었습니다.
