-- Fix mood enum values in health_data table
UPDATE health_data SET mood = 'EXCELLENT' WHERE mood = 'VERY_GOOD';
UPDATE health_data SET mood = 'GOOD' WHERE mood = 'GOOD';
UPDATE health_data SET mood = 'NORMAL' WHERE mood = 'NORMAL';
UPDATE health_data SET mood = 'BAD' WHERE mood = 'BAD';
UPDATE health_data SET mood = 'TERRIBLE' WHERE mood = 'TERRIBLE';

-- Fix stress_level enum values
UPDATE health_data SET stress_level = 'VERY_LOW' WHERE stress_level = 'VERY_LOW';
UPDATE health_data SET stress_level = 'LOW' WHERE stress_level = 'LOW';
UPDATE health_data SET stress_level = 'MODERATE' WHERE stress_level = 'MODERATE';
UPDATE health_data SET stress_level = 'HIGH' WHERE stress_level = 'HIGH';
UPDATE health_data SET stress_level = 'VERY_HIGH' WHERE stress_level = 'VERY_HIGH';

-- Fix energy_level enum values
UPDATE health_data SET energy_level = 'VERY_LOW' WHERE energy_level = 'VERY_LOW';
UPDATE health_data SET energy_level = 'LOW' WHERE energy_level = 'LOW';
UPDATE health_data SET energy_level = 'MODERATE' WHERE energy_level = 'MODERATE';
UPDATE health_data SET energy_level = 'HIGH' WHERE energy_level = 'HIGH';
UPDATE health_data SET energy_level = 'VERY_HIGH' WHERE energy_level = 'VERY_HIGH';

-- Check if there are any other invalid enum values
SELECT 'mood' as field, DISTINCT mood as value FROM health_data WHERE mood NOT IN ('EXCELLENT', 'GOOD', 'NORMAL', 'BAD', 'TERRIBLE')
UNION ALL
SELECT 'stress_level' as field, DISTINCT stress_level as value FROM health_data WHERE stress_level NOT IN ('VERY_LOW', 'LOW', 'MODERATE', 'HIGH', 'VERY_HIGH')
UNION ALL
SELECT 'energy_level' as field, DISTINCT energy_level as value FROM health_data WHERE energy_level NOT IN ('VERY_LOW', 'LOW', 'MODERATE', 'HIGH', 'VERY_HIGH');
