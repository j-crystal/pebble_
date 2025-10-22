import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FaEnvelope, FaSpinner, FaCheck, FaExclamationTriangle, FaArrowLeft, FaShieldAlt, FaClock, FaKey } from 'react-icons/fa';
import authService from '../../services/authService';

// 비밀번호 재설정 스키마
const forgotPasswordSchema = z.object({
  email: z.string().email('유효한 이메일 주소를 입력해주세요.'),
});

const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      '비밀번호는 대문자, 소문자, 숫자, 특수문자를 포함해야 합니다.'),
  confirmPassword: z.string().min(8, '비밀번호 확인은 최소 8자 이상이어야 합니다.'),
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다.',
  path: ['confirmPassword'],
});

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: 이메일 입력, 2: 링크 발송 완료, 3: 비밀번호 재설정
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');

  // 이메일 입력 폼
  const emailForm = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
    mode: 'onChange'
  });

  // 비밀번호 재설정 폼
  const passwordForm = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onChange'
  });

  // URL에서 토큰 확인
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const resetToken = urlParams.get('token');
    const emailParam = urlParams.get('email');
    
    if (resetToken && emailParam) {
      setToken(resetToken);
      setEmail(emailParam);
      setStep(3);
    }
  }, []);

  // 이메일 발송
  const handleSendEmail = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.sendPasswordResetEmail(data.email);
      
      if (response.success) {
        setEmail(data.email);
        setStep(2);
        setSuccess('비밀번호 재설정 링크가 이메일로 발송되었습니다.');
      } else {
        setError(response.message || '이메일 발송에 실패했습니다.');
      }
    } catch (error) {
      console.error('이메일 발송 에러:', error);
      setError('이메일 발송 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };
  
  // 비밀번호 재설정
  const handleResetPassword = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.resetPassword(token, data.password);
      
      if (response.success) {
        setSuccess('비밀번호가 성공적으로 변경되었습니다.');
        setTimeout(() => {
          window.location.href = '/signin';
        }, 2000);
      } else {
        setError(response.message || '비밀번호 재설정에 실패했습니다.');
      }
    } catch (error) {
      console.error('비밀번호 재설정 에러:', error);
      setError('비밀번호 재설정 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 재전송
  const handleResend = async () => {
    if (!email) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await authService.sendPasswordResetEmail(email);
      
      if (response.success) {
        setSuccess('재설정 링크가 다시 발송되었습니다.');
      } else {
        setError('재전송에 실패했습니다.');
      }
    } catch (error) {
      setError('재전송 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };
  
  const renderStep1 = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <FaShieldAlt className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            비밀번호 재설정
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            가입하신 이메일 주소를 입력해주세요
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={emailForm.handleSubmit(handleSendEmail)}>
          <div>
            <label htmlFor="email" className="sr-only">
              이메일 주소
                </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaEnvelope className="h-5 w-5 text-gray-400" />
              </div>
                <input 
                  id="email"
                  type="email"
                {...emailForm.register('email')}
                className={`appearance-none relative block w-full px-10 py-3 border ${
                  emailForm.formState.errors.email ? 'border-red-300' : 'border-gray-300'
                } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                placeholder="이메일 주소"
                />
              </div>
            {emailForm.formState.errors.email && (
              <div className="mt-1 flex items-center">
                <FaExclamationTriangle className="h-4 w-4 text-red-500" />
                <p className="ml-2 text-sm text-red-600">
                  {emailForm.formState.errors.email.message}
                </p>
                </div>
              )}
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-4">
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

          <div>
              <button 
                type="submit" 
              disabled={loading || !emailForm.formState.isValid}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                loading || !emailForm.formState.isValid
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              }`}
              >
                {loading ? (
                <FaSpinner className="animate-spin h-5 w-5" />
                ) : (
                  <>
                  <FaEnvelope className="h-5 w-5 mr-2" />
                  재설정 링크 발송
                  </>
                )}
              </button>
          </div>

          <div className="text-center">
            <Link to="/signin" className="text-sm text-blue-600 hover:text-blue-500 flex items-center justify-center">
              <FaArrowLeft className="h-4 w-4 mr-1" />
                  로그인으로 돌아가기
                </Link>
              </div>
            </form>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
                <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-green-100">
            <FaCheck className="h-6 w-6 text-green-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            이메일을 확인해주세요
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            <strong>{email}</strong>로 비밀번호 재설정 링크를 발송했습니다.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FaClock className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                링크 유효 기간
              </h3>
              <p className="mt-1 text-sm text-blue-700">
                재설정 링크는 24시간 동안 유효합니다.
              </p>
            </div>
                </div>
              </div>

        {success && (
          <div className="rounded-md bg-green-50 p-4">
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

        {error && (
          <div className="rounded-md bg-red-50 p-4">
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

        <div className="space-y-4">
          <button
            onClick={handleResend}
                    disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {loading ? (
              <FaSpinner className="animate-spin h-5 w-5" />
            ) : (
              '링크 재전송'
            )}
                  </button>

          <div className="text-center">
            <Link to="/signin" className="text-sm text-blue-600 hover:text-blue-500 flex items-center justify-center">
              <FaArrowLeft className="h-4 w-4 mr-1" />
              로그인으로 돌아가기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <FaKey className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            새 비밀번호 설정
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            새로운 비밀번호를 입력해주세요
          </p>
                </div>
                
        <form className="mt-8 space-y-6" onSubmit={passwordForm.handleSubmit(handleResetPassword)}>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              새 비밀번호
            </label>
            <input
              id="password"
              type="password"
              {...passwordForm.register('password')}
              className={`mt-1 appearance-none relative block w-full px-3 py-2 border ${
                passwordForm.formState.errors.password ? 'border-red-300' : 'border-gray-300'
              } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
              placeholder="새 비밀번호"
            />
            {passwordForm.formState.errors.password && (
              <div className="mt-1 flex items-center">
                <FaExclamationTriangle className="h-4 w-4 text-red-500" />
                <p className="ml-2 text-sm text-red-600">
                  {passwordForm.formState.errors.password.message}
                </p>
                  </div>
                )}
              </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  비밀번호 확인
                </label>
                  <input 
                    id="confirmPassword"
              type="password"
              {...passwordForm.register('confirmPassword')}
              className={`mt-1 appearance-none relative block w-full px-3 py-2 border ${
                passwordForm.formState.errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
              } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
              placeholder="비밀번호 확인"
            />
            {passwordForm.formState.errors.confirmPassword && (
              <div className="mt-1 flex items-center">
                <FaExclamationTriangle className="h-4 w-4 text-red-500" />
                <p className="ml-2 text-sm text-red-600">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
                  </div>
                )}
              </div>

              {error && (
            <div className="rounded-md bg-red-50 p-4">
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
            <div className="rounded-md bg-green-50 p-4">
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

          <div>
              <button 
                type="submit" 
              disabled={loading || !passwordForm.formState.isValid}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                loading || !passwordForm.formState.isValid
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              }`}
              >
                {loading ? (
                <FaSpinner className="animate-spin h-5 w-5" />
                ) : (
                  <>
                  <FaKey className="h-5 w-5 mr-2" />
                    비밀번호 변경
                  </>
                )}
              </button>
          </div>
            </form>
        </div>
    </div>
  );

  return (
    <>
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
    </>
  );
}