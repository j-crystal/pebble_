import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaRunning, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaDumbbell, FaHeart, FaFire,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaInfoCircle,
  FaLightbulb, FaThermometerHalf, FaBrain, FaBicycle, FaSwimmer,
  FaWalking, FaHiking, FaTableTennis, FaVolleyballBall
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';
import aiAnalysisService from '../../../services/aiAnalysisService';

// 운동 데이터 스키마
const exerciseSchema = z.object({
  exerciseType: z.string().min(1, '운동 종류를 선택해주세요'),
  duration: z.number().min(1, '운동 시간은 1분 이상이어야 합니다').max(480, '운동 시간은 8시간 이하여야 합니다'),
  intensity: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: '운동 강도를 선택해주세요.' })
  }),
  caloriesBurned: z.number().min(0, '소모 칼로리는 0 이상이어야 합니다').optional(),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요'),
  notes: z.string().max(500, '메모는 500자 이하여야 합니다').optional()
});

// 운동 종류별 설정
const exerciseTypes = {
  running: { 
    label: '달리기', 
    icon: FaRunning, 
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    caloriesPerMinute: 10
  },
  walking: { 
    label: '걷기', 
    icon: FaWalking, 
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    caloriesPerMinute: 4
  },
  cycling: { 
    label: '자전거', 
    icon: FaBicycle, 
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    caloriesPerMinute: 8
  },
  swimming: { 
    label: '수영', 
    icon: FaSwimmer, 
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    caloriesPerMinute: 12
  },
  hiking: { 
    label: '등산', 
    icon: FaHiking, 
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    caloriesPerMinute: 7
  },
  strength: { 
    label: '근력운동', 
    icon: FaDumbbell, 
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    caloriesPerMinute: 6
  },
  tennis: { 
    label: '테니스', 
    icon: FaTableTennis, 
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    caloriesPerMinute: 9
  },
  volleyball: { 
    label: '배구', 
    icon: FaVolleyballBall, 
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    caloriesPerMinute: 5
  }
};

