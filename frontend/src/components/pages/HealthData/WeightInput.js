import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaWeight, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaArrowUp, FaArrowDown, FaMinus,
  FaHeart, FaDumbbell, FaRuler, FaInfoCircle, FaLightbulb,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaUser
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';
import aiAnalysisService from '../../../services/aiAnalysisService';

// 체중 데이터 스키마
const weightSchema = z.object({
  weight: z.number().min(20, '체중은 20kg 이상이어야 합니다').max(300, '체중은 300kg 이하여야 합니다'),
  bodyFat: z.number().min(0, '체지방률은 0% 이상이어야 합니다').max(50, '체지방률은 50% 이하여야 합니다').optional(),
  muscleMass: z.number().min(0, '근육량은 0kg 이상이어야 합니다').max(200, '근육량은 200kg 이하여야 합니다').optional(),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요'),
  notes: z.string().max(500, '메모는 500자 이하여야 합니다').optional()
});

export default function WeightInput() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // 폼 관리
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(weightSchema),
    defaultValues: {
      weight: 0,
      bodyFat: 0,
      muscleMass: 0,
      recordDate: new Date().toISOString().split('T')[0],
      notes: ''
    },
    mode: 'onChange'
  });

  const watchedWeight = watch('weight');
  const watchedBodyFat = watch('bodyFat');
  const watchedMuscleMass = watch('muscleMass');

  // AI 분석 함수
  const analyzeWeightWithAI = async (weight) => {
    if (!weight || weight <= 0) {
      setAiFeedback('');
      return;
    }

    try {
      setAiLoading(true);
      setAiFeedback('');
      
      const response = await aiAnalysisService.analyzeWeight(weight);
      
      if (response && response.success) {
        setAiFeedback(response.data);
      } else {
        setAiFeedback('AI 분석을 불러오는 중입니다...');
      }
    } catch (error) {
      console.error('AI 분석 실패:', error);
      setAiFeedback('AI 분석을 불러오는 중입니다...');
    } finally {
      setAiLoading(false);
    }
  };

  // 체중 입력 시 AI 분석 호출
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (watchedWeight && watchedWeight > 0) {
        analyzeWeightWithAI(watchedWeight);
      }
    }, 1000); // 1초 후 분석 (입력이 완료된 후)

    return () => clearTimeout(timeoutId);
  }, [watchedWeight]);

  // 목표 및 통계 상태
  const [goalWeight, setGoalWeight] = useState(65.0);
  const [currentWeight, setCurrentWeight] = useState(70.5);
  const [weightHistory, setWeightHistory] = useState([]);
  const [bmi, setBmi] = useState(0);
  const [weightChange, setWeightChange] = useState(0);
  const [userProfile, setUserProfile] = useState(null);
  const [averageWeight, setAverageWeight] = useState(0);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadUserProfile();
    loadWeightData();
  }, [navigate]);

  // BMI 자동 계산
  useEffect(() => {
    if (watchedWeight && userProfile?.height) {
      const heightInMeters = userProfile.height / 100;
      const calculatedBmi = watchedWeight / (heightInMeters * heightInMeters);
      setBmi(calculatedBmi);
    }
  }, [watchedWeight, userProfile]);

  // 사용자 정보 변경 감지 (Profile 업데이트 시 실시간 반영)
  useEffect(() => {
    const handleAuthStateChange = () => {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        loadUserProfile();
        loadWeightData();
      }
    };

    window.addEventListener('authStateChanged', handleAuthStateChange);
    return () => window.removeEventListener('authStateChanged', handleAuthStateChange);
  }, []);

  // 사용자 프로필 로드
  const loadUserProfile = async () => {
    try {
      const response = await authService.getProfile();
      if (response.success) {
        setUserProfile(response.data);
        
        // 최신 건강 데이터에서 체중값 가져오기
        try {
          console.log('체중 입력 페이지에서 최신 건강 데이터 로드 시작...');
          const healthResponse = await healthDataService.getCurrentHealthData();
          console.log('체중 입력 페이지에서 받은 건강 데이터:', healthResponse);
          
          let currentWeight = response.data.weight; // 기본값 (프로필에서 설정한 고정값)
          
          if (healthResponse && healthResponse.success && healthResponse.data && healthResponse.data.latest) {
            const latestWeight = healthResponse.data.latest.weight;
            if (latestWeight && latestWeight > 0) {
              console.log('최신 건강 데이터에서 체중값 사용:', latestWeight);
              currentWeight = latestWeight;
            } else {
              console.log('최신 건강 데이터에 체중값이 없음 - 프로필 기본값 사용');
            }
          } else {
            console.log('건강 데이터를 가져올 수 없음 - 프로필 기본값 사용');
          }
          
          // 현재 체중이 있으면 폼에 설정
          if (currentWeight) {
            setValue('weight', currentWeight);
            setCurrentWeight(currentWeight);
          }
        } catch (healthError) {
          console.error('최신 건강 데이터 로드 실패:', healthError);
          // 건강 데이터 로드 실패 시 프로필 기본값 사용
          if (response.data.weight) {
            setValue('weight', response.data.weight);
            setCurrentWeight(response.data.weight);
          }
        }
      }
    } catch (error) {
      console.error('프로필 로드 실패:', error);
    }
  };

  // 체중 데이터 로드
  const loadWeightData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'weight',
        limit: 30
      });
      
      if (response.success && response.data) {
        const weightData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setWeightHistory(weightData);
        
        if (weightData.length > 0) {
          const latestWeight = weightData[0].weight;
          setCurrentWeight(latestWeight);
          setValue('weight', latestWeight);
          
          // 평균 체중 계산
          const totalWeight = weightData.reduce((sum, item) => sum + item.weight, 0);
          const averageWeight = totalWeight / weightData.length;
          setAverageWeight(averageWeight);
          
          // 체중 변화 계산
          if (weightData.length > 1) {
            const previousWeight = weightData[1].weight;
            const change = latestWeight - previousWeight;
            setWeightChange(change);
          }
        }
      }
    } catch (error) {
      console.error('체중 데이터 로드 실패:', error);
      setError('체중 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 체중 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const weightData = {
        weight: data.weight,
        bodyFatPercentage: data.bodyFat || null,
        muscleMass: data.muscleMass || null,
        recordDate: data.recordDate + 'T00:00:00', // ISO 형식으로 보내기
        notes: data.notes || ''
      };

      console.log('체중 데이터 저장 요청:', weightData);
      console.log('체중:', data.weight);
      console.log('체지방률:', data.bodyFat);
      console.log('근육량:', data.muscleMass);
      console.log('기록 날짜:', data.recordDate + 'T00:00:00');

      const response = await healthDataService.createHealthData(weightData);
      console.log('체중 데이터 저장 응답:', response);
      
      if (response.success) {
        setSuccess('체중이 성공적으로 저장되었습니다!');
        
        // 폼 초기화
        reset();
        
        // 데이터 다시 로드
        loadWeightData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '체중 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('체중 저장 실패:', error);
      setError('체중 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // BMI 상태 판정
  const getBmiStatus = (bmi) => {
    if (bmi < 18.5) return { status: '저체중', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (bmi < 23) return { status: '정상', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (bmi < 25) return { status: '과체중', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { status: '비만', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  // 체중 변화 아이콘
  const getWeightChangeIcon = (change) => {
    if (change > 0) return <FaArrowUp className="text-red-500" />;
    if (change < 0) return <FaArrowDown className="text-green-500" />;
    return <FaMinus className="text-gray-500" />;
  };

  const bmiStatus = getBmiStatus(bmi);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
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
                  <FaWeight className="mr-3 text-blue-600" />
                  체중 기록
                </h1>
                <p className="text-gray-600 mt-1">건강한 체중 관리를 위한 데이터를 입력해주세요</p>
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
                <FaEdit className="mr-2 text-blue-600" />
                체중 데이터 입력
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* 체중 입력 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    체중 (kg) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      {...register('weight', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.weight ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder="예: 70.5"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">kg</span>
                    </div>
                  </div>
                  {errors.weight && (
                    <p className="mt-1 text-sm text-red-600">{errors.weight.message}</p>
                  )}
                  
                  {/* AI 피드백 */}
                  {watchedWeight && watchedWeight > 0 && (
                    <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          {aiLoading ? (
                            <FaSpinner className="h-5 w-5 text-blue-600 animate-spin" />
                          ) : (
                            <FaLightbulb className="h-5 w-5 text-blue-600" />
                          )}
                        </div>
                        <div className="ml-3 flex-1">
                          <h4 className="text-sm font-medium text-blue-900 mb-1">
                            AI 건강 분석
                          </h4>
                          {aiLoading ? (
                            <p className="text-sm text-blue-700">체중 데이터를 분석하고 있습니다...</p>
                          ) : aiFeedback ? (
                            <p className="text-sm text-blue-800 leading-relaxed">{aiFeedback}</p>
                          ) : (
                            <p className="text-sm text-blue-700">체중을 입력하면 AI가 분석해드립니다.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 체지방률 입력 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    체지방률 (%) <span className="text-gray-500">(선택사항)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      {...register('bodyFat', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.bodyFat ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder="예: 15.2"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">%</span>
                    </div>
                  </div>
                  {errors.bodyFat && (
                    <p className="mt-1 text-sm text-red-600">{errors.bodyFat.message}</p>
                  )}
                </div>

                {/* 근육량 입력 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    근육량 (kg) <span className="text-gray-500">(선택사항)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      {...register('muscleMass', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.muscleMass ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder="예: 35.8"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">kg</span>
                    </div>
                  </div>
                  {errors.muscleMass && (
                    <p className="mt-1 text-sm text-red-600">{errors.muscleMass.message}</p>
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
                      errors.recordDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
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
                      errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                    placeholder="오늘의 체중에 대한 특별한 메모나 느낌을 기록해보세요..."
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
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장 중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        체중 저장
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
                <FaChartLine className="mr-2 text-blue-600" />
                현재 상태
              </h3>
              
              <div className="space-y-4">
                {/* BMI */}
                {bmi > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">BMI</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${bmiStatus.bgColor} ${bmiStatus.color}`}>
                        {bmiStatus.status}
                      </span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{bmi.toFixed(1)}</div>
                  </div>
                )}

                {/* 현재 체중 */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">현재 체중</div>
                  <div className="text-2xl font-bold text-blue-600">{currentWeight}kg</div>
                </div>

                {/* 체중 변화 */}
                {weightChange !== 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-600">이전 대비 변화</span>
                      {getWeightChangeIcon(weightChange)}
                    </div>
                    <div className={`text-lg font-semibold ${weightChange > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)}kg
                    </div>
                  </div>
                )}

                {/* 평균 체중 */}
                {averageWeight > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-1">최근 평균</div>
                    <div className="text-lg font-semibold text-gray-900">{averageWeight.toFixed(1)}kg</div>
                  </div>
                )}
              </div>
            </div>

            {/* 건강 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                건강 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>매일 같은 시간에 체중을 측정하면 더 정확한 추세를 파악할 수 있습니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>체중은 하루 중에도 변동이 있으니 일관된 조건에서 측정하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>체지방률과 근육량도 함께 기록하면 더 정확한 건강 상태를 파악할 수 있습니다.</span>
                </div>
              </div>
            </div>

            {/* 최근 기록 */}
            {weightHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaHistory className="mr-2 text-green-600" />
                  최근 기록
                </h3>
                
                <div className="space-y-2">
                  {weightHistory.slice(0, 5).map((record, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">{record.weight}kg</div>
                        <div className="text-sm text-gray-500">
                          {new Date(record.recordDate).toLocaleDateString()}
                        </div>
                      </div>
                      {index === 0 && (
                        <FaTrophy className="h-4 w-4 text-yellow-500" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}