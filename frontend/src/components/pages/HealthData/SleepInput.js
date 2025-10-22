import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaBed, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaMoon, FaSun, FaStar, FaHeart,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaInfoCircle,
  FaLightbulb, FaThermometerHalf, FaEye, FaBrain
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';
import aiAnalysisService from '../../../services/aiAnalysisService';

// 수면 데이터 스키마
const sleepSchema = z.object({
  bedtime: z.string().min(1, '취침 시간을 입력해주세요'),
  wakeTime: z.string().min(1, '기상 시간을 입력해주세요'),
  sleepQuality: z.number().min(1, '수면 품질을 선택해주세요').max(10, '수면 품질은 1-10 사이여야 합니다'),
  sleepNotes: z.string().max(500, '메모는 500자 이하여야 합니다').optional(),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요')
});

export default function SleepInput() {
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
    resolver: zodResolver(sleepSchema),
    defaultValues: {
      bedtime: '',
      wakeTime: '',
      sleepQuality: 5,
      sleepNotes: '',
      recordDate: new Date().toISOString().split('T')[0]
    },
    mode: 'onChange'
  });

  const watchedBedtime = watch('bedtime');
  const watchedWakeTime = watch('wakeTime');
  const watchedSleepQuality = watch('sleepQuality');

  // 수면 시간 계산 및 AI 분석
  const calculateSleepHours = (bedtime, wakeTime) => {
    if (!bedtime || !wakeTime) return 0;
    
    const bedTime = new Date(`2000-01-01T${bedtime}`);
    const wakeUpTime = new Date(`2000-01-01T${wakeTime}`);
    
    if (wakeUpTime <= bedTime) {
      wakeUpTime.setDate(wakeUpTime.getDate() + 1);
    }
    
    return (wakeUpTime - bedTime) / (1000 * 60 * 60);
  };

  const currentSleepHours = calculateSleepHours(watchedBedtime, watchedWakeTime);

  // AI 분석 함수
  const analyzeSleepWithAI = async (sleepHours) => {
    if (!sleepHours || sleepHours <= 0) {
      setAiFeedback('');
      return;
    }

    try {
      setAiLoading(true);
      setAiFeedback('');
      
      const response = await aiAnalysisService.analyzeSleep(sleepHours);
      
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

  // 수면 시간 변경 시 AI 분석 호출
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (currentSleepHours > 0) {
        analyzeSleepWithAI(currentSleepHours);
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [currentSleepHours]);

  // 목표 및 통계 상태
  const [goalSleepHours, setGoalSleepHours] = useState(8.0);
  const [averageSleepHours, setAverageSleepHours] = useState(7.2);
  const [sleepHistory, setSleepHistory] = useState([]);
  const [sleepScore, setSleepScore] = useState(0);
  const [sleepEfficiency, setSleepEfficiency] = useState(0);
  const [calculatedSleepHours, setCalculatedSleepHours] = useState(0);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadSleepData();
  }, [navigate]);

  // 수면 시간 자동 계산
  useEffect(() => {
    if (watchedBedtime && watchedWakeTime) {
      const bedtime = new Date(`2000-01-01T${watchedBedtime}`);
      const wakeTime = new Date(`2000-01-01T${watchedWakeTime}`);
      
      // 다음날 기상인 경우 처리
      if (wakeTime <= bedtime) {
        wakeTime.setDate(wakeTime.getDate() + 1);
      }
      
      const sleepHours = (wakeTime - bedtime) / (1000 * 60 * 60);
      setCalculatedSleepHours(sleepHours);
    }
  }, [watchedBedtime, watchedWakeTime]);

  // 수면 데이터 로드
  const loadSleepData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'sleep',
        limit: 30
      });
      
      if (response.success && response.data) {
        const sleepData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setSleepHistory(sleepData);
        
        if (sleepData.length > 0) {
          // 평균 수면 시간 계산 - 백엔드에서 sleepHours로 저장된 값 사용
          const totalSleepHours = sleepData.reduce((sum, item) => {
            // sleepHours가 있으면 직접 사용, 없으면 bedtime/wakeTime으로 계산
            if (item.sleepHours && item.sleepHours > 0) {
              return sum + parseFloat(item.sleepHours);
            } else if (item.bedtime && item.wakeTime) {
              const bedtime = new Date(`2000-01-01T${item.bedtime}`);
              const wakeTime = new Date(`2000-01-01T${item.wakeTime}`);
              if (wakeTime <= bedtime) {
                wakeTime.setDate(wakeTime.getDate() + 1);
              }
              return sum + (wakeTime - bedtime) / (1000 * 60 * 60);
            }
            return sum;
          }, 0);
          
          const average = totalSleepHours / sleepData.length;
          setAverageSleepHours(isNaN(average) ? 0 : average);
          
          // 수면 점수 계산
          const totalQuality = sleepData.reduce((sum, item) => sum + (item.sleepQuality || 0), 0);
          const avgQuality = totalQuality / sleepData.length;
          setSleepScore(isNaN(avgQuality) ? 0 : avgQuality);
        }
      }
    } catch (error) {
      console.error('수면 데이터 로드 실패:', error);
      setError('수면 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 수면 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const sleepData = {
        sleepHours: calculateSleepHours(data.bedtime, data.wakeTime),
        sleepQuality: data.sleepQuality,
        notes: data.sleepNotes || '',
        recordDate: data.recordDate + 'T00:00:00' // ISO 형식으로 보내기
      };

      console.log('수면 데이터 저장 요청:', sleepData);
      console.log('취침 시간:', data.bedtime);
      console.log('기상 시간:', data.wakeTime);
      console.log('계산된 수면 시간:', calculateSleepHours(data.bedtime, data.wakeTime));
      console.log('수면 품질:', data.sleepQuality);
      console.log('기록 날짜:', data.recordDate + 'T00:00:00');

      const response = await healthDataService.createHealthData(sleepData);
      console.log('수면 데이터 저장 응답:', response);
      
      if (response.success) {
        setSuccess('수면 데이터가 성공적으로 저장되었습니다!');
        
        // 폼 초기화
        reset();
        
        // 데이터 다시 로드
        loadSleepData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '수면 데이터 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('수면 데이터 저장 실패:', error);
      setError('수면 데이터 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 수면 품질 상태 판정
  const getSleepQualityStatus = (quality) => {
    if (quality >= 8) return { status: '매우 좋음', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (quality >= 6) return { status: '좋음', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (quality >= 4) return { status: '보통', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { status: '나쁨', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  // 수면 시간 상태 판정
  const getSleepHoursStatus = (hours) => {
    if (hours >= 7 && hours <= 9) return { status: '적정', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (hours >= 6 && hours < 7) return { status: '부족', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    if (hours < 6) return { status: '심각한 부족', color: 'text-red-600', bgColor: 'bg-red-100' };
    return { status: '과다', color: 'text-orange-600', bgColor: 'bg-orange-100' };
  };

  const sleepQualityStatus = getSleepQualityStatus(watchedSleepQuality);
  const sleepHoursStatus = getSleepHoursStatus(calculatedSleepHours);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 py-8">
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
                  <FaBed className="mr-3 text-indigo-600" />
                  수면 기록
                </h1>
                <p className="text-gray-600 mt-1">건강한 수면 패턴을 위한 데이터를 입력해주세요</p>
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
                <FaEdit className="mr-2 text-indigo-600" />
                수면 데이터 입력
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* 취침 시간 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    취침 시간 *
                  </label>
                  <div className="relative">
                    <input
                      type="time"
                      {...register('bedtime')}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.bedtime ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-200'
                      }`}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <FaMoon className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                  {errors.bedtime && (
                    <p className="mt-1 text-sm text-red-600">{errors.bedtime.message}</p>
                  )}
                </div>

                {/* 기상 시간 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    기상 시간 *
                  </label>
                  <div className="relative">
                    <input
                      type="time"
                      {...register('wakeTime')}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.wakeTime ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-200'
                      }`}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <FaSun className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                  {errors.wakeTime && (
                    <p className="mt-1 text-sm text-red-600">{errors.wakeTime.message}</p>
                  )}
                </div>

                {/* 수면 시간 표시 및 AI 피드백 */}
                {currentSleepHours > 0 && (
                  <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-indigo-900">
                        계산된 수면 시간: {currentSleepHours.toFixed(1)}시간
                      </h4>
                      <div className="flex items-center">
                        {currentSleepHours >= 7 && currentSleepHours <= 9 ? (
                          <FaCheck className="h-4 w-4 text-green-500" />
                        ) : (
                          <FaExclamationTriangle className="h-4 w-4 text-yellow-500" />
                        )}
                      </div>
                    </div>
                    
                    {/* AI 피드백 */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        {aiLoading ? (
                          <FaSpinner className="h-5 w-5 text-indigo-600 animate-spin" />
                        ) : (
                          <FaLightbulb className="h-5 w-5 text-indigo-600" />
                        )}
                      </div>
                      <div className="ml-3 flex-1">
                        <h4 className="text-sm font-medium text-indigo-900 mb-1">
                          AI 수면 분석
                        </h4>
                        {aiLoading ? (
                          <p className="text-sm text-indigo-700">수면 데이터를 분석하고 있습니다...</p>
                        ) : aiFeedback ? (
                          <p className="text-sm text-indigo-800 leading-relaxed">{aiFeedback}</p>
                        ) : (
                          <p className="text-sm text-indigo-700">수면 시간을 입력하면 AI가 분석해드립니다.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}


                {/* 수면 품질 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    수면 품질 (1-10) *
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      {...register('sleepQuality', { valueAsNumber: true })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">매우 나쁨</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold text-gray-900">{watchedSleepQuality}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${sleepQualityStatus.bgColor} ${sleepQualityStatus.color}`}>
                          {sleepQualityStatus.status}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">매우 좋음</span>
                    </div>
                  </div>
                  {errors.sleepQuality && (
                    <p className="mt-1 text-sm text-red-600">{errors.sleepQuality.message}</p>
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
                      errors.recordDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-200'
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
                    {...register('sleepNotes')}
                    rows={3}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.sleepNotes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-200'
                    }`}
                    placeholder="수면에 영향을 준 요인이나 특별한 느낌을 기록해보세요..."
                  />
                  {errors.sleepNotes && (
                    <p className="mt-1 text-sm text-red-600">{errors.sleepNotes.message}</p>
                  )}
                </div>

                {/* 저장 버튼 */}
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={loading || !isValid}
                    className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장 중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        수면 기록 저장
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
                <FaChartLine className="mr-2 text-indigo-600" />
                수면 현황
              </h3>
              
              <div className="space-y-4">
                {/* 평균 수면 시간 */}
                <div className="p-4 bg-indigo-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">최근 평균 수면</div>
                  <div className="text-2xl font-bold text-indigo-600">
                    {isNaN(averageSleepHours) ? '0시간 0분' : `${Math.floor(averageSleepHours)}시간 ${Math.round((averageSleepHours % 1) * 60)}분`}
                  </div>
                </div>

                {/* 수면 점수 */}
                {sleepScore > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-1">평균 수면 품질</div>
                    <div className="text-2xl font-bold text-gray-900">{sleepScore.toFixed(1)}/10</div>
                  </div>
                )}

                {/* 목표 수면 시간 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">권장 수면 시간</div>
                  <div className="text-lg font-semibold text-gray-900">7-9시간</div>
                </div>
              </div>
            </div>

            {/* 수면 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                수면 개선 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>규칙적인 취침 시간을 유지하면 수면의 질이 향상됩니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>잠들기 1시간 전에는 스마트폰 사용을 줄이세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>적당한 온도(18-22°C)와 어두운 환경이 좋습니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>카페인은 오후 2시 이후 섭취를 피하세요.</span>
                </div>
              </div>
            </div>

            {/* 최근 기록 */}
            {sleepHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaHistory className="mr-2 text-green-600" />
                  최근 기록
                </h3>
                
                <div className="space-y-2">
                  {sleepHistory.slice(0, 5).map((record, index) => {
                    // sleepHours가 있으면 직접 사용, 없으면 bedtime/wakeTime으로 계산
                    let sleepHours = 0;
                    if (record.sleepHours && record.sleepHours > 0) {
                      sleepHours = parseFloat(record.sleepHours);
                    } else if (record.bedtime && record.wakeTime) {
                      const bedtime = new Date(`2000-01-01T${record.bedtime}`);
                      const wakeTime = new Date(`2000-01-01T${record.wakeTime}`);
                      if (wakeTime <= bedtime) {
                        wakeTime.setDate(wakeTime.getDate() + 1);
                      }
                      sleepHours = (wakeTime - bedtime) / (1000 * 60 * 60);
                    }
                    
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">
                            {isNaN(sleepHours) ? '0시간 0분' : `${Math.floor(sleepHours)}시간 ${Math.round((sleepHours % 1) * 60)}분`}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(record.recordDate).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            품질: {record.sleepQuality}/10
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