export default function ExerciseInput() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // AI 분석 관련 상태
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);

  // 폼 관리
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      exerciseType: '',
      duration: 0,
      intensity: 'medium',
      caloriesBurned: 0,
      recordDate: new Date().toISOString().split('T')[0],
      notes: ''
    },
    mode: 'onChange'
  });

  const watchedExerciseType = watch('exerciseType');
  const watchedDuration = watch('duration');
  const watchedIntensity = watch('intensity');

  // 목표 및 통계 상태
  const [goalExerciseMinutes, setGoalExerciseMinutes] = useState(150); // 주 150분
  const [totalExerciseMinutes, setTotalExerciseMinutes] = useState(0);
  const [exerciseHistory, setExerciseHistory] = useState([]);
  const [averageExerciseMinutes, setAverageExerciseMinutes] = useState(0);
  const [totalCaloriesBurned, setTotalCaloriesBurned] = useState(0);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadExerciseData();
  }, [navigate]);

  // 칼로리 자동 계산
  useEffect(() => {
    if (watchedExerciseType && watchedDuration && exerciseTypes[watchedExerciseType]) {
      const baseCalories = exerciseTypes[watchedExerciseType].caloriesPerMinute * watchedDuration;
      let intensityMultiplier = 1;
      
      switch (watchedIntensity) {
        case 'low':
          intensityMultiplier = 0.8;
          break;
        case 'high':
          intensityMultiplier = 1.3;
          break;
        default:
          intensityMultiplier = 1;
      }
      
      const calculatedCalories = Math.round(baseCalories * intensityMultiplier);
      setValue('caloriesBurned', calculatedCalories);
    }
  }, [watchedExerciseType, watchedDuration, watchedIntensity, setValue]);

  // 운동 데이터 로드
  const loadExerciseData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'exercise',
        limit: 30
      });
      
      if (response.success && response.data) {
        const exerciseData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setExerciseHistory(exerciseData);
        
        if (exerciseData.length > 0) {
          // 총 운동 시간 계산 - 백엔드에서 exerciseDuration으로 저장된 값 사용
          const totalMinutes = exerciseData.reduce((sum, item) => {
            const duration = item.exerciseDuration || item.duration || 0;
            return sum + duration;
          }, 0);
          setTotalExerciseMinutes(isNaN(totalMinutes) ? 0 : totalMinutes);
          
          // 평균 운동 시간 계산
          const average = totalMinutes / exerciseData.length;
          setAverageExerciseMinutes(isNaN(average) ? 0 : average);
          
          // 총 소모 칼로리 계산
          const totalCalories = exerciseData.reduce((sum, item) => sum + (item.caloriesBurned || 0), 0);
          setTotalCaloriesBurned(isNaN(totalCalories) ? 0 : totalCalories);
        }
      }
    } catch (error) {
      console.error('운동 데이터 로드 실패:', error);
      setError('운동 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // === AI 운동 분석 함수들 ===
  const analyzeExercise = async () => {
    if (!watchedExerciseType || !watchedDuration) {
      setError('운동 종류와 시간을 먼저 입력해주세요.');
      return;
    }

    try {
      setAiLoading(true);
      setError('');

      const exerciseData = {
        exerciseType: watchedExerciseType,
        duration: watchedDuration,
        intensity: watchedIntensity,
        caloriesBurned: watchedCaloriesBurned || 0,
        userWeight: user?.weight || 70, // 기본값 70kg
        userAge: user?.age || 30, // 기본값 30세
        userHeight: user?.height || 170 // 기본값 170cm
      };

      const response = await aiAnalysisService.analyzeExercise(exerciseData);
      
      if (response && response.success) {
        setAiAnalysis(response.data);
        setSuccess('AI가 운동을 분석했습니다!');
      } else {
        setError('AI 분석에 실패했습니다.');
      }
    } catch (error) {
      console.error('AI 운동 분석 실패:', error);
      setError('AI 분석 중 오류가 발생했습니다.');
    } finally {
      setAiLoading(false);
    }
  };

  const getExerciseRecommendations = async () => {
    try {
      setAiLoading(true);
      setError('');

      const userData = {
        currentExerciseType: watchedExerciseType,
        totalMinutes: totalExerciseMinutes,
        averageMinutes: averageExerciseMinutes,
        goalMinutes: goalExerciseMinutes,
        userWeight: user?.weight || 70,
        userAge: user?.age || 30,
        userHeight: user?.height || 170
      };

      const response = await aiAnalysisService.getExerciseRecommendations(userData);
      
      if (response && response.success) {
        setAiRecommendations(response.data);
        setSuccess('AI가 맞춤 운동 추천을 생성했습니다!');
      } else {
        setError('AI 추천 생성에 실패했습니다.');
      }
    } catch (error) {
      console.error('AI 운동 추천 실패:', error);
      setError('AI 추천 중 오류가 발생했습니다.');
    } finally {
      setAiLoading(false);
    }
  };

  const clearAIAnalysis = () => {
    setAiAnalysis(null);
    setAiRecommendations(null);
  };

  // 운동 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const exerciseData = {
        exerciseType: data.exerciseType,
        exerciseDuration: data.duration,
        exerciseIntensity: data.intensity,
        caloriesBurned: data.caloriesBurned || 0,
        recordDate: data.recordDate + 'T00:00:00', // ISO 형식으로 보내기
        notes: data.notes || ''
      };

      const response = await healthDataService.createHealthData(exerciseData);
      
      if (response.success) {
        setSuccess('운동 데이터가 성공적으로 저장되었습니다!');
        
        // 폼 초기화
        reset();
        
        // AI 분석 초기화
        clearAIAnalysis();
        
        // 데이터 다시 로드
        loadExerciseData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '운동 데이터 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('운동 데이터 저장 실패:', error);
      setError('운동 데이터 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 운동 강도 상태 판정
  const getIntensityStatus = (intensity) => {
    switch (intensity) {
      case 'low': return { status: '낮음', color: 'text-green-600', bgColor: 'bg-green-100' };
      case 'medium': return { status: '보통', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
      case 'high': return { status: '높음', color: 'text-red-600', bgColor: 'bg-red-100' };
      default: return { status: '보통', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    }
  };

  const intensityStatus = getIntensityStatus(watchedIntensity);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/home')}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
              >
                <FaArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <FaRunning className="mr-3 text-orange-600" />
                  운동 기록
                </h1>
                <p className="text-gray-600 mt-1">건강한 운동 습관을 위한 데이터를 입력해주세요</p>
              </div>
            </div>
          </div>
        </div>

        {/* 에러 및 성공 메시지 */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <FaExclamationTriangle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <FaCheckCircle className="h-5 w-5 text-green-500 mr-2" />
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 입력 폼 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <FaEdit className="mr-2 text-orange-600" />
                운동 데이터 입력
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* AI 운동 분석 섹션 */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <FaBrain className="text-blue-600 text-xl" />
                      <h3 className="text-lg font-semibold text-blue-800">AI 운동 분석</h3>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setShowAIAnalysis(!showAIAnalysis)}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        {showAIAnalysis ? '접기' : 'AI 분석하기'}
                      </button>
                      <button
                        type="button"
                        onClick={getExerciseRecommendations}
                        disabled={aiLoading}
                        className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm"
                      >
                        {aiLoading ? '분석 중...' : '운동 추천'}
                      </button>
                    </div>
                  </div>

                  {showAIAnalysis && (
                    <div className="space-y-4">
                      {/* AI 분석 버튼 */}
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={analyzeExercise}
                          disabled={aiLoading || !watchedExerciseType || !watchedDuration}
                          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
                        >
                          {aiLoading ? (
                            <>
                              <FaSpinner className="animate-spin" />
                              <span>AI 분석 중...</span>
                            </>
                          ) : (
                            <>
                              <FaBrain />
                              <span>현재 운동 분석</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* AI 분석 결과 */}
                      {aiAnalysis && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <h4 className="font-semibold text-blue-800 mb-3 flex items-center space-x-2">
                            <FaCheckCircle className="text-green-500" />
                            <span>AI 운동 분석 결과</span>
                          </h4>
                          <div className="space-y-3">
                            <div>
                              <span className="text-sm text-gray-600">운동 효과:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.effectiveness}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">강도 적절성:</span>
                              <p className="font-medium text-blue-600">{aiAnalysis.intensityRating}/10점</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">칼로리 효율성:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.calorieEfficiency}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">부상 예방:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.injuryPrevention}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">회복 팁:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.recoveryTips}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">개선점:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.improvements}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">다음 운동 제안:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.nextWorkout}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* AI 운동 추천 결과 */}
                      {aiRecommendations && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <h4 className="font-semibold text-blue-800 mb-3 flex items-center space-x-2">
                            <FaLightbulb className="text-yellow-500" />
                            <span>AI 맞춤 운동 추천</span>
                          </h4>
                          <div className="space-y-3">
                            <div>
                              <span className="text-sm text-gray-600">현재 루틴 개선안:</span>
                              <p className="font-medium text-gray-800">{aiRecommendations.currentRoutineImprovement}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">추천 운동:</span>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {aiRecommendations.recommendedExercises?.map((exercise, index) => (
                                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                    {exercise}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">강도 조절 방안:</span>
                              <p className="font-medium text-gray-800">{aiRecommendations.intensityAdjustment}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">주간 운동 계획:</span>
                              <p className="font-medium text-gray-800">{aiRecommendations.weeklyPlan}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">목표 달성 전략:</span>
                              <p className="font-medium text-gray-800">{aiRecommendations.goalStrategy}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">부상 예방 운동:</span>
                              <p className="font-medium text-gray-800">{aiRecommendations.injuryPrevention}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">동기 부여 팁:</span>
                              <p className="font-medium text-gray-800">{aiRecommendations.motivationTips}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 운동 종류 선택 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    운동 종류 *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(exerciseTypes).map(([key, value]) => {
                      const Icon = value.icon;
                      const isSelected = watchedExerciseType === key;
                      return (
                        <div
                          key={key}
                          className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 ${
                            isSelected
                              ? 'border-orange-500 bg-orange-50 shadow-md'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                          }`}
                          onClick={() => setValue('exerciseType', key)}
                        >
                          <input
                            type="radio"
                            {...register('exerciseType')}
                            value={key}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <Icon className={`mx-auto h-6 w-6 mb-2 ${value.color}`} />
                            <h3 className="text-sm font-medium text-gray-900">{value.label}</h3>
                          </div>
                          {isSelected && (
                            <div className="absolute top-2 right-2">
                              <div className="h-4 w-4 bg-orange-500 rounded-full flex items-center justify-center">
                                <FaCheck className="h-2 w-2 text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {errors.exerciseType && (
                    <p className="mt-2 text-sm text-red-600">{errors.exerciseType.message}</p>
                  )}
                </div>

                {/* 운동 시간 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    운동 시간 (분) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="480"
                      {...register('duration', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.duration ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-orange-200'
                      }`}
                      placeholder="예: 30"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">분</span>
                    </div>
                  </div>
                  {errors.duration && (
                    <p className="mt-1 text-sm text-red-600">{errors.duration.message}</p>
                  )}
                </div>

                {/* 운동 강도 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    운동 강도 *
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'low', label: '낮음', color: 'text-green-600', bgColor: 'bg-green-100' },
                      { value: 'medium', label: '보통', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
                      { value: 'high', label: '높음', color: 'text-red-600', bgColor: 'bg-red-100' }
                    ].map((intensity) => (
                      <div
                        key={intensity.value}
                        className={`relative cursor-pointer rounded-lg border-2 p-3 transition-all duration-200 ${
                          watchedIntensity === intensity.value
                            ? 'border-orange-500 bg-orange-50 shadow-md'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                        }`}
                        onClick={() => setValue('intensity', intensity.value)}
                      >
                        <input
                          type="radio"
                          {...register('intensity')}
                          value={intensity.value}
                          className="sr-only"
                        />
                        <div className="text-center">
                          <div className={`text-sm font-medium ${intensity.color}`}>{intensity.label}</div>
                        </div>
                        {watchedIntensity === intensity.value && (
                          <div className="absolute top-1 right-1">
                            <div className="h-3 w-3 bg-orange-500 rounded-full flex items-center justify-center">
                              <FaCheck className="h-1.5 w-1.5 text-white" />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  {errors.intensity && (
                    <p className="mt-2 text-sm text-red-600">{errors.intensity.message}</p>
                  )}
                </div>

                {/* 소모 칼로리 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    소모 칼로리 (kcal) <span className="text-gray-500">(자동 계산)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      {...register('caloriesBurned', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.caloriesBurned ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-orange-200'
                      }`}
                      placeholder="자동 계산됨"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">kcal</span>
                    </div>
                  </div>
                  {errors.caloriesBurned && (
                    <p className="mt-1 text-sm text-red-600">{errors.caloriesBurned.message}</p>
                  )}
                </div>

                {/* 기록 날짜 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    기록 날짜 *
                  </label>
                  <input
                    type="date"
                    {...register('recordDate')}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.recordDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-orange-200'
                    }`}
                  />
                  {errors.recordDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.recordDate.message}</p>
                  )}
                </div>

                {/* 메모 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    메모 <span className="text-gray-500">(선택사항)</span>
                  </label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-orange-200'
                    }`}
                    placeholder="운동에 대한 특별한 메모나 느낌을 기록해보세요..."
                  />
                  {errors.notes && (
                    <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
                  )}
                </div>

                {/* 저장 버튼 */}
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={loading || !isValid}
                    className="flex-1 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장 중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        운동 기록 저장
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/home')}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    취소
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* 통계 및 정보 */}
          <div className="space-y-6">
            {/* 현재 상태 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaChartLine className="mr-2 text-orange-600" />
                운동 현황
              </h3>
              
              <div className="space-y-4">
                {/* 총 운동 시간 */}
                <div className="p-4 bg-orange-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">총 운동 시간</div>
                  <div className="text-2xl font-bold text-orange-600">
                    {isNaN(totalExerciseMinutes) ? '0시간 0분' : `${Math.floor(totalExerciseMinutes / 60)}시간 ${totalExerciseMinutes % 60}분`}
                  </div>
                </div>

                {/* 평균 운동 시간 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">평균 운동 시간</div>
                  <div className="text-lg font-semibold text-gray-900">{isNaN(averageExerciseMinutes) ? '0분' : `${averageExerciseMinutes.toFixed(0)}분`}</div>
                </div>

                {/* 총 소모 칼로리 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">총 소모 칼로리</div>
                  <div className="text-lg font-semibold text-gray-900">{isNaN(totalCaloriesBurned) ? '0kcal' : `${totalCaloriesBurned.toFixed(0)}kcal`}</div>
                </div>

                {/* 주간 목표 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">주간 목표</div>
                  <div className="text-lg font-semibold text-gray-900">{goalExerciseMinutes}분/주</div>
                </div>
              </div>
            </div>

            {/* 운동 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                운동 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>주 3-5회, 30분 이상의 유산소 운동을 권장합니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>운동 전후로 충분한 준비운동과 정리운동을 하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>운동 강도는 대화가 가능한 수준이 적당합니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>규칙적인 운동이 건강에 가장 효과적입니다.</span>
                </div>
              </div>
            </div>

            {/* 최근 기록 */}
            {exerciseHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaHistory className="mr-2 text-green-600" />
                  최근 기록
                </h3>
                
                <div className="space-y-2">
                  {exerciseHistory.slice(0, 5).map((record, index) => {
                    const exerciseType = exerciseTypes[record.exerciseType];
                    const Icon = exerciseType?.icon || FaRunning;
                    
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Icon className="h-4 w-4 text-gray-600" />
                          <div>
                            <div className="font-medium text-gray-900">
                              {exerciseType?.label || record.exerciseType}
                            </div>
                            <div className="text-sm text-gray-500">
                              {record.exerciseDuration || record.duration || 0}분 • {record.caloriesBurned || 0}kcal
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            {new Date(record.recordDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}