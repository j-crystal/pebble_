import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaPlus, FaEdit, FaTrash, FaChartLine, FaBullseye, FaTrophy, 
  FaSpinner, FaCheck, FaExclamationTriangle, FaCalendarAlt,
  FaWeight, FaRuler, FaHeartbeat, FaRunning, FaDumbbell,
  FaArrowUp, FaArrowDown, FaMinus, FaEye, FaEyeSlash,
  FaWalking, FaBed, FaTint, FaApple, FaHeart, FaLeaf, FaBrain
} from 'react-icons/fa';
import goalService from '../../services/goalService';
import healthDataService from '../../services/healthDataService';
import aiAnalysisService from '../../services/aiAnalysisService';
import HealthDataBasedGoalForm from '../common/HealthDataBasedGoalForm';

// 목표 스키마
const goalSchema = z.object({
  type: z.enum(['weight_management', 'daily_steps', 'sleep_quality', 'water_intake', 'exercise_minutes', 'calorie_intake', 'stress_management', 'nutrition_balance'], {
    errorMap: () => ({ message: '목표 유형을 선택해주세요.' })
  }),
  title: z.string().min(3, '목표 제목은 최소 3자 이상이어야 합니다.'),
  description: z.string().min(10, '목표 설명은 최소 10자 이상이어야 합니다.'),
  targetValue: z.number().min(1, '목표값은 1 이상이어야 합니다.'),
  currentValue: z.number().min(0, '현재값은 0 이상이어야 합니다.'),
  targetDate: z.string().min(1, '목표 날짜를 선택해주세요.'),
  priority: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: '우선순위를 선택해주세요.' })
  })
});

