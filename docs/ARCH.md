# helthapp - Architecture Documentation

## System Overview

helthapp is an AI-powered health management platform built with modern web technologies.

## Technology Stack

### Frontend
- **Framework**: React 18
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **State Management**: React Context + Local Storage
- **HTTP Client**: Fetch API (native)
- **Build Tool**: Create React App

### Backend
- **Framework**: Spring Boot 3.5.x
- **Language**: Java 21
- **Database**: H2 (dev) / MySQL (prod)
- **Security**: Spring Security + JWT
- **Build Tool**: Gradle
- **API**: RESTful APIs

## Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React App     │    │   Spring Boot   │    │   H2 Database   │
│   (Port 3000)   │◄──►│   (Port 8080)   │◄──►│   (In-Memory)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│  Local Storage  │    │   JWT Tokens    │
│  (Auth State)   │    │  (Access/Refresh)│
└─────────────────┘    └─────────────────┘
```

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Sign Up/Login
    F->>B: POST /api/auth/register|login
    B->>D: Validate credentials
    D-->>B: User data
    B->>B: Generate JWT tokens
    B-->>F: {accessToken, refreshToken, user}
    F->>F: Store tokens in localStorage
    F->>U: Redirect to /home
```

## Data Flow

### Health Data Input
1. User inputs health data on frontend
2. Frontend validates data using useFormValidation hook
3. Frontend sends POST request to `/api/health-data`
4. Backend validates and stores in database
5. Backend returns success response
6. Frontend updates UI with new data

### Health Data Retrieval
1. User navigates to dashboard
2. Frontend requests health data from `/api/health-data`
3. Backend queries database for user's health data
4. Backend returns paginated health data
5. Frontend renders data in cards/charts

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Health Data
- `GET /api/health-data` - Get health data (with filters)
- `POST /api/health-data` - Create health data
- `GET /api/health-data/{id}` - Get specific health data
- `PUT /api/health-data/{id}` - Update health data
- `DELETE /api/health-data/{id}` - Delete health data
- `GET /api/health-data/stats` - Get health statistics

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

## Security

### JWT Token Management
- Access tokens expire in 1 hour
- Refresh tokens expire in 14 days
- Tokens stored in localStorage
- Automatic token refresh on 401 errors

### CORS Configuration
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8080`

## Database Schema

### Users Table
- id, name, email, password, phone
- birth_date, gender, height, weight
- activity_level, created_at, updated_at

### Health Data Table
- id, user_id, record_date
- weight, body_fat_percentage, muscle_mass
- blood_pressure_systolic, blood_pressure_diastolic
- heart_rate, steps, calories_burned
- sleep_hours, water_intake, mood
- temperature, blood_sugar, notes

## Deployment

### Development
- Frontend: `npm start` (port 3000)
- Backend: `./gradlew bootRun` (port 8080)
- Database: H2 in-memory

### Production (Planned)
- Frontend: Static hosting (Netlify/Vercel)
- Backend: Cloud hosting (AWS/GCP)
- Database: Managed MySQL/PostgreSQL
- CDN: CloudFlare
