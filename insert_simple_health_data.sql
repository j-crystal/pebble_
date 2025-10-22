-- 간단한 과거 건강 데이터 추가 쿼리
-- 사용 전에 user_id를 실제 사용자 ID로 변경하세요

-- 1. 사용자 ID 확인
SELECT id, email, name FROM users;

-- 2. 간단한 건강 데이터 삽입 (최근 7일)
-- user_id를 위에서 확인한 실제 ID로 변경하세요

INSERT INTO health_data (
    user_id, 
    record_date, 
    weight, 
    steps, 
    sleep_hours, 
    water_intake, 
    mood, 
    energy_level, 
    stress_level, 
    sleep_quality, 
    exercise_type, 
    exercise_duration, 
    exercise_intensity, 
    calories_burned, 
    notes
) VALUES 
-- 7일 전
(1, '2025-01-14 00:00:00', 65.0, 8500, 7.5, 2.1, 'GOOD', 4, 2, 7, 'RUNNING', 45, 3, 2200, '아침 러닝'),
-- 6일 전
(1, '2025-01-15 00:00:00', 64.8, 9200, 8.0, 2.3, 'VERY_GOOD', 5, 1, 8, 'WALKING', 60, 2, 2400, '점심 산책'),
-- 5일 전
(1, '2025-01-16 00:00:00', 64.6, 7800, 6.5, 1.8, 'NEUTRAL', 3, 3, 6, 'CYCLING', 30, 3, 2000, '저녁 자전거'),
-- 4일 전
(1, '2025-01-17 00:00:00', 64.4, 10500, 8.5, 2.5, 'GOOD', 4, 2, 9, 'SWIMMING', 90, 3, 2800, '수영'),
-- 3일 전
(1, '2025-01-18 00:00:00', 64.2, 6800, 7.0, 2.0, 'NEUTRAL', 3, 2, 7, 'WEIGHT_TRAINING', 75, 3, 1800, '근력운동'),
-- 2일 전
(1, '2025-01-19 00:00:00', 64.0, 9500, 7.8, 2.2, 'GOOD', 4, 1, 8, 'RUNNING', 50, 3, 2600, '러닝'),
-- 1일 전
(1, '2025-01-20 00:00:00', 63.8, 8200, 6.8, 1.9, 'NEUTRAL', 3, 3, 6, 'WALKING', 40, 2, 2100, '산책');

-- 3. 데이터 확인
SELECT 
    DATE(record_date) as date,
    weight,
    steps,
    sleep_hours,
    water_intake,
    mood,
    exercise_type,
    exercise_duration
FROM health_data 
WHERE user_id = 1 
ORDER BY record_date DESC 
LIMIT 10;
