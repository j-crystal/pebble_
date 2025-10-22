import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaUser, FaEnvelope, FaPhone, FaLock, FaEye, FaEyeSlash, 
  FaSpinner, FaCheck, FaExclamationTriangle, FaArrowLeft,
  FaBirthdayCake, FaRuler, FaWeight, FaRunning, FaHeart,
  FaComment, FaGoogle, FaApple, FaShieldAlt, FaInfoCircle
} from 'react-icons/fa';
import authService from '../../services/authService';

// 카카오 회원가입 스키마
const kakaoSignupSchema = z.object({
  name: z.string().min(2, '이름은 최소 2자 이상이어야 합니다.'),
  email: z.string().email('유효한 이메일 주소를 입력해주세요.'),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/, '유효한 전화번호를 입력해주세요. (예: 010-1234-5678)'),
  password: z.string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      '비밀번호는 대문자, 소문자, 숫자, 특수문자를 포함해야 합니다.'),
  confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요.'),
  birthDate: z.string().min(1, '생년월일을 선택해주세요.'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER'], {
    errorMap: () => ({ message: '성별을 선택해주세요.' })
  }),
  height: z.number()
    .min(100, '키는 최소 100cm 이상이어야 합니다.')
    .max(250, '키는 최대 250cm까지 입력 가능합니다.'),
  weight: z.number()
    .min(30, '몸무게는 최소 30kg 이상이어야 합니다.')
    .max(200, '몸무게는 최대 200kg까지 입력 가능합니다.'),
  activityLevel: z.enum(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE'], {
    errorMap: () => ({ message: '활동 수준을 선택해주세요.' })
  }),
  agreeTerms: z.boolean().refine(val => val === true, {
    message: '이용약관에 동의해주세요.'
  }),
  agreePrivacy: z.boolean().refine(val => val === true, {
    message: '개인정보 처리방침에 동의해주세요.'
  })
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다.',
  path: ['confirmPassword']
});

