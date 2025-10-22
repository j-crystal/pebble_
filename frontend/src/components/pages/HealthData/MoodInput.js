import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaSmile, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaHeart, FaBrain, FaSun, FaMoon,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaInfoCircle,
  FaLightbulb, FaThermometerHalf, FaStar, FaThumbsUp, FaThumbsDown,
  FaMeh, FaFrown, FaGrin, FaLaugh, FaAngry, FaSadTear
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';

// 기분 데이터 스키마
const moodSchema = z.object({
  mood: z.enum(['very_happy', 'happy', 'neutral', 'sad', 'very_sad'], {
    errorMap: () => ({ message: '기분을 선택해주세요.' })
  }),
  energy: z.number().min(1, '에너지 레벨은 1 이상이어야 합니다').max(10, '에너지 레벨은 10 이하여야 합니다'),
  stress: z.number().min(1, '스트레스 레벨은 1 이상이어야 합니다').max(10, '스트레스 레벨은 10 이하여야 합니다'),
  sleepQuality: z.number().min(1, '수면 품질은 1 이상이어야 합니다').max(10, '수면 품질은 10 이하여야 합니다'),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요'),
  notes: z.string().max(500, '메모는 500자 이하여야 합니다').optional()
});

// 기분별 설정
const moodTypes = {
  very_happy: { 
    label: '매우 좋음', 
    icon: FaLaugh, 
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    emoji: '😄'
  },
  happy: { 
    label: '좋음', 
    icon: FaGrin, 
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    emoji: '😊'
  },
  neutral: { 
    label: '보통', 
    icon: FaMeh, 
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    emoji: '😐'
  },
  sad: { 
    label: '나쁨', 
    icon: FaFrown, 
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    emoji: '😔'
  },
  very_sad: { 
    label: '매우 나쁨', 
    icon: FaSadTear, 
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    emoji: '😢'
  }
};

