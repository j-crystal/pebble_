import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaApple, FaArrowLeft, FaSave, FaChartLine, FaBullseye, 
  FaTrophy, FaExclamationTriangle, FaCheckCircle, FaHistory,
  FaCalendar, FaClock, FaUtensils, FaHeart, FaFire,
  FaSpinner, FaCheck, FaTimes, FaEdit, FaTrash, FaInfoCircle,
  FaLightbulb, FaThermometerHalf, FaBrain, FaLeaf, FaCarrot,
  FaFish, FaEgg, FaBreadSlice, FaCheese, FaMilk, FaCamera
} from 'react-icons/fa';
import authService from '../../../services/authService';
import healthDataService from '../../../services/healthDataService';
import aiAnalysisService from '../../../services/aiAnalysisService';

// 영양 데이터 스키마
const nutritionSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack'], {
    errorMap: () => ({ message: '식사 유형을 선택해주세요.' })
  }),
  calories: z.number().min(0, '칼로리는 0 이상이어야 합니다').max(5000, '칼로리는 5000 이하여야 합니다'),
  protein: z.number().min(0, '단백질은 0g 이상이어야 합니다').max(500, '단백질은 500g 이하여야 합니다').optional(),
  carbs: z.number().min(0, '탄수화물은 0g 이상이어야 합니다').max(1000, '탄수화물은 1000g 이하여야 합니다').optional(),
  fat: z.number().min(0, '지방은 0g 이상이어야 합니다').max(500, '지방은 500g 이하여야 합니다').optional(),
  fiber: z.number().min(0, '식이섬유는 0g 이상이어야 합니다').max(100, '식이섬유는 100g 이하여야 합니다').optional(),
  recordDate: z.string().min(1, '기록 날짜를 선택해주세요'),
  notes: z.string().max(500, '메모는 500자 이하여야 합니다').optional()
});

// 식사 유형별 설정
const mealTypes = {
  breakfast: { 
    label: '아침', 
    icon: FaBreadSlice, 
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    emoji: '🌅'
  },
  lunch: { 
    label: '점심', 
    icon: FaUtensils, 
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    emoji: '☀️'
  },
  dinner: { 
    label: '저녁', 
    icon: FaUtensils, 
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    emoji: '🌙'
  },
  snack: { 
    label: '간식', 
    icon: FaApple, 
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    emoji: '🍎'
  }
};

