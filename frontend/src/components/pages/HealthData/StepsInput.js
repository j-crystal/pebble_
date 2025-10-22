import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaRunning, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaFire,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaInfoCircle,
  FaLightbulb
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';
import aiAnalysisService from '../../../services/aiAnalysisService';

// 걸음수 데이터 스키마
const stepsSchema = z.object({
  steps: z.number().min(0, '걸음수는 0 이상이어야 합니다').max(100000, '걸음수는 100,000 이하여야 합니다'),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요'),
  notes: z.string().max(500, '메모는 500자 이하여야 합니다').optional()
});

export default function StepsInput() {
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
    resolver: zodResolver(stepsSchema),
    defaultValues: {
      steps: 0,
      recordDate: new Date().toISOString().split('T')[0],
      notes: ''
    },
    mode: 'onChange'
  });

  const watchedSteps = watch('steps');

  // AI 분석 함수
  const analyzeStepsWithAI = async (steps) => {
    if (!steps || steps <= 0) {
      setAiFeedback('');
      return;
    }

    try {
      setAiLoading(true);
      setAiFeedback('');
      
      const response = await aiAnalysisService.analyzeSteps(steps);
      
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

  // 걸음수 입력 시 AI 분석 호출
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (watchedSteps && watchedSteps > 0) {
        analyzeStepsWithAI(watchedSteps);
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [watchedSteps]);

  // 목표 및 통계 상태
  const [goalSteps, setGoalSteps] = useState(10000);
  const [currentSteps, setCurrentSteps] = useState(0);
  const [stepsHistory, setStepsHistory] = useState([]);
  const [averageSteps, setAverageSteps] = useState(0);
  const [todayProgress, setTodayProgress] = useState(0);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadStepsData();
  }, [navigate]);

  // 걸음수 데이터 로드
  const loadStepsData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'steps',
        limit: 30
      });
      
      if (response.success && response.data) {
        const stepsData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setStepsHistory(stepsData);
        
        if (stepsData.length > 0) {
          // 평균 걸음수 계산
          const totalSteps = stepsData.reduce((sum, item) => sum + (item.steps || 0), 0);
          const average = totalSteps / stepsData.length;
          setAverageSteps(average);
          
          // 오늘 진행도 계산
          const today = new Date().toISOString().split('T')[0];
          const todayData = stepsData.find(item => {
            const itemDate = new Date(item.recordDate).toISOString().split('T')[0];
            return itemDate === today;
          });
          if (todayData) {
            setCurrentSteps(todayData.steps);
            setTodayProgress((todayData.steps / goalSteps) * 100);
          }
        }
      }
    } catch (error) {
      console.error('걸음수 데이터 로드 실패:', error);
      setError('걸음수 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 걸음수 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const stepsData = {
        steps: data.steps,
        recordDate: data.recordDate + 'T00:00:00', // ISO 형식으로 보내기
        notes: data.notes || ''
      };

      console.log('걸음수 데이터 저장 요청:', stepsData);
      console.log('걸음수:', data.steps);
      console.log('기록 날짜:', data.recordDate + 'T00:00:00');

      const response = await healthDataService.createHealthData(stepsData);
      console.log('걸음수 데이터 저장 응답:', response);
      
      if (response.success) {
        setSuccess('걸음수가 성공적으로 저장되었습니다!');
        
        // 폼 초기화
        reset();
        
        // 데이터 다시 로드
        loadStepsData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '걸음수 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('걸음수 저장 실패:', error);
      setError('걸음수 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 py-8">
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
                  <FaRunning className="mr-3 text-green-600" />
                  걸음수 기록
                </h1>
                <p className="text-gray-600 mt-1">매일의 걸음수를 기록해보세요</p>
              </div>
            </div>
          </div>
        </div>

        {/* 에러 및 성공 메시지 */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <FaExclamationTriangle className="text-red-600 mr-3 mt-0.5 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start">
            <FaCheckCircle className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
            <p className="text-green-700">{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 입력 폼 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* 걸음수 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    걸음수 (걸음) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      {...register('steps', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.steps ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                      }`}
                      placeholder="걸음수를 입력해주세요"
                      min="0"
                      max="100000"
                      step="100"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">걸음</span>
                    </div>
                  </div>
                  {errors.steps && (
                    <p className="mt-1 text-sm text-red-600">{errors.steps.message}</p>
                  )}
                  
                  {/* AI 피드백 */}
                  {watchedSteps && watchedSteps > 0 && (
                    <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          {aiLoading ? (
                            <FaSpinner className="h-5 w-5 text-green-600 animate-spin" />
                          ) : (
                            <FaLightbulb className="h-5 w-5 text-green-600" />
                          )}
                        </div>
                        <div className="ml-3 flex-1">
                          <h4 className="text-sm font-medium text-green-900 mb-1">
                            AI 걸음수 분석
                          </h4>
                          {aiLoading ? (
                            <p className="text-sm text-green-700">걸음수 데이터를 분석하고 있습니다...</p>
                          ) : aiFeedback ? (
                            <p className="text-sm text-green-800 leading-relaxed">{aiFeedback}</p>
                          ) : (
                            <p className="text-sm text-green-700">걸음수를 입력하면 AI가 분석해드립니다.</p>
                          )}
                        </div>
                      </div>
                    </div>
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
                      errors.recordDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                    }`}
                  />
                  {errors.recordDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.recordDate.message}</p>
                  )}
                </div>

                {/* 메모 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    메모 (선택)
                  </label>
                  <textarea
                    {...register('notes')}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                    }`}
                    placeholder="오늘 걸음수에 대한 메모"
                    rows="3"
                  />
                  {errors.notes && (
                    <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
                  )}
                </div>

                {/* 버튼 */}
                <div className="flex justify-end space-x-4 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      setError('');
                      setSuccess('');
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    <FaTimes className="inline mr-2" />
                    초기화
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !isValid}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-colors shadow-sm hover:shadow-md"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        저장하기
                      </>
                    )}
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
                <FaChartLine className="mr-2 text-green-600" />
                걸음수 현황
              </h3>
              
              <div className="space-y-4">
                {/* 현재 걸음수 */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">현재 걸음수</div>
                  <div className="text-2xl font-bold text-green-600">
                    {watchedSteps ? watchedSteps.toLocaleString() : 0}
                  </div>
                </div>

                {/* 목표 걸음수 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">일일 목표</div>
                  <div className="text-lg font-semibold text-gray-900">{goalSteps.toLocaleString()}</div>
                </div>

                {/* 평균 걸음수 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">평균 걸음수</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {isNaN(averageSteps) ? '0' : averageSteps.toLocaleString()}
                  </div>
                </div>

                {/* 진행도 */}
                {currentSteps > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">오늘 진행도</div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${Math.min(todayProgress, 100)}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-600 mt-2">
                      {Math.round(todayProgress)}% 완료
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                건강한 걸음수 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>하루 10,000걸음을 목표로 하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>천천히 걷기만으로도 충분합니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>계단을 이용하고 멀리 주차하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>편한 운동화를 신고 다니세요.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 최근 기록 */}
        {stepsHistory.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FaHistory className="mr-2 text-green-600" />
              최근 기록
            </h3>
            
            <div className="space-y-2">
              {stepsHistory.slice(0, 10).map((record, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div>
                    <div className="font-medium text-gray-900">
                      {record.steps ? record.steps.toLocaleString() : 0}걸음
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(record.recordDate).toLocaleDateString('ko-KR')}
                    </div>
                  </div>
                  <div className="text-right">
                    {record.notes && (
                      <div className="text-xs text-gray-600 max-w-xs truncate">
                        {record.notes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
