-- health_data 테이블의 현재 인덱스와 제약 조건 확인

-- 1. 테이블의 모든 인덱스 확인
SHOW INDEX FROM health_data;

-- 2. 테이블의 제약 조건 확인
SELECT 
    CONSTRAINT_NAME,
    CONSTRAINT_TYPE,
    COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_NAME = 'health_data' 
AND TABLE_SCHEMA = 'pebble';

-- 3. 테이블 구조 확인
DESCRIBE health_data;

-- 4. 테이블 생성문 확인
SHOW CREATE TABLE health_data;