export default function MoodInput() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 폼 관리
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(moodSchema),
    defaultValues: {
      mood: '',
      energy: 5,
      stress: 5,
      sleepQuality: 5,
      recordDate: new Date().toISOString().split('T')[0],
      notes: ''
    },
    mode: 'onChange'
  });

  const watchedMood = watch('mood');
  const watchedEnergy = watch('energy');
  const watchedStress = watch('stress');
  const watchedSleepQuality = watch('sleepQuality');

  // 통계 상태
  const [moodHistory, setMoodHistory] = useState([]);
  const [averageMood, setAverageMood] = useState(0);
  const [averageEnergy, setAverageEnergy] = useState(0);
  const [averageStress, setAverageStress] = useState(0);
  const [moodTrend, setMoodTrend] = useState('stable');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadMoodData();
  }, [navigate]);

  // 기분 데이터 로드
  const loadMoodData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'mood',
        limit: 30
      });
      
      if (response.success && response.data) {
        const moodData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setMoodHistory(moodData);
        
        if (moodData.length > 0) {
          // 평균 기분 계산 (숫자로 변환)
          const moodValues = { very_happy: 5, happy: 4, neutral: 3, sad: 2, very_sad: 1 };
          const totalMood = moodData.reduce((sum, item) => sum + moodValues[item.mood], 0);
          const avgMood = totalMood / moodData.length;
          setAverageMood(avgMood);
          
          // 평균 에너지 및 스트레스 계산
          const totalEnergy = moodData.reduce((sum, item) => sum + item.energy, 0);
          const totalStress = moodData.reduce((sum, item) => sum + item.stress, 0);
          setAverageEnergy(totalEnergy / moodData.length);
          setAverageStress(totalStress / moodData.length);
          
          // 기분 트렌드 계산
          if (moodData.length >= 7) {
            const recentMoods = moodData.slice(0, 7).map(item => moodValues[item.mood]);
            const olderMoods = moodData.slice(7, 14).map(item => moodValues[item.mood]);
            
            const recentAvg = recentMoods.reduce((sum, mood) => sum + mood, 0) / recentMoods.length;
            const olderAvg = olderMoods.length > 0 ? 
              olderMoods.reduce((sum, mood) => sum + mood, 0) / olderMoods.length : recentAvg;
            
            if (recentAvg > olderAvg + 0.3) setMoodTrend('improving');
            else if (recentAvg < olderAvg - 0.3) setMoodTrend('declining');
            else setMoodTrend('stable');
          }
        }
      }
    } catch (error) {
      console.error('기분 데이터 로드 실패:', error);
      setError('기분 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 기분 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const moodData = {
        mood: data.mood,
        energy: data.energy.toString(), // String으로 변환
        stress: data.stress.toString(), // String으로 변환
        sleepQuality: data.sleepQuality,
        recordDate: data.recordDate + 'T00:00:00', // ISO 형식으로 보내기
        notes: data.notes || ''
      };

      const response = await healthDataService.createHealthData(moodData);
      
      if (response.success) {
        setSuccess('기분 데이터가 성공적으로 저장되었습니다!');
        
        // 폼 초기화
        reset();
        
        // 데이터 다시 로드
        loadMoodData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '기분 데이터 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('기분 데이터 저장 실패:', error);
      setError('기분 데이터 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 레벨 상태 판정
  const getLevelStatus = (level, type) => {
    if (type === 'stress') {
      if (level <= 3) return { status: '낮음', color: 'text-green-600', bgColor: 'bg-green-100' };
      if (level <= 6) return { status: '보통', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
      return { status: '높음', color: 'text-red-600', bgColor: 'bg-red-100' };
    } else {
      if (level >= 8) return { status: '높음', color: 'text-green-600', bgColor: 'bg-green-100' };
      if (level >= 5) return { status: '보통', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
      return { status: '낮음', color: 'text-red-600', bgColor: 'bg-red-100' };
    }
  };

  const energyStatus = getLevelStatus(watchedEnergy, 'energy');
  const stressStatus = getLevelStatus(watchedStress, 'stress');
  const sleepStatus = getLevelStatus(watchedSleepQuality, 'sleep');

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 py-8">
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
                  <FaHeart className="mr-3 text-pink-600" />
                  기분 기록
                </h1>
                <p className="text-gray-600 mt-1">일상의 기분과 감정을 기록해보세요</p>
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
                <FaEdit className="mr-2 text-pink-600" />
                기분 데이터 입력
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* 기분 선택 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    오늘의 기분 *
                  </label>
                  <div className="grid grid-cols-5 gap-3">
                    {Object.entries(moodTypes).map(([key, value]) => {
                      const Icon = value.icon;
                      const isSelected = watchedMood === key;
                      return (
                        <div
                          key={key}
                          className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 ${
                            isSelected
                              ? 'border-pink-500 bg-pink-50 shadow-md'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                          }`}
                          onClick={() => setValue('mood', key)}
                        >
                          <input
                            type="radio"
                            {...register('mood')}
                            value={key}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <div className="text-2xl mb-2">{value.emoji}</div>
                            <Icon className={`mx-auto h-6 w-6 mb-2 ${value.color}`} />
                            <h3 className="text-sm font-medium text-gray-900">{value.label}</h3>
                          </div>
                          {isSelected && (
                            <div className="absolute top-2 right-2">
                              <div className="h-4 w-4 bg-pink-500 rounded-full flex items-center justify-center">
                                <FaCheck className="h-2 w-2 text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {errors.mood && (
                    <p className="mt-2 text-sm text-red-600">{errors.mood.message}</p>
                  )}
                </div>

                {/* 에너지 레벨 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    에너지 레벨 (1-10) *
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      {...register('energy', { valueAsNumber: true })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">매우 낮음</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold text-gray-900">{watchedEnergy}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${energyStatus.bgColor} ${energyStatus.color}`}>
                          {energyStatus.status}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">매우 높음</span>
                    </div>
                  </div>
                  {errors.energy && (
                    <p className="mt-1 text-sm text-red-600">{errors.energy.message}</p>
                  )}
                </div>

                {/* 스트레스 레벨 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    스트레스 레벨 (1-10) *
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      {...register('stress', { valueAsNumber: true })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">매우 낮음</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold text-gray-900">{watchedStress}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${stressStatus.bgColor} ${stressStatus.color}`}>
                          {stressStatus.status}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">매우 높음</span>
                    </div>
                  </div>
                  {errors.stress && (
                    <p className="mt-1 text-sm text-red-600">{errors.stress.message}</p>
                  )}
                </div>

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
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${sleepStatus.bgColor} ${sleepStatus.color}`}>
                          {sleepStatus.status}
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
                      errors.recordDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-pink-200'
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
                      errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-pink-200'
                    }`}
                    placeholder="오늘의 기분에 영향을 준 일이나 특별한 느낌을 기록해보세요..."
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
                    className="flex-1 bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장 중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        기분 기록 저장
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
                <FaChartLine className="mr-2 text-pink-600" />
                기분 현황
              </h3>
              
              <div className="space-y-4">
                {/* 평균 기분 */}
                <div className="p-4 bg-pink-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">평균 기분</div>
                  <div className="text-2xl font-bold text-pink-600">
                    {averageMood > 0 ? moodTypes[Object.keys(moodTypes)[Math.round(averageMood) - 1]]?.emoji : '😐'}
                  </div>
                  <div className="text-sm text-gray-600">
                    {averageMood > 0 ? moodTypes[Object.keys(moodTypes)[Math.round(averageMood) - 1]]?.label : '보통'}
                  </div>
                </div>

                {/* 평균 에너지 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">평균 에너지</div>
                  <div className="text-lg font-semibold text-gray-900">{averageEnergy.toFixed(1)}/10</div>
                </div>

                {/* 평균 스트레스 */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-600 mb-1">평균 스트레스</div>
                  <div className="text-lg font-semibold text-gray-900">{averageStress.toFixed(1)}/10</div>
                </div>

                {/* 기분 트렌드 */}
                {moodTrend !== 'stable' && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-1">최근 트렌드</div>
                    <div className={`text-lg font-semibold ${
                      moodTrend === 'improving' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {moodTrend === 'improving' ? '개선 중' : '하락 중'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 기분 관리 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                기분 관리 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-pink-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>규칙적인 운동과 충분한 수면이 기분 개선에 도움이 됩니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-pink-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>명상이나 깊은 호흡으로 스트레스를 관리해보세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-pink-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>감사 일기를 쓰면 긍정적인 마음가짐을 유지할 수 있습니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-pink-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>친구나 가족과의 대화도 기분 개선에 효과적입니다.</span>
                </div>
              </div>
            </div>

            {/* 최근 기록 */}
            {moodHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaHistory className="mr-2 text-green-600" />
                  최근 기록
                </h3>
                
                <div className="space-y-2">
                  {moodHistory.slice(0, 5).map((record, index) => {
                    const moodType = moodTypes[record.mood];
                    
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="text-lg">{moodType?.emoji}</div>
                          <div>
                            <div className="font-medium text-gray-900">{moodType?.label}</div>
                            <div className="text-sm text-gray-500">
                              에너지: {record.energy}/10 • 스트레스: {record.stress}/10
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