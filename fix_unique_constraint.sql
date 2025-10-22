-- health_data 테이블의 unique_user_date 제약 조건 제거
-- 같은 사용자가 같은 날짜에 여러 번 데이터를 입력할 수 있어야 함

-- 1. 현재 제약 조건 확인
SELECT CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_NAME = 'health_data' AND COLUMN_NAME IN ('user_id', 'record_date');

-- 2. 제약 조건 제거
ALTER TABLE health_data DROP INDEX IF EXISTS unique_user_date;

-- 3. 다시 인덱스 확인
SHOW INDEX FROM health_data WHERE Key_name = 'unique_user_date';

-- 4. 현재 인덱스 확인
SHOW INDEX FROM health_data;
