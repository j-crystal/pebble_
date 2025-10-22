-- HealthData 테이블의 Enum 값들을 Java Entity에 맞게 수정
USE healthapp;

-- 1. mood 컬럼 수정
ALTER TABLE health_data MODIFY COLUMN mood ENUM('EXCELLENT', 'GOOD', 'NORMAL', 'BAD', 'TERRIBLE');

-- 2. 기존 데이터 변환
UPDATE health_data SET mood = 'EXCELLENT' WHERE mood = 'VERY_GOOD';
UPDATE health_data SET mood = 'GOOD' WHERE mood = 'GOOD';
UPDATE health_data SET mood = 'NORMAL' WHERE mood = 'NEUTRAL';
UPDATE health_data SET mood = 'BAD' WHERE mood = 'BAD';
UPDATE health_data SET mood = 'TERRIBLE' WHERE mood = 'VERY_BAD';

-- 3. energy_level과 stress_level을 Integer로 변경
ALTER TABLE health_data MODIFY COLUMN energy_level INT;
ALTER TABLE health_data MODIFY COLUMN stress_level INT;

-- 4. 기존 ENUM 데이터를 Integer로 변환
UPDATE health_data SET energy_level = 1 WHERE energy_level = 'VERY_LOW';
UPDATE health_data SET energy_level = 2 WHERE energy_level = 'LOW';
UPDATE health_data SET energy_level = 3 WHERE energy_level = 'MODERATE';
UPDATE health_data SET energy_level = 4 WHERE energy_level = 'HIGH';
UPDATE health_data SET energy_level = 5 WHERE energy_level = 'VERY_HIGH';

UPDATE health_data SET stress_level = 1 WHERE stress_level = 'VERY_LOW';
UPDATE health_data SET stress_level = 2 WHERE stress_level = 'LOW';
UPDATE health_data SET stress_level = 3 WHERE stress_level = 'MODERATE';
UPDATE health_data SET stress_level = 4 WHERE stress_level = 'HIGH';
UPDATE health_data SET stress_level = 5 WHERE stress_level = 'VERY_HIGH';

-- 5. 변경 확인
SELECT 'Schema updated successfully!' as message;
SELECT mood, energy_level, stress_level FROM health_data LIMIT 5;