// 목표 타입별 설정 - 건강 관리 앱에 최적화
const goalTypes = {
  weight_management: { 
    label: '체중 관리', 
    unit: 'kg', 
    icon: FaWeight, 
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    description: '건강한 체중을 유지하거나 조절합니다.',
    tips: '주 0.5-1kg 변화가 안전한 속도입니다.',
    defaultTarget: 5,
    minValue: 1,
    maxValue: 50
  },
  daily_steps: { 
    label: '일일 걸음수', 
    unit: '보', 
    icon: FaWalking, 
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    description: '매일 충분한 활동량을 확보합니다.',
    tips: '하루 10,000보가 건강한 목표입니다.',
    defaultTarget: 10000,
    minValue: 1000,
    maxValue: 50000
  },
  sleep_quality: { 
    label: '수면 시간', 
    unit: '시간', 
    icon: FaBed, 
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
    description: '충분하고 질 좋은 수면을 목표로 합니다.',
    tips: '7-9시간의 수면이 건강에 좋습니다.',
    defaultTarget: 8,
    minValue: 4,
    maxValue: 12
  },
  water_intake: { 
    label: '물 섭취량', 
    unit: 'L', 
    icon: FaTint, 
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    description: '충분한 수분 섭취를 목표로 합니다.',
    tips: '하루 2-3L의 물 섭취를 권장합니다.',
    defaultTarget: 2.5,
    minValue: 1,
    maxValue: 5
  },
  exercise_minutes: { 
    label: '운동 시간', 
    unit: '분', 
    icon: FaDumbbell, 
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    description: '주간 운동 시간을 늘립니다.',
    tips: '주 150분 이상의 중강도 운동을 권장합니다.',
    defaultTarget: 150,
    minValue: 30,
    maxValue: 600
  },
  calorie_intake: { 
    label: '칼로리 섭취', 
    unit: 'kcal', 
    icon: FaApple, 
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    description: '일일 칼로리 섭취량을 관리합니다.',
    tips: '개인 체중과 활동량에 맞는 칼로리를 섭취하세요.',
    defaultTarget: 2000,
    minValue: 800,
    maxValue: 4000
  },
  stress_management: { 
    label: '스트레스 관리', 
    unit: '점', 
    icon: FaHeart, 
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    description: '스트레스 수준을 관리하고 감소시킵니다.',
    tips: '명상, 요가, 호흡법 등으로 스트레스를 관리하세요.',
    defaultTarget: 3,
    minValue: 1,
    maxValue: 10
  },
  nutrition_balance: { 
    label: '영양 균형', 
    unit: '점', 
    icon: FaLeaf, 
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100',
    description: '균형 잡힌 영양 섭취를 목표로 합니다.',
    tips: '다양한 영양소를 골고루 섭취하세요.',
    defaultTarget: 8,
    minValue: 1,
    maxValue: 10
  }
};

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [showProgress, setShowProgress] = useState({});
  const [currentHealthData, setCurrentHealthData] = useState(null);
  const [showHealthDataBasedForm, setShowHealthDataBasedForm] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(''); // AI 피드백 상태
  const [aiLoading, setAiLoading] = useState(false); // AI 로딩 상태

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      type: 'weight_loss',
      title: '',
      description: '',
      targetValue: 0,
      currentValue: 0,
      targetDate: '',
      priority: 'medium'
    },
    mode: 'onChange'
  });

  const watchedType = watch('type');
  const watchedTargetValue = watch('targetValue');
  const watchedCurrentValue = watch('currentValue');
  const watchedTargetDate = watch('targetDate');

  // 목표 로드
  useEffect(() => {
    loadGoals();
    loadCurrentHealthData();
  }, []);

  // AI 목표 분석 트리거 (디바운싱 적용)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (watchedType && watchedTargetValue && watchedCurrentValue && watchedTargetDate) {
        const formData = {
          type: watchedType,
          targetValue: watchedTargetValue,
          currentValue: watchedCurrentValue,
          targetDate: watchedTargetDate
        };
        analyzeGoalWithAI(formData);
      }
    }, 1500); // 1.5초 후 분석 (입력이 완료된 후)

    return () => clearTimeout(timeoutId);
  }, [watchedType, watchedTargetValue, watchedCurrentValue, watchedTargetDate]);

  // 목표 타입 변경 시 기본값 설정
  useEffect(() => {
    if (watchedType && goalTypes[watchedType]) {
      const goalType = goalTypes[watchedType];
      setValue('targetValue', goalType.defaultTarget);
      setValue('currentValue', 0);
      
      // 현재 건강 데이터가 있으면 현재값 설정
      if (currentHealthData && currentHealthData.latest) {
        let currentValue = 0;
        console.log('목표 타입 변경 - 현재 건강 데이터:', currentHealthData);
        
        switch (watchedType) {
          case 'weight_loss':
          case 'weight_gain':
          case 'muscle_gain':
            currentValue = currentHealthData.latest.weight || 0;
            console.log('체중 관련 목표 - 현재값:', currentValue);
            break;
          case 'steps':
            currentValue = currentHealthData.latest.steps || 0;
            console.log('걸음수 목표 - 현재값:', currentValue);
            break;
          case 'sleep':
            currentValue = currentHealthData.latest.sleepHours || 0;
            console.log('수면 목표 - 현재값:', currentValue);
            break;
          case 'water_intake':
            currentValue = currentHealthData.latest.waterIntake || 0;
            console.log('물 섭취 목표 - 현재값:', currentValue);
            break;
          default:
            currentValue = 0;
        }
        setValue('currentValue', currentValue);
        console.log('설정된 현재값:', currentValue);
      } else {
        console.log('현재 건강 데이터가 없음 - 기본값 0 사용');
      }
    }
  }, [watchedType, currentHealthData, setValue]);

  // 현재 건강 데이터 로드
  const loadCurrentHealthData = async () => {
    try {
      console.log('현재 건강 데이터 로드 시작...');
      const response = await healthDataService.getCurrentHealthData();
      console.log('현재 건강 데이터 응답:', response);
      
      if (response && response.success) {
        console.log('현재 건강 데이터 설정:', response.data);
        console.log('latest 데이터:', response.data.latest);
        console.log('weight 값:', response.data.latest?.weight);
        console.log('steps 값:', response.data.latest?.steps);
        console.log('sleepHours 값:', response.data.latest?.sleepHours);
        console.log('waterIntake 값:', response.data.latest?.waterIntake);
        setCurrentHealthData(response.data);
      } else {
        console.warn('현재 건강 데이터 응답이 성공하지 않음:', response);
        setCurrentHealthData(null);
      }
    } catch (error) {
      console.error('현재 건강 데이터 로드 실패:', error);
      setCurrentHealthData(null);
      // 에러가 발생해도 목표 설정은 계속 가능하도록 함
    }
  };

  const loadGoals = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await goalService.getGoals();
      if (response.success) {
        // Page 객체에서 content 추출 또는 직접 배열 처리
        const goalsData = response.data?.content || response.data || [];
        setGoals(Array.isArray(goalsData) ? goalsData : []);
      } else {
        setError(response.message || '목표를 불러오는 중 오류가 발생했습니다.');
      }
    } catch (error) {
      console.error('목표 로드 실패:', error);
      if (error.response?.status === 401) {
        setError('로그인이 필요합니다. 다시 로그인해주세요.');
      } else if (error.response?.status === 500) {
        setError('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      } else {
        setError('목표를 불러오는 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
      }
    } finally {
      setLoading(false);
    }
  };

  // AI 목표 분석 함수
  const analyzeGoalWithAI = async (data) => {
    if (!data.type || !data.targetValue || !data.currentValue || !data.targetDate) {
      setAiFeedback('');
      return;
    }

    try {
      setAiLoading(true);
      setAiFeedback('');

      const goalData = {
        goalType: data.type,
        targetValue: data.targetValue,
        currentValue: data.currentValue,
        targetDate: data.targetDate
      };

      const response = await aiAnalysisService.analyzeGoal(goalData);

      if (response && response.success) {
        setAiFeedback(response.data);
      } else {
        setAiFeedback('AI 분석을 불러오는 중입니다...');
      }
    } catch (error) {
      console.error('AI 목표 분석 실패:', error);
      setAiFeedback('AI 분석을 불러오는 중입니다...');
    } finally {
      setAiLoading(false);
    }
  };

  // 목표 제출
  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 필수 필드 검증
      if (!data.type) {
        setError('목표 유형을 선택해주세요.');
        setLoading(false);
        return;
      }
      if (!data.title || data.title.trim() === '') {
        setError('목표 제목을 입력해주세요.');
        setLoading(false);
        return;
      }
      if (!data.targetValue || data.targetValue <= 0) {
        setError('목표값을 입력해주세요.');
        setLoading(false);
        return;
      }
      if (!data.targetDate) {
        setError('목표 날짜를 선택해주세요.');
        setLoading(false);
        return;
      }

      // 날짜 형식 변환 (YYYY-MM-DD -> YYYY-MM-DDTHH:mm:ss)
      const formattedData = {
        ...data,
        targetDate: `${data.targetDate}T23:59:59`
      };

      let response;
      if (editingGoal) {
        response = await goalService.updateGoal(editingGoal.id, formattedData);
      } else {
        response = await goalService.createGoal(formattedData);
      }

      if (response.success) {
        setSuccess(editingGoal ? '목표가 수정되었습니다.' : '목표가 생성되었습니다.');
        setShowForm(false);
        setEditingGoal(null);
        reset();
        loadGoals();
      } else {
        setError(response.message || '목표 저장에 실패했습니다.');
      }
    } catch (error) {
      console.error('목표 저장 에러:', error);
      if (error.response?.status === 401) {
        setError('로그인이 필요합니다. 다시 로그인해주세요.');
      } else if (error.response?.status === 400) {
        setError(error.response?.data?.message || '입력 데이터를 확인해주세요.');
      } else if (error.response?.status === 500) {
        setError('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      } else {
        setError('목표 저장 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
      }
    } finally {
      setLoading(false);
    }
  };

  // 목표 삭제
  const handleDelete = async (goalId) => {
    if (!window.confirm('정말로 이 목표를 삭제하시겠습니까?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await goalService.deleteGoal(goalId);
      if (response.success) {
        setSuccess('목표가 삭제되었습니다.');
        loadGoals();
      } else {
        setError(response.message || '목표 삭제에 실패했습니다.');
      }
    } catch (error) {
      console.error('목표 삭제 에러:', error);
      setError('목표 삭제 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 목표 편집
  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setValue('type', goal.type);
    setValue('title', goal.title);
    setValue('description', goal.description);
    setValue('targetValue', goal.targetValue);
    setValue('currentValue', goal.currentValue);
    // 날짜 형식 변환 (YYYY-MM-DDTHH:mm:ss -> YYYY-MM-DD)
    const dateOnly = goal.targetDate ? goal.targetDate.split('T')[0] : '';
    setValue('targetDate', dateOnly);
    setValue('priority', goal.priority);
    setShowForm(true);
  };

  // 진행률 업데이트
  const handleProgressUpdate = async (goalId, newValue) => {
    try {
      const response = await goalService.updateProgress(goalId, newValue);
      if (response.success) {
        setSuccess('진행률이 업데이트되었습니다.');
        loadGoals();
      } else {
        setError(response.message || '진행률 업데이트에 실패했습니다.');
      }
    } catch (error) {
      console.error('진행률 업데이트 에러:', error);
      setError('진행률 업데이트 중 오류가 발생했습니다.');
    }
  };

  // 진행률 계산
  const calculateProgress = (current, target) => {
    if (target === 0) return 0;
    return Math.min((current / target) * 100, 100);
  };

  // 진행률 상태
  const getProgressStatus = (progress) => {
    if (progress >= 100) return { status: '완료', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (progress >= 75) return { status: '거의 완료', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (progress >= 50) return { status: '진행 중', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    if (progress >= 25) return { status: '시작', color: 'text-orange-600', bgColor: 'bg-orange-100' };
    return { status: '시작 전', color: 'text-gray-600', bgColor: 'bg-gray-100' };
  };

  // 목표 타입별 아이콘
  const getGoalIcon = (type) => {
    const Icon = goalTypes[type]?.icon || FaBullseye;
    return <Icon className="h-6 w-6" />;
  };

  // 우선순위별 색상
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <FaBullseye className="mr-3 text-blue-600" />
                  목표 관리
                </h1>
                <p className="mt-2 text-gray-600">
                  건강한 목표를 설정하고 진행 상황을 체계적으로 관리해보세요
                </p>
                <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center">
                    <FaChartLine className="mr-1" />
                    총 {goals.length}개 목표
                  </span>
                  <span className="flex items-center">
                    <FaTrophy className="mr-1" />
                    완료된 목표: {goals.filter(g => calculateProgress(g.currentValue, g.targetValue) >= 100).length}개
                  </span>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowHealthDataBasedForm(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center transition-colors font-medium"
                >
                  <FaChartLine className="mr-2" />
                  건강데이터 기반 목표
                </button>
                <button
                  onClick={() => {
                    setShowForm(true);
                    setEditingGoal(null);
                    reset();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center transition-colors font-medium shadow-sm hover:shadow-md"
                >
                  <FaPlus className="h-4 w-4 mr-2" />
                  새 목표 추가
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 에러 및 성공 메시지 */}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <FaExclamationTriangle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-md bg-green-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <FaCheck className="h-5 w-5 text-green-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-800">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* 목표 폼 */}
        {showForm && (
          <div className="bg-white shadow-lg rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingGoal ? '목표 수정' : '새 목표 추가'}
            </h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    목표 유형 *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(goalTypes).map(([key, value]) => {
                      const Icon = value.icon;
                      const isSelected = watchedType === key;
                      return (
                        <div
                          key={key}
                          className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 shadow-md'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                          }`}
                          onClick={() => setValue('type', key)}
                        >
                          <input
                            type="radio"
                            {...register('type')}
                            value={key}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <Icon className={`mx-auto h-8 w-8 mb-2 ${value.color}`} />
                            <h3 className="text-sm font-medium text-gray-900">{value.label}</h3>
                            <p className="text-xs text-gray-500 mt-1">{value.unit}</p>
                          </div>
                          {isSelected && (
                            <div className="absolute top-2 right-2">
                              <div className="h-4 w-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <FaCheck className="h-2 w-2 text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {watchedType && goalTypes[watchedType] && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 mb-1">
                        <strong>설명:</strong> {goalTypes[watchedType].description}
                      </p>
                      <p className="text-sm text-blue-600">
                        <strong>팁:</strong> {goalTypes[watchedType].tips}
                      </p>
                    </div>
                  )}
                  {errors.type && (
                    <p className="mt-2 text-sm text-red-600">{errors.type.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    우선순위 *
                  </label>
                  <select
                    {...register('priority')}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                      errors.priority ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                  >
                    <option value="low">낮음</option>
                    <option value="medium">보통</option>
                    <option value="high">높음</option>
                  </select>
                  {errors.priority && (
                    <p className="mt-1 text-sm text-red-600">{errors.priority.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  목표 제목 *
                </label>
                <input
                  type="text"
                  {...register('title')}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.title ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                  }`}
                  placeholder="예: 5kg 감량하기"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  목표 설명 *
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.description ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                  }`}
                  placeholder="목표에 대한 자세한 설명을 입력해주세요"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    목표값 * ({goalTypes[watchedType]?.unit})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      {...register('targetValue', { valueAsNumber: true })}
                      className={`w-full px-3 py-2 pr-8 border rounded-md focus:outline-none focus:ring-2 ${
                        errors.targetValue ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder={goalTypes[watchedType]?.defaultTarget?.toString() || "0"}
                      min={goalTypes[watchedType]?.minValue || 0}
                      max={goalTypes[watchedType]?.maxValue || 1000}
                      step={watchedType === 'weight_loss' || watchedType === 'weight_gain' || watchedType === 'muscle_gain' ? 0.1 : 1}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">{goalTypes[watchedType]?.unit}</span>
                    </div>
                  </div>
                  {watchedType && goalTypes[watchedType] && (
                    <p className="mt-1 text-xs text-gray-500">
                      권장 범위: {goalTypes[watchedType].minValue} - {goalTypes[watchedType].maxValue} {goalTypes[watchedType].unit}
                    </p>
                  )}
                  {errors.targetValue && (
                    <p className="mt-1 text-sm text-red-600">{errors.targetValue.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    현재값 ({goalTypes[watchedType]?.unit})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      {...register('currentValue', { valueAsNumber: true })}
                      className={`w-full px-3 py-2 pr-8 border rounded-md focus:outline-none focus:ring-2 ${
                        errors.currentValue ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder="0"
                      min={0}
                      step={watchedType === 'weight_loss' || watchedType === 'weight_gain' || watchedType === 'muscle_gain' ? 0.1 : 1}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">{goalTypes[watchedType]?.unit}</span>
                    </div>
                  </div>
                  {currentHealthData && currentHealthData.latest ? (
                    <p className="mt-1 text-xs text-blue-600">
                      현재 건강 데이터에서 자동 설정됨
                      {watchedType && currentHealthData.latest[watchedType === 'weight_loss' || watchedType === 'weight_gain' || watchedType === 'muscle_gain' ? 'weight' : 
                        watchedType === 'steps' ? 'steps' : 
                        watchedType === 'sleep' ? 'sleepHours' : 
                        watchedType === 'water_intake' ? 'waterIntake' : ''] && 
                        ` (최신값: ${currentHealthData.latest[watchedType === 'weight_loss' || watchedType === 'weight_gain' || watchedType === 'muscle_gain' ? 'weight' : 
                        watchedType === 'steps' ? 'steps' : 
                        watchedType === 'sleep' ? 'sleepHours' : 
                        watchedType === 'water_intake' ? 'waterIntake' : '']}${goalTypes[watchedType]?.unit || ''})`}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-gray-500">
                      건강 데이터가 없습니다. 수동으로 입력해주세요.
                    </p>
                  )}
                  {errors.currentValue && (
                    <p className="mt-1 text-sm text-red-600">{errors.currentValue.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    목표 날짜 *
                  </label>
                  <input
                    type="date"
                    {...register('targetDate')}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                      errors.targetDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                  />
                  {errors.targetDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.targetDate.message}</p>
                  )}
              </div>
        </div>

        {/* AI 목표 분석 피드백 */}
        {watchedType && watchedTargetValue && watchedCurrentValue && watchedTargetDate && (
          <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {aiLoading ? (
                  <FaSpinner className="h-5 w-5 text-purple-600 animate-spin" />
                ) : (
                  <FaBullseye className="h-5 w-5 text-purple-600" />
                )}
              </div>
              <div className="ml-3 flex-1">
                <h4 className="text-sm font-medium text-purple-900 mb-1">
                  AI 목표 분석
                </h4>
                {aiLoading ? (
                  <p className="text-sm text-purple-700">목표 설정을 분석하고 있습니다...</p>
                ) : aiFeedback ? (
                  <p className="text-sm text-purple-800 leading-relaxed">{aiFeedback}</p>
                ) : (
                  <p className="text-sm text-purple-700">목표를 입력하면 AI가 분석해드립니다.</p>
                )}
              </div>
            </div>
          </div>
        )}

              <div className="flex justify-end space-x-4">
          <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingGoal(null);
                    reset();
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
          >
            취소
          </button>
          <button
                  type="submit"
                  disabled={loading || !isValid}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-colors shadow-sm hover:shadow-md"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      처리중...
                    </>
                  ) : (
                    <>
                      <FaCheck className="mr-2" />
                      {editingGoal ? '목표 수정' : '목표 생성'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 목표 목록 */}
        {loading && !showForm ? (
          <div className="flex justify-center items-center py-12">
            <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
          </div>
        ) : goals.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <FaBullseye className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">아직 설정된 목표가 없습니다</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              건강한 삶을 위한 목표를 설정하고 꾸준히 관리해보세요.<br />
              체중, 운동, 수면 등 다양한 목표를 설정할 수 있습니다.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm hover:shadow-md"
            >
              <FaPlus className="mr-2" />
              첫 번째 목표 만들기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => {
              const progress = calculateProgress(goal.currentValue, goal.targetValue);
              const progressStatus = getProgressStatus(progress);
              const goalType = goalTypes[goal.type];
              const Icon = goalType?.icon || FaBullseye;

              return (
                <div key={goal.id} className="bg-white shadow-lg rounded-lg p-6 hover:shadow-xl transition-shadow duration-300">
                  {/* 헤더 */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-3 rounded-xl ${goalType?.bgColor || 'bg-gray-100'}`}>
                        <Icon className={`h-6 w-6 ${goalType?.color || 'text-gray-600'}`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{goal.title}</h3>
                        <p className="text-sm text-gray-500">{goalType?.label}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(goal)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="목표 수정"
                      >
                        <FaEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="목표 삭제"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* 목표 정보 */}
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">{goal.description}</p>
                    <div className="flex items-center space-x-2 mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
                        {goal.priority === 'high' ? '높음' : goal.priority === 'medium' ? '보통' : '낮음'} 우선순위
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${progressStatus.bgColor} ${progressStatus.color}`}>
                        {progressStatus.status}
                      </span>
                    </div>
                  </div>

                  {/* 진행률 */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-medium text-gray-700">진행률</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold text-gray-900">{progress.toFixed(1)}%</span>
                        {progress >= 100 && <FaTrophy className="h-4 w-4 text-yellow-500" />}
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ${
                          progress >= 100 ? 'bg-gradient-to-r from-green-400 to-green-600' :
                          progress >= 75 ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                          progress >= 50 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                          'bg-gradient-to-r from-red-400 to-red-600'
                        }`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span className="font-medium">{goal.currentValue} {goalType?.unit}</span>
                      <span className="text-gray-500">/ {goal.targetValue} {goalType?.unit}</span>
                    </div>
                  </div>

                  {/* 목표 날짜 및 상태 */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-600">
                        <FaCalendarAlt className="h-4 w-4 mr-2" />
                        <span>목표 날짜: {new Date(goal.targetDate).toLocaleDateString()}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {goal.status === 'ACTIVE' ? '진행중' : goal.status === 'COMPLETED' ? '완료' : '일시정지'}
                      </div>
                    </div>
                  </div>

                  {/* 진행률 업데이트 */}
                  <div className="border-t pt-4">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1">
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            현재값 업데이트 ({goalType?.unit})
                          </label>
                          <input
                            type="number"
                            placeholder={`현재 ${goalType?.unit} 입력`}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                            min={0}
                            step={goal.type === 'weight_loss' || goal.type === 'weight_gain' || goal.type === 'muscle_gain' ? 0.1 : 1}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                const newValue = parseFloat(e.target.value);
                                if (!isNaN(newValue) && newValue >= 0) {
                                  handleProgressUpdate(goal.id, newValue);
                                  e.target.value = '';
                                }
                              }
                            }}
                          />
                        </div>
                        <div className="flex flex-col justify-end">
                          <button
                            onClick={() => {
                              const input = document.querySelector(`input[placeholder="현재 ${goalType?.unit} 입력"]`);
                              const newValue = parseFloat(input.value);
                              if (!isNaN(newValue) && newValue >= 0) {
                                handleProgressUpdate(goal.id, newValue);
                                input.value = '';
                              }
                            }}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 transition-colors font-medium"
                          >
                            업데이트
                          </button>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        💡 현재값을 입력하고 업데이트 버튼을 클릭하거나 Enter를 누르세요
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