// 빠른 입력 음식들
const quickFoods = [
  { name: '사과', calories: 80, protein: 0.3, carbs: 21, fat: 0.3, fiber: 4 },
  { name: '바나나', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3 },
  { name: '계란 1개', calories: 70, protein: 6, carbs: 0.6, fat: 5, fiber: 0 },
  { name: '닭가슴살 100g', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  { name: '현미밥 1공기', calories: 220, protein: 4.5, carbs: 45, fat: 1.8, fiber: 3.5 },
  { name: '연어 100g', calories: 208, protein: 25, carbs: 0, fat: 12, fiber: 0 },
  { name: '아보카도 1개', calories: 320, protein: 4, carbs: 17, fat: 29, fiber: 13 },
  { name: '그릭요거트 1컵', calories: 100, protein: 17, carbs: 6, fat: 0, fiber: 0 }
];

export default function NutritionInput() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 사진 업로드 관련 상태
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);

  // 폼 관리
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(nutritionSchema),
    defaultValues: {
      mealType: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
      recordDate: new Date().toISOString().split('T')[0],
      notes: ''
    },
    mode: 'onChange'
  });

  const watchedMealType = watch('mealType');
  const watchedCalories = watch('calories');
  const watchedProtein = watch('protein');
  const watchedCarbs = watch('carbs');
  const watchedFat = watch('fat');

  // 통계 상태
  const [nutritionHistory, setNutritionHistory] = useState([]);
  const [dailyCalories, setDailyCalories] = useState(0);
  const [dailyProtein, setDailyProtein] = useState(0);
  const [dailyCarbs, setDailyCarbs] = useState(0);
  const [dailyFat, setDailyFat] = useState(0);
  const [goalCalories, setGoalCalories] = useState(2000);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    loadNutritionData();
  }, [navigate]);

  // 영양 데이터 로드
  const loadNutritionData = async () => {
    try {
      setLoading(true);
      const response = await healthDataService.getHealthData({
        type: 'nutrition',
        limit: 30
      });
      
      if (response.success && response.data) {
        const nutritionData = Array.isArray(response.data) ? response.data : response.data.content || [];
        setNutritionHistory(nutritionData);
        
        // 오늘의 영양소 합계 계산
        const today = new Date().toISOString().split('T')[0];
        const todayData = nutritionData.filter(item => item.recordDate === today);
        
        const totalCalories = todayData.reduce((sum, item) => sum + (item.calories || 0), 0);
        const totalProtein = todayData.reduce((sum, item) => sum + (item.protein || 0), 0);
        const totalCarbs = todayData.reduce((sum, item) => sum + (item.carbs || 0), 0);
        const totalFat = todayData.reduce((sum, item) => sum + (item.fat || 0), 0);
        
        setDailyCalories(totalCalories);
        setDailyProtein(totalProtein);
        setDailyCarbs(totalCarbs);
        setDailyFat(totalFat);
      }
    } catch (error) {
      console.error('영양 데이터 로드 실패:', error);
      setError('영양 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // === 사진 업로드 및 AI 분석 함수들 ===
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      
      // 이미지 미리보기 생성
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeFoodPhoto = async () => {
    if (!selectedImage) return;

    try {
      setAiLoading(true);
      setError('');

      // 이미지를 base64로 변환
      const base64 = await convertToBase64(selectedImage);
      
      // AI 분석 요청
      const response = await aiAnalysisService.analyzeFoodPhoto(base64);
      
      if (response && response.success) {
        const analysis = JSON.parse(response.data);
        setAiAnalysis(analysis);
        
        // AI 분석 결과를 폼에 자동 입력
        if (analysis.calories) setValue('calories', analysis.calories);
        if (analysis.protein) setValue('protein', analysis.protein);
        if (analysis.carbs) setValue('carbs', analysis.carbs);
        if (analysis.fat) setValue('fat', analysis.fat);
        
        setSuccess('AI가 음식을 분석했습니다! 영양 정보가 자동으로 입력되었습니다.');
      } else {
        setError('AI 분석에 실패했습니다. 수동으로 입력해주세요.');
      }
    } catch (error) {
      console.error('AI 음식 분석 실패:', error);
      setError('AI 분석 중 오류가 발생했습니다. 수동으로 입력해주세요.');
    } finally {
      setAiLoading(false);
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // data:image/jpeg;base64, 부분을 제거하고 순수 base64만 반환
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const clearImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setAiAnalysis(null);
  };

  // 영양 데이터 저장
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const nutritionData = {
        mealType: data.mealType,
        totalCalories: parseFloat(data.calories) || 0,
        totalProtein: parseFloat(data.protein) || 0,
        totalCarbs: parseFloat(data.carbs) || 0,
        totalFat: parseFloat(data.fat) || 0,
        recordDate: data.recordDate + 'T00:00:00', // ISO 형식으로 보내기
        notes: data.notes || ''
      };

      const response = await healthDataService.createHealthData(nutritionData);
      
      if (response.success) {
        setSuccess('영양 데이터가 성공적으로 저장되었습니다!');

      // 폼 초기화
        reset();

        // 데이터 다시 로드
      loadNutritionData();
        
        // 3초 후 성공 메시지 제거
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || '영양 데이터 저장에 실패했습니다.');
      }

    } catch (error) {
      console.error('영양 데이터 저장 실패:', error);
      setError('영양 데이터 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 빠른 입력 처리
  const handleQuickAdd = (food) => {
    setValue('calories', (watchedCalories || 0) + food.calories);
    setValue('protein', (watchedProtein || 0) + food.protein);
    setValue('carbs', (watchedCarbs || 0) + food.carbs);
    setValue('fat', (watchedFat || 0) + food.fat);
    setValue('fiber', (watch('fiber') || 0) + food.fiber);
  };

  // 칼로리 목표 달성률
  const getCalorieProgress = () => {
    return Math.min((dailyCalories / goalCalories) * 100, 100);
  };

  const calorieProgress = getCalorieProgress();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-8">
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
                  <FaApple className="mr-3 text-green-600" />
                  영양 기록
        </h1>
                <p className="text-gray-600 mt-1">건강한 식단 관리를 위한 데이터를 입력해주세요</p>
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
                <FaEdit className="mr-2 text-green-600" />
                영양 데이터 입력
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* 식사 유형 선택 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    식사 유형 *
            </label>
                  <div className="grid grid-cols-4 gap-3">
                    {Object.entries(mealTypes).map(([key, value]) => {
                      const Icon = value.icon;
                      const isSelected = watchedMealType === key;
                return (
                        <div
                          key={key}
                          className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 ${
                            isSelected
                              ? 'border-green-500 bg-green-50 shadow-md'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                          }`}
                          onClick={() => setValue('mealType', key)}
                        >
                          <input
                            type="radio"
                            {...register('mealType')}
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
                              <div className="h-4 w-4 bg-green-500 rounded-full flex items-center justify-center">
                                <FaCheck className="h-2 w-2 text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                );
              })}
            </div>
                  {errors.mealType && (
                    <p className="mt-2 text-sm text-red-600">{errors.mealType.message}</p>
                  )}
          </div>

                {/* AI 사진 분석 섹션 */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <FaBrain className="text-purple-600 text-xl" />
                      <h3 className="text-lg font-semibold text-purple-800">AI 음식 분석</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPhotoUpload(!showPhotoUpload)}
                      className="text-purple-600 hover:text-purple-800 transition-colors"
                    >
                      {showPhotoUpload ? '접기' : '사진으로 분석하기'}
                    </button>
                  </div>

                  {showPhotoUpload && (
                    <div className="space-y-4">
                      {/* 사진 업로드 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          음식 사진 업로드
                        </label>
                        <div className="flex items-center space-x-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            id="food-photo"
                          />
                          <label
                            htmlFor="food-photo"
                            className="flex-1 px-4 py-3 border-2 border-dashed border-purple-300 rounded-lg cursor-pointer hover:border-purple-400 transition-colors text-center"
                          >
                            <div className="flex flex-col items-center space-y-2">
                              <FaCamera className="text-purple-500 text-2xl" />
                              <span className="text-purple-600 font-medium">
                                {selectedImage ? '다른 사진 선택' : '사진을 선택하세요'}
                              </span>
                            </div>
                          </label>
                          {selectedImage && (
                            <button
                              type="button"
                              onClick={analyzeFoodPhoto}
                              disabled={aiLoading}
                              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
                            >
                              {aiLoading ? (
                                <>
                                  <FaSpinner className="animate-spin" />
                                  <span>분석 중...</span>
                                </>
                              ) : (
                                <>
                                  <FaBrain />
                                  <span>AI 분석</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 이미지 미리보기 */}
                      {imagePreview && (
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="음식 사진"
                            className="w-full h-48 object-cover rounded-lg border border-purple-200"
                          />
                          <button
                            type="button"
                            onClick={clearImage}
                            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      )}

                      {/* AI 분석 결과 */}
                      {aiAnalysis && (
                        <div className="bg-white p-4 rounded-lg border border-purple-200">
                          <h4 className="font-semibold text-purple-800 mb-3 flex items-center space-x-2">
                            <FaCheckCircle className="text-green-500" />
                            <span>AI 분석 결과</span>
                          </h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-sm text-gray-600">음식명:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.foodName}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">포션 크기:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.portionSize}</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">예상 칼로리:</span>
                              <p className="font-medium text-purple-600">{aiAnalysis.calories} kcal</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">단백질:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.protein}g</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">탄수화물:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.carbs}g</p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">지방:</span>
                              <p className="font-medium text-gray-800">{aiAnalysis.fat}g</p>
                            </div>
                          </div>
                          {aiAnalysis.advice && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                              <p className="text-sm text-blue-800">
                                <FaLightbulb className="inline mr-1" />
                                {aiAnalysis.advice}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 빠른 입력 음식들 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    빠른 입력
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {quickFoods.map((food, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleQuickAdd(food)}
                        className="p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-center"
                      >
                        <div className="text-sm font-medium text-green-700">{food.name}</div>
                        <div className="text-xs text-green-600">{food.calories}kcal</div>
                      </button>
                    ))}
                      </div>
                    </div>

                {/* 칼로리 입력 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    칼로리 (kcal) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="5000"
                      {...register('calories', { valueAsNumber: true })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.calories ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                      }`}
                      placeholder="예: 500"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">kcal</span>
                  </div>
              </div>
                  {errors.calories && (
                    <p className="mt-1 text-sm text-red-600">{errors.calories.message}</p>
                  )}
                </div>

                {/* 영양소 입력 */}
                <div className="grid grid-cols-2 gap-4">
                  {/* 단백질 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      단백질 (g)
                    </label>
                    <div className="relative">
                <input
                  type="number"
                        step="0.1"
                        min="0"
                        max="500"
                        {...register('protein', { valueAsNumber: true })}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                          errors.protein ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                        }`}
                        placeholder="예: 25"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-sm">g</span>
                      </div>
              </div>
                    {errors.protein && (
                      <p className="mt-1 text-sm text-red-600">{errors.protein.message}</p>
            )}
          </div>

                  {/* 탄수화물 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      탄수화물 (g)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="1000"
                        {...register('carbs', { valueAsNumber: true })}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                          errors.carbs ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                        }`}
                        placeholder="예: 50"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-sm">g</span>
                    </div>
                  </div>
                    {errors.carbs && (
                      <p className="mt-1 text-sm text-red-600">{errors.carbs.message}</p>
                    )}
            </div>

                  {/* 지방 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      지방 (g)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="500"
                        {...register('fat', { valueAsNumber: true })}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                          errors.fat ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                        }`}
                        placeholder="예: 15"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-sm">g</span>
                </div>
                </div>
                    {errors.fat && (
                      <p className="mt-1 text-sm text-red-600">{errors.fat.message}</p>
                    )}
                </div>

                  {/* 식이섬유 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      식이섬유 (g)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        {...register('fiber', { valueAsNumber: true })}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                          errors.fiber ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                        }`}
                        placeholder="예: 5"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-sm">g</span>
                </div>
                </div>
                    {errors.fiber && (
                      <p className="mt-1 text-sm text-red-600">{errors.fiber.message}</p>
                    )}
                </div>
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
                    메모 <span className="text-gray-500">(선택사항)</span>
            </label>
            <textarea
                    {...register('notes')}
                    rows={3}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                    }`}
                    placeholder="식사에 대한 특별한 메모나 느낌을 기록해보세요..."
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
                    className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        저장 중...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2" />
                        영양 기록 저장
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
            {/* 오늘의 영양 현황 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaChartLine className="mr-2 text-green-600" />
                오늘의 영양 현황
          </h3>

              <div className="space-y-4">
                {/* 칼로리 진행률 */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">칼로리</span>
                    <span className="text-sm font-medium text-gray-600">{dailyCalories}/{goalCalories}kcal</span>
            </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${calorieProgress}%` }}
                    ></div>
            </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {calorieProgress.toFixed(0)}% 완료
            </div>
          </div>

                {/* 영양소 현황 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">단백질</span>
                    <span className="font-medium">{dailyProtein.toFixed(1)}g</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">탄수화물</span>
                    <span className="font-medium">{dailyCarbs.toFixed(1)}g</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">지방</span>
                    <span className="font-medium">{dailyFat.toFixed(1)}g</span>
                  </div>
            </div>
            </div>
          </div>

            {/* 영양 팁 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaLightbulb className="mr-2 text-yellow-600" />
                영양 팁
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>균형 잡힌 식단을 위해 다양한 색깔의 채소와 과일을 섭취하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>단백질은 체중 1kg당 0.8-1.2g 정도 섭취하는 것이 좋습니다.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>충분한 수분 섭취와 함께 식이섬유를 많이 섭취하세요.</span>
                </div>
                <div className="flex items-start">
                  <FaInfoCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>가공식품보다는 자연식품을 선택하는 것이 좋습니다.</span>
          </div>
        </div>
      </div>

            {/* 최근 기록 */}
      {nutritionHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaHistory className="mr-2 text-green-600" />
                  최근 기록
          </h3>
                
                <div className="space-y-2">
                  {nutritionHistory.slice(0, 5).map((record, index) => {
                    const mealType = mealTypes[record.mealType];
                    const Icon = mealType?.icon || FaUtensils;
            
            return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Icon className="h-4 w-4 text-gray-600" />
                <div>
                            <div className="font-medium text-gray-900">
                              {mealType?.label || record.mealType}
                            </div>
                            <div className="text-sm text-gray-500">
                              {record.calories || 0}kcal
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
