-- health_data 테이블 구조 수정
USE healthapp;

-- 누락된 컬럼들 추가
ALTER TABLE health_data 
ADD COLUMN IF NOT EXISTS exercise_distance DECIMAL(8,2) COMMENT '운동 거리 (km)',
ADD COLUMN IF NOT EXISTS exercise_duration INT COMMENT '운동 시간 (분)',
ADD COLUMN IF NOT EXISTS exercise_intensity ENUM('LOW', 'MODERATE', 'HIGH') COMMENT '운동 강도',
ADD COLUMN IF NOT EXISTS exercise_satisfaction INT COMMENT '운동 만족도 (1-5)',
ADD COLUMN IF NOT EXISTS exercise_type ENUM('WALKING', 'RUNNING', 'CYCLING', 'SWIMMING', 'WEIGHT_TRAINING', 'YOGA', 'OTHER') COMMENT '운동 종류',
ADD COLUMN IF NOT EXISTS food_items TEXT COMMENT '음식 목록',
ADD COLUMN IF NOT EXISTS meal_type ENUM('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK') COMMENT '식사 종류',
ADD COLUMN IF NOT EXISTS sleep_quality ENUM('POOR', 'FAIR', 'GOOD', 'EXCELLENT') COMMENT '수면 품질',
ADD COLUMN IF NOT EXISTS social_satisfaction INT COMMENT '사회적 만족도 (1-5)',
ADD COLUMN IF NOT EXISTS total_calories INT COMMENT '총 칼로리',
ADD COLUMN IF NOT EXISTS total_carbs DECIMAL(6,2) COMMENT '총 탄수화물 (g)',
ADD COLUMN IF NOT EXISTS total_fat DECIMAL(6,2) COMMENT '총 지방 (g)',
ADD COLUMN IF NOT EXISTS total_protein DECIMAL(6,2) COMMENT '총 단백질 (g)';

-- health_summaries 테이블에 누락된 컬럼 추가
ALTER TABLE health_summaries 
ADD COLUMN IF NOT EXISTS key_metrics TEXT COMMENT '주요 지표 (JSON)';

-- inquiries 테이블에 누락된 컬럼 추가
ALTER TABLE inquiries 
ADD COLUMN IF NOT EXISTS id BIGINT AUTO_INCREMENT PRIMARY KEY FIRST;

-- 테이블 구조 확인
DESCRIBE health_data;
DESCRIBE health_summaries;
DESCRIBE inquiries;

SELECT 'Database tables updated successfully!' as message;
