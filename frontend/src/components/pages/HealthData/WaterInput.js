import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaTint, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaPlus, FaMinus, FaGlassWater,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaInfoCircle,
  FaLightbulb, FaThermometerHalf, FaHeart, FaBrain, FaDroplet
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';
import aiAnalysisService from '../../../services/aiAnalysisService';

// 물 섭취량 데이터 스키마
const waterSchema = z.object({
  waterIntake: z.number().min(0, '물 섭취량은 0L 이상이어야 합니다').max(10, '물 섭취량은 10L 이하여야 합니다'),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요'),
  notes: z.string().max(500, '메모는 500자 이하여야 합니다').optional()
});

export default function WaterInput() {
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
    resolver: zodResolver(waterSchema),
    defaultValues: {
      waterIntake: 0,
      recordDate: new Date().toISOString().split('T')[0],
      notes: ''
    },
    mode: 'onChange'
  });

  const watchedWaterIntake = watch('waterIntake');

  // AI 분석 함수
  const analyzeWaterWithAI = async (waterIntake) => {
    if (!waterIntake || waterIntake <= 0) {
      setAiFeedback('');
      return;
    }

    try {
      setAiLoading(true);
      setAiFeedback('');
      
      const response = await aiAnalysisService.analyzeWater(waterIntake);
      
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

  // 물 섭취량 입력 시 AI 분석 호출
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (watchedWaterIntake && watchedWaterIntake > 0) {
        analyzeWaterWithAI(watchedWaterIntake);
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [watchedWaterIntake]);

  // 목표 및 통계 상태
  const [goalWaterIntake, setGoalWaterIntake] = useState(2.5);
  const [currentWaterIntake, setCurrentWaterIntake] = useState(0);
  const [waterHistory, setWaterHistory] = useState([]);
  const [averageWaterIntake, setAverageWaterIntake] = useState(0);
  const [todayProgress, setTodayProgress] = useState(0);

  // 빠른 입력 버튼들
  const quickAmounts = [0.2, 0.5, 1.0, 1.5, 2.0];

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadWaterData();
  }, [navigate]);

  // 물 섭취량 데이터 로드
  const loadWaterData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'water_intake',
        limit: 30
      });
      
      if (response.success && response.data) {
        const waterData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setWaterHistory(waterData);
        
        if (waterData.length > 0) {
          // 평균 물 섭취량 계산
          const totalWater = waterData.reduce((sum, item) => sum + item.waterIntake, 0);
          const average = totalWater / waterData.length;
          setAverageWaterIntake(average);
          
          // 오늘의 물 섭취량 확인
          const today = new Date().toISOString().split('T')[0];
          const todayData = waterData.find(item => item.recordDate === today);
          if (todayData) {
            setCurrentWaterIntake(todayData.waterIntake);
            setTodayProgress((todayData.waterIntake / goalWaterIntake) * 100);
          }
        }
      }
    } catch (error) {
      console.error('물 섭취량 데이터 로드 실패:', error);
      setError('물 섭취량 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 물 섭취량 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const waterData = {
        waterIntake: data.waterIntake,
        recordDate: data.recordDate + 'T00:00:00', // ISO 형식으로 보내기
        notes: data.notes || ''
      };

      const response = await healthDataService.createHealthData(waterData);
      
      if (response.success) {
        setSuccess('물 섭취량이 성공적으로 저장되었습니다!');
        
        // 폼 초기화
        reset();
        
        // 데이터 다시 로드
        loadWaterData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '물 섭취량 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('물 섭취량 저장 실패:', error);
      setError('물 섭취량 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 빠른 입력 처리
  const handleQuickAdd = (amount) => {
    const currentAmount = watchedWaterIntake || 0;
    const newAmount = currentAmount + amount;
    setValue('waterIntake', Math.min(newAmount, 10)); // 최대 10L 제한
  };

  // 물 섭취량 상태 판정
  const getWaterIntakeStatus = (intake, goal) => {
    const percentage = (intake / goal) * 100;
    if (percentage >= 100) return { status: '목표 달성', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (percentage >= 80) return { status: '거의 달성', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (percentage >= 60) return { status: '진행 중', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { status: '부족', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  const waterStatus = getWaterIntakeStatus(watchedWaterIntake, goalWaterIntake);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100 py-8">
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
                  <FaTint className="mr-3 text-cyan-600" />
                  물 섭취량 기록
                </h1>
                <p className="text-gray-600 mt-1">충분한 수분 섭취를 위한 데이터를 입력해주세요</p>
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
                <FaEdit className="mr-2 text-cyan-600" />
                물 섭취량 입력
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* 물 섭취량 입력 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    물 섭취량 (L) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      {...register('waterIntake', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.waterIntake ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-cyan-200'
                      }`}
                      placeholder="예: 2.5"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">L</span>
                    </div>
                  </div>
                  {errors.waterIntake && (
                    <p className="mt-1 text-sm text-red-600">{errors.waterIntake.message}</p>
                  )}
                  
                  {/* AI 피드백 */}
                  {watchedWaterIntake && watchedWaterIntake > 0 && (
                    <div className="mt-3 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          {aiLoading ? (
                            <FaSpinner className="h-5 w-5 text-cyan-600 animate-spin" />
                          ) : (
                            <FaLightbulb className="h-5 w-5 text-cyan-600" />
                          )}
                        </div>
                        <div className="ml-3 flex-1">
                          <h4 className="text-sm font-medium text-cyan-900 mb-1">
                            AI 물 섭취 분석
                          </h4>
                          {aiLoading ? (
                            <p className="text-sm text-cyan-700">물 섭취 데이터를 분석하고 있습니다...</p>
                          ) : aiFeedback ? (
                            <p className="text-sm text-cyan-800 leading-relaxed">{aiFeedback}</p>
                          ) : (
                            <p className="text-sm text-cyan-700">물 섭취량을 입력하면 AI가 분석해드립니다.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 빠른 입력 버튼들 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    빠른 입력
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {quickAmounts.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => handleQuickAdd(amount)}
                        className="p-3 bg-cyan-50 border border-cyan-200 rounded-lg hover:bg-cyan-100 transition-colors text-center"
                      >
                        <div className="text-sm font-medium text-cyan-700">+{amount}L</div>
                        <div className="text-xs text-cyan-600">
                          {amount === 0.2 ? '컵 1잔' : 
                           amount === 0.5 ? '물병 1개' : 
                           amount === 1.0 ? '물병 2개' : 
                           amount === 1.5 ? '물병 3개' : '물병 4개'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 현재 섭취량 표시 */}
                {watchedWaterIntake > 0 && (
                  <div className="p-4 bg-cyan-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">현재 섭취량</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${waterStatus.bgColor} ${waterStatus.color}`}>
                        {waterStatus.status}
                      </span>
                    </div>
                    <div className="text-2xl font-bold text-cyan-600">{watchedWaterIntake}L</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-cyan-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((watchedWaterIntake / goalWaterIntake) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      목표: {goalWaterIntake}L ({(watchedWaterIntake / goalWaterIntake * 100).toFixed(0)}%)
                    </div>
                  </div>
                )}

                {/* 기록 날짜 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    기록 날짜 *
                  </label>
                  <input
                    type="date"
                    {...register('recordDate')}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.recordDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-cyan-200'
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
                      errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-cyan-200'
                    }`}
                    placeholder="물 섭취에 대한 특별한 메모나 느낌을 기록해보세요..."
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
                    className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장 중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        물 섭취량 저장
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
                <FaChartLine className="mr-2 text-cyan-600" />
                수분 섭취 현황
              </h3>
              
              <div className="space-y-4">
                {/* 오늘의 진행률 */}
                <div className="p-4 bg-cyan-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-2">오늘의 목표</div>
                  <div className="text-2xl font-bold text-cyan-600">{currentWaterIntake}L / {goalWaterIntake}L</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-cyan-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(todayProgress, 100)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {todayProgress.toFixed(0)}% 완료
                  </div>
                </div>

                {/* 평균 섭취량 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">최근 평균</div>
                  <div className="text-lg font-semibold text-gray-900">{averageWaterIntake.toFixed(1)}L</div>
                </div>

                {/* 권장 섭취량 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">권장 섭취량</div>
                  <div className="text-lg font-semibold text-gray-900">2-3L</div>
                </div>
              </div>
            </div>

            {/* 수분 섭취 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                수분 섭취 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-cyan-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>아침에 일어나자마자 물 한 잔을 마시면 신진대사가 활발해집니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-cyan-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>식사 30분 전에 물을 마시면 소화에 도움이 됩니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-cyan-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>운동 전후로 충분한 수분을 섭취하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-cyan-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>소변 색깔이 연한 노란색이면 적절한 수분 섭취 상태입니다.</span>
                </div>
              </div>
            </div>

            {/* 최근 기록 */}
            {waterHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaHistory className="mr-2 text-green-600" />
                  최근 기록
                </h3>
                
                <div className="space-y-2">
                  {waterHistory.slice(0, 5).map((record, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">{record.waterIntake}L</div>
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