export default function KakaoSignUp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [kakaoData, setKakaoData] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    trigger
  } = useForm({
    resolver: zodResolver(kakaoSignupSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      birthDate: '',
      gender: 'OTHER',
      height: 170,
      weight: 70,
      activityLevel: 'MODERATE',
      agreeTerms: false,
      agreePrivacy: false
    }
  });

  // URL에서 카카오 데이터 추출
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const kakaoUserData = searchParams.get('kakaoData');
    
    if (kakaoUserData) {
      try {
        const parsedData = JSON.parse(decodeURIComponent(kakaoUserData));
        setKakaoData(parsedData);
        
        // 카카오 데이터로 폼 초기화
        if (parsedData.name) setValue('name', parsedData.name);
        if (parsedData.email) setValue('email', parsedData.email);
      } catch (error) {
        console.error('카카오 데이터 파싱 오류:', error);
        setError('카카오 데이터를 불러오는 중 오류가 발생했습니다.');
      }
    } else {
      // 카카오 데이터가 없으면 로그인 페이지로 리다이렉트
      navigate('/signin');
    }
  }, [location.search, navigate, setValue]);

  // 다음 단계로 이동
  const nextStep = async () => {
    const isValid = await trigger();
    if (isValid && currentStep < 3) {
      setCurrentStep(currentStep + 1);
      setError(null);
    }
  };

  // 이전 단계로 이동
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError(null);
    }
  };

  // 회원가입 제출
  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);

    try {
      // 카카오 회원가입 API 호출
      const response = await authService.kakaoSignup({
        ...data,
        kakaoId: kakaoData?.id,
        kakaoEmail: kakaoData?.email,
        kakaoName: kakaoData?.name
      });

      if (response.success) {
        // 회원가입 성공 시 자동 로그인 (Kakao 회원가입은 이미 로그인 상태)
        navigate('/home');
      } else {
        setError(response.message || '회원가입 중 오류가 발생했습니다.');
      }
    } catch (error) {
      console.error('카카오 회원가입 오류:', error);
      setError('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // BMI 계산
  const height = watch('height');
  const weight = watch('weight');
  const bmi = height && weight ? (weight / Math.pow(height / 100, 2)).toFixed(1) : null;

  // 성별 옵션
  const genderOptions = [
    { value: 'MALE', label: '남성' },
    { value: 'FEMALE', label: '여성' },
    { value: 'OTHER', label: '기타' }
  ];

  // 활동 수준 옵션
  const activityOptions = [
    { value: 'SEDENTARY', label: '거의 활동하지 않음' },
    { value: 'LIGHT', label: '가벼운 활동 (주 1-3회)' },
    { value: 'MODERATE', label: '보통 활동 (주 3-5회)' },
    { value: 'ACTIVE', label: '활발한 활동 (주 6-7회)' },
    { value: 'VERY_ACTIVE', label: '매우 활발한 활동 (매일)' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-yellow-100 rounded-full">
              <FaComment className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">카카오 계정으로 회원가입</h2>
          <p className="text-gray-600">추가 정보를 입력하여 계정을 완성해주세요</p>
        </div>

        {/* 카카오 정보 표시 */}
        {kakaoData && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <FaComment className="h-5 w-5 text-yellow-600 mr-2" />
              <span className="text-sm font-medium text-yellow-800">카카오에서 가져온 정보</span>
            </div>
            <div className="mt-2 text-sm text-yellow-700">
              <p>이름: {kakaoData.name}</p>
              <p>이메일: {kakaoData.email}</p>
            </div>
          </div>
        )}

        {/* 진행 단계 표시 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step <= currentStep 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step < currentStep ? <FaCheck className="h-4 w-4" /> : step}
                </div>
                {step < 3 && (
                  <div className={`w-16 h-1 mx-2 ${
                    step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-600">
            <span>기본 정보</span>
            <span>신체 정보</span>
            <span>약관 동의</span>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <FaExclamationTriangle className="h-5 w-5 text-red-600 mr-2" />
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* 1단계: 기본 정보 */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">기본 정보</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  이름 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="이름을 입력해주세요"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  이메일 <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="이메일을 입력해주세요"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  전화번호 <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="010-1234-5678"
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  비밀번호 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="비밀번호를 입력해주세요"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <FaEyeSlash className="h-4 w-4 text-gray-400" />
                    ) : (
                      <FaEye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  비밀번호 확인 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="비밀번호를 다시 입력해주세요"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? (
                      <FaEyeSlash className="h-4 w-4 text-gray-400" />
                    ) : (
                      <FaEye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>
          )}

          {/* 2단계: 신체 정보 */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">신체 정보</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  생년월일 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  {...register('birthDate')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.birthDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.birthDate.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  성별 <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('gender')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {genderOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.gender && (
                  <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    키 (cm) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    {...register('height', { valueAsNumber: true })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="170"
                    min="100"
                    max="250"
                  />
                  {errors.height && (
                    <p className="mt-1 text-sm text-red-600">{errors.height.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    몸무게 (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    {...register('weight', { valueAsNumber: true })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="70"
                    min="30"
                    max="200"
                  />
                  {errors.weight && (
                    <p className="mt-1 text-sm text-red-600">{errors.weight.message}</p>
                  )}
                </div>
              </div>

              {/* BMI 표시 */}
              {bmi && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <FaWeight className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-blue-800">
                      BMI: {bmi} ({bmi < 18.5 ? '저체중' : bmi < 25 ? '정상' : bmi < 30 ? '과체중' : '비만'})
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  활동 수준 <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('activityLevel')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {activityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.activityLevel && (
                  <p className="mt-1 text-sm text-red-600">{errors.activityLevel.message}</p>
                )}
              </div>
            </div>
          )}

          {/* 3단계: 약관 동의 */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">약관 동의</h3>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    {...register('agreeTerms')}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    <span className="text-red-500">*</span> 이용약관에 동의합니다
                    <Link to="/terms" className="text-blue-600 hover:text-blue-500 ml-1">
                      (내용 보기)
                    </Link>
                  </label>
                </div>
                {errors.agreeTerms && (
                  <p className="mt-1 text-sm text-red-600">{errors.agreeTerms.message}</p>
                )}

                <div className="flex items-start">
                  <input
                    type="checkbox"
                    {...register('agreePrivacy')}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    <span className="text-red-500">*</span> 개인정보 처리방침에 동의합니다
                    <Link to="/privacy" className="text-blue-600 hover:text-blue-500 ml-1">
                      (내용 보기)
                    </Link>
                  </label>
                </div>
                {errors.agreePrivacy && (
                  <p className="mt-1 text-sm text-red-600">{errors.agreePrivacy.message}</p>
                )}
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <FaShieldAlt className="h-5 w-5 text-green-600 mr-2" />
                  <span className="text-sm font-medium text-gray-900">개인정보 보호</span>
                </div>
                <p className="text-xs text-gray-600">
                  입력하신 개인정보는 안전하게 암호화되어 저장되며, 건강 관리 목적으로만 사용됩니다.
                </p>
              </div>
            </div>
          )}

          {/* 버튼 영역 */}
          <div className="flex justify-between pt-6">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`px-4 py-2 text-sm font-medium rounded-md ${
                currentStep === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <FaArrowLeft className="inline h-4 w-4 mr-1" />
              이전
            </button>

            {currentStep < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                다음
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <FaSpinner className="inline h-4 w-4 mr-2 animate-spin" />
                    처리 중...
                  </>
                ) : (
                  '회원가입 완료'
                )}
              </button>
            )}
          </div>
        </form>

        {/* 로그인 링크 */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            이미 계정이 있으신가요?{' '}
            <Link to="/signin" className="text-blue-600 hover:text-blue-500 font-medium">
              로그인하기
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}