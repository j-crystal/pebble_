import React, { useState } from 'react';
import { 
  FaWeight, FaRunning, FaBed, FaTint, FaDumbbell, 
  FaTimes, FaCheck, FaChartLine, FaInfoCircle 
} from 'react-icons/fa';

const HealthDataBasedGoalForm = ({ 
  currentHealthData, 
  onGoalCreate, 
  onClose 
}) => {
  const [selectedGoalType, setSelectedGoalType] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!currentHealthData || !currentHealthData.hasData) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <FaInfoCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              건강 데이터가 없습니다
            </h3>
            <p className="text-gray-600 mb-4">
              현재 건강 데이터 기반 목표 설정을 위해서는 먼저 건강 데이터를 입력해주세요.
            </p>
            <button
              onClick={onClose}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              확인
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { latest, weeklyAverage, userInfo } = currentHealthData;

  const goalTypes = [
    {
      id: 'weight_loss',
      name: '체중 감량',
      icon: FaWeight,
      color: 'bg-red-100 text-red-600',
      description: '현재 체중을 기반으로 건강한 감량 목표 설정',
      available: latest.weight && userInfo.height
    },
    {
      id: 'steps',
      name: '걸음수 증가',
      icon: FaRunning,
      color: 'bg-blue-100 text-blue-600',
      description: '현재 걸음수를 기반으로 활동량 증가 목표 설정',
      available: weeklyAverage.steps
    },
    {
      id: 'sleep',
      name: '수면 개선',
      icon: FaBed,
      color: 'bg-purple-100 text-purple-600',
      description: '현재 수면 패턴을 기반으로 수면 개선 목표 설정',
      available: weeklyAverage.sleepHours
    },
    {
      id: 'water_intake',
      name: '물 섭취량 증가',
      icon: FaTint,
      color: 'bg-cyan-100 text-cyan-600',
      description: '현재 물 섭취량을 기반으로 수분 섭취 목표 설정',
      available: weeklyAverage.waterIntake
    },
    {
      id: 'cardio',
      name: '운동 시간 증가',
      icon: FaDumbbell,
      color: 'bg-green-100 text-green-600',
      description: '현재 운동 패턴을 기반으로 운동 목표 설정',
      available: weeklyAverage.exerciseDuration
    }
  ];

  const createGoalFromHealthData = (goalType) => {
    setLoading(true);
    
    try {
      let goalData = {};

      switch (goalType) {
        case 'weight_loss':
          if (latest.weight && userInfo.height) {
            const currentBMI = latest.weight / Math.pow(userInfo.height / 100, 2);
            if (currentBMI > 25) {
              const targetWeight = Math.max(latest.weight - 5, 50); // 최소 50kg
              goalData = {
                type: 'weight_loss',
                title: '건강한 체중 감량',
                description: `현재 체중 ${latest.weight}kg에서 ${targetWeight}kg까지 감량 목표 (BMI: ${currentBMI.toFixed(1)})`,
                targetValue: targetWeight,
                currentValue: latest.weight,
                targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59',
                priority: 'high'
              };
            }
          }
          break;

        case 'steps':
          if (weeklyAverage.steps) {
            const currentSteps = Math.round(weeklyAverage.steps);
            const targetSteps = Math.max(10000, currentSteps + 2000);
            goalData = {
              type: 'steps',
              title: '일일 걸음수 증가',
              description: `현재 평균 ${currentSteps.toLocaleString()}보에서 ${targetSteps.toLocaleString()}보까지 증가 목표`,
              targetValue: targetSteps,
              currentValue: currentSteps,
              targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59',
              priority: 'medium'
            };
          }
          break;

        case 'sleep':
          if (weeklyAverage.sleepHours) {
            const currentSleep = weeklyAverage.sleepHours;
            const targetSleep = Math.max(7, Math.min(8, currentSleep + 0.5));
            goalData = {
              type: 'sleep',
              title: '수면 시간 개선',
              description: `현재 평균 ${currentSleep.toFixed(1)}시간에서 ${targetSleep}시간까지 개선 목표`,
              targetValue: targetSleep,
              currentValue: currentSleep,
              targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59',
              priority: 'high'
            };
          }
          break;

        case 'water_intake':
          if (weeklyAverage.waterIntake) {
            const currentWater = weeklyAverage.waterIntake;
            const targetWater = Math.max(2.0, currentWater + 0.5);
            goalData = {
              type: 'water_intake',
              title: '물 섭취량 증가',
              description: `현재 평균 ${currentWater.toFixed(1)}L에서 ${targetWater}L까지 증가 목표`,
              targetValue: targetWater,
              currentValue: currentWater,
              targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59',
              priority: 'medium'
            };
          }
          break;

        case 'cardio':
          if (weeklyAverage.exerciseDuration) {
            const currentExercise = weeklyAverage.exerciseDuration;
            const targetExercise = Math.max(30, currentExercise + 15);
            goalData = {
              type: 'cardio',
              title: '운동 시간 증가',
              description: `현재 평균 ${Math.round(currentExercise)}분에서 ${targetExercise}분까지 증가 목표`,
              targetValue: targetExercise,
              currentValue: currentExercise,
              targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59',
              priority: 'medium'
            };
          }
          break;

        default:
          throw new Error('지원하지 않는 목표 유형입니다.');
      }

      if (Object.keys(goalData).length > 0) {
        onGoalCreate(goalData);
        onClose();
      } else {
        throw new Error('해당 목표 유형에 대한 건강 데이터가 부족합니다.');
      }
    } catch (error) {
      console.error('목표 생성 에러:', error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <FaChartLine className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">현재 건강 데이터 기반 목표 설정</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </div>

        {/* 현재 건강 데이터 요약 */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">현재 건강 상태</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {latest.weight && (
              <div className="text-center">
                <div className="font-medium text-gray-900">{latest.weight}kg</div>
                <div className="text-gray-600">체중</div>
              </div>
            )}
            {weeklyAverage.steps && (
              <div className="text-center">
                <div className="font-medium text-gray-900">{Math.round(weeklyAverage.steps).toLocaleString()}보</div>
                <div className="text-gray-600">평균 걸음수</div>
              </div>
            )}
            {weeklyAverage.sleepHours && (
              <div className="text-center">
                <div className="font-medium text-gray-900">{weeklyAverage.sleepHours.toFixed(1)}시간</div>
                <div className="text-gray-600">평균 수면</div>
              </div>
            )}
            {weeklyAverage.waterIntake && (
              <div className="text-center">
                <div className="font-medium text-gray-900">{weeklyAverage.waterIntake.toFixed(1)}L</div>
                <div className="text-gray-600">평균 물 섭취</div>
              </div>
            )}
          </div>
        </div>

        {/* 목표 유형 선택 */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">목표 유형을 선택하세요</h3>
          {goalTypes.map((goalType) => {
            const IconComponent = goalType.icon;
            return (
              <button
                key={goalType.id}
                onClick={() => createGoalFromHealthData(goalType.id)}
                disabled={!goalType.available || loading}
                className={`w-full p-4 rounded-lg border-2 transition-all ${
                  goalType.available
                    ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                    : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-50'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${goalType.color}`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">{goalType.name}</div>
                    <div className="text-sm text-gray-600">{goalType.description}</div>
                    {!goalType.available && (
                      <div className="text-xs text-red-500 mt-1">데이터 부족</div>
                    )}
                  </div>
                  {goalType.available && (
                    <FaCheck className="h-5 w-5 text-green-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="mt-4 text-center">
            <div className="inline-flex items-center space-x-2 text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span>목표 생성 중...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthDataBasedGoalForm;