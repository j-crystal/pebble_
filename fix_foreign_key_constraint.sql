-- health_data 테이블의 unique_user_date 제약 조건 제거
-- 외래 키 제약 조건 때문에 직접 삭제가 안되므로 단계별로 해결

-- 1단계: 테이블 생성문 확인 (외래 키 제약 조건 이름 찾기)
SHOW CREATE TABLE health_data;

-- 2단계: 외래 키 제약 조건 확인
SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_NAME = 'health_data' 
AND TABLE_SCHEMA = 'pebble'
AND REFERENCED_TABLE_NAME IS NOT NULL;

-- 3단계: 외래 키 제약 조건 삭제 (제약 조건 이름을 확인한 후 실행)
-- ALTER TABLE health_data DROP FOREIGN KEY [외래키_이름];

-- 4단계: unique_user_date 인덱스 삭제
-- ALTER TABLE health_data DROP INDEX unique_user_date;

-- 5단계: 필요시 외래 키 제약 조건 재생성 (user_id만)
-- ALTER TABLE health_data ADD CONSTRAINT fk_health_data_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
