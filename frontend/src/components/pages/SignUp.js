import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { palette, buttonPrimary, buttonSecondary } from '../../utils/ui';
import { FaUser, FaEnvelope, FaLock, FaArrowRight, FaEye, FaEyeSlash, FaCheck, FaPhone, FaSpinner, FaCheckCircle, FaShieldAlt, FaKey, FaChartLine, FaExclamationTriangle, FaBullseye, FaRuler, FaWeight, FaVenusMars, FaBirthdayCake, FaRunning, FaTimes } from 'react-icons/fa';
import authService from '../../services/authService';
import kakaoAuthService from '../../services/kakaoAuthService';
import { signUpSchema, getDefaultSignUpValues } from '../../schemas/validationSchemas';
import FormField from '../common/FormField';
import SelectField from '../common/SelectField';
import TextareaField from '../common/TextareaField';
import EmailVerificationModal from '../common/EmailVerificationModal';

// 전화번호 포맷팅 함수
const formatPhoneNumber = (value) => {
  // 숫자만 추출
  const numbers = value.replace(/[^\d]/g, '');
  
  // 11자리를 초과하면 11자리까지만
  const limitedNumbers = numbers.slice(0, 11);
  
  // 포맷팅 적용
  if (limitedNumbers.length <= 3) {
    return limitedNumbers;
  } else if (limitedNumbers.length <= 7) {
    return `${limitedNumbers.slice(0, 3)}-${limitedNumbers.slice(3)}`;
  } else {
    return `${limitedNumbers.slice(0, 3)}-${limitedNumbers.slice(3, 7)}-${limitedNumbers.slice(7)}`;
  }
};

export default function SignUp() {
  const navigate = useNavigate();
  
  // react-hook-form + zod 사용
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    trigger
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: getDefaultSignUpValues(),
    mode: 'onChange'
  });
  
  const watchedValues = watch();

  // 디버깅을 위한 useEffect (필요시 주석 해제)
  // useEffect(() => {
  //   console.log('폼 상태 변경 - isValid:', isValid, 'errors:', errors);
  //   console.log('watched values:', watchedValues);
  // }, [isValid, errors, watchedValues]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailVerificationModal, setEmailVerificationModal] = useState(false);
  const [emailCheckLoading, setEmailCheckLoading] = useState(false);
  const [phoneCheckLoading, setPhoneCheckLoading] = useState(false);
  const [emailAvailable, setEmailAvailable] = useState(null);
  const [phoneAvailable, setPhoneAvailable] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: []
  });
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [emailVerificationCode, setEmailVerificationCode] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);



  // 이메일 중복 확인
  const checkEmailAvailability = async () => {
    const email = watchedValues.email;
    if (!email || errors.email) return;

    setEmailCheckLoading(true);
    try {
      const response = await authService.checkEmailAvailability(email);
      console.log('이메일 중복 확인 응답:', response);
      console.log('response.data 값:', response.data, '타입:', typeof response.data);
      // 백엔드에서 isAvailable을 반환하므로, response.data가 true면 사용 가능
      const isAvailable = response.data;
      console.log('isAvailable 값:', isAvailable);
      setEmailAvailable(isAvailable);
      if (isAvailable) {
        setSuccess('사용 가능한 이메일입니다.');
        setError('');
      } else {
        setError('이미 사용 중인 이메일입니다.');
        setSuccess('');
      }
    } catch (error) {
      console.error('이메일 중복 확인 에러:', error);
      setError('이메일 확인 중 오류가 발생했습니다.');
      setEmailAvailable(false);
    } finally {
      setEmailCheckLoading(false);
    }
  };

  // 전화번호 중복 확인
  const checkPhoneAvailability = async () => {
    const phone = watchedValues.phone;
    if (!phone || errors.phone) return;

    setPhoneCheckLoading(true);
    try {
      const response = await authService.checkPhoneAvailability(phone);
      console.log('전화번호 중복 확인 응답:', response);
      console.log('response.data 값:', response.data, '타입:', typeof response.data);
      // 백엔드에서 isAvailable을 반환하므로, response.data가 true면 사용 가능
      const isAvailable = response.data;
      console.log('isAvailable 값:', isAvailable);
      setPhoneAvailable(isAvailable);
      if (isAvailable) {
        setSuccess('사용 가능한 전화번호입니다.');
        setError('');
      } else {
        setError('이미 사용 중인 전화번호입니다.');
        setSuccess('');
      }
    } catch (error) {
      console.error('전화번호 중복 확인 에러:', error);
      setError('전화번호 확인 중 오류가 발생했습니다.');
      setPhoneAvailable(false);
    } finally {
      setPhoneCheckLoading(false);
    }
  };

  // 전화번호 포맷팅 처리
  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setValue('phone', formatted);
    trigger('phone');
  };

  // 비밀번호 강도 검증
  const checkPasswordStrength = (password) => {
    const feedback = [];
    let score = 0;

    // 길이 검사
    if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push('최소 8자 이상');
    }

    // 소문자 검사
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('소문자 포함');
    }

    // 대문자 검사
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('대문자 포함');
    }

    // 숫자 검사
    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push('숫자 포함');
    }

    // 특수문자 검사
    if (/[@$!%*?&]/.test(password)) {
      score += 1;
    } else {
      feedback.push('특수문자 포함 (@$!%*?&)');
    }

    setPasswordStrength({ score, feedback });
  };

  // 비밀번호 변경 핸들러
  const handlePasswordChange = (e) => {
    const password = e.target.value;
    checkPasswordStrength(password);
  };

  // 이메일 인증 코드 검증
  const verifyEmailCode = async () => {
    if (!emailVerificationCode || emailVerificationCode.length !== 6) {
      setError('6자리 인증 코드를 입력해주세요.');
      return;
    }

    try {
      const response = await fetch('http://localhost:8080/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: watchedValues.email,
          code: emailVerificationCode
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setEmailVerified(true);
        setSuccess('이메일 인증이 완료되었습니다!');
        setShowEmailVerification(false);
      } else {
        setError('인증 코드가 올바르지 않습니다.');
      }
    } catch (error) {
      setError('인증 처리 중 오류가 발생했습니다.');
    }
  };

  // 폼 제출
  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 이메일과 전화번호 중복 확인 (선택사항으로 변경)
      console.log('회원가입 시도 - emailAvailable:', emailAvailable, 'phoneAvailable:', phoneAvailable);
      if (emailAvailable === false) {
        setError('이미 사용 중인 이메일입니다.');
        setLoading(false);
        return;
      }
      if (phoneAvailable === false) {
        setError('이미 사용 중인 전화번호입니다.');
        setLoading(false);
        return;
      }

      // 데이터 변환 및 정리
      const signupData = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        birthDate: data.birthDate ? new Date(data.birthDate).toISOString().split('T')[0] : null,
        gender: data.gender || null,
        activityLevel: data.activityLevel || null,
        twoFactorEnabled: false
      };

      // height와 weight는 값이 있을 때만 추가
      if (data.height && String(data.height).trim() !== '') {
        signupData.height = parseFloat(data.height);
      }
      if (data.weight && String(data.weight).trim() !== '') {
        signupData.weight = parseFloat(data.weight);
      }

      console.log('회원가입 데이터:', signupData);
      const response = await authService.signUp(signupData);
      
      if (response.success) {
        setSuccess('회원가입이 완료되었습니다!');
        
        // 이메일 인증 관련 상태 초기화
        setEmailVerified(false);
        setShowEmailVerification(false);
        setEmailVerificationModal(false);
        setEmailVerificationCode('');
        
        // 회원가입 성공 후 홈페이지로 리다이렉트
        setTimeout(() => {
          window.location.href = '/home';
        }, 1500);
      } else {
        setError(response.message || '회원가입에 실패했습니다.');
      }
    } catch (error) {
      console.error('회원가입 에러:', error);
      setError(error.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // Kakao 회원가입
  const handleKakaoSignUp = async () => {
    try {
      console.log('Kakao 회원가입 버튼 클릭');
      setError(''); // 에러 메시지 초기화
      await kakaoAuthService.redirectToKakao();
    } catch (error) {
      console.error('Kakao 회원가입 에러:', error);
      setError(`Kakao 회원가입 중 오류가 발생했습니다: ${error.message}`);
    }
  };


  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '20px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
      padding: '40px',
      width: '100%',
      maxWidth: '500px',
      position: 'relative',
      overflow: 'hidden'
    },
    header: {
      textAlign: 'center',
      marginBottom: '30px'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: palette.text.primary,
      marginBottom: '10px'
    },
    subtitle: {
      color: palette.text.secondary,
      fontSize: '16px'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    },
    inputGroup: {
      position: 'relative'
    },
    label: {
      display: 'flex',
      alignItems: 'center',
      fontSize: '14px',
      fontWeight: '600',
      color: palette.text.primary,
      marginBottom: '10px',
      gap: '8px'
    },
    input: {
      width: '100%',
      padding: '12px 16px',
      border: '2px solid #e1e5e9',
      borderRadius: '12px',
      fontSize: '16px',
      color: '#1f2937', // 텍스트 색상 추가
      backgroundColor: '#ffffff', // 배경색 명시
      transition: 'all 0.3s ease',
      boxSizing: 'border-box',
      outline: 'none'
    },
    inputPlaceholder: {
      color: '#9ca3af', // placeholder 색상
      opacity: 1
    },
    inputFocus: {
      border: '2px solid #667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
      color: '#1f2937' // 포커스 시에도 텍스트 색상 유지
    },
    inputError: {
      border: '2px solid #ef4444',
      color: '#1f2937' // 에러 시에도 텍스트 색상 유지
    },
    errorText: {
      color: '#ef4444',
      fontSize: '13px',
      marginTop: '6px',
      display: 'flex',
      alignItems: 'center',
      gap: '5px'
    },
    successText: {
      color: '#10b981',
      fontSize: '13px',
      marginTop: '6px',
      display: 'flex',
      alignItems: 'center',
      gap: '5px'
    },
    button: {
      ...buttonPrimary,
      padding: '14px 24px',
      fontSize: '16px',
      fontWeight: '600',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '10px'
    },
    buttonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed'
    },
    kakaoButton: {
      backgroundColor: '#FEE500',
      color: '#3c1e1e',
      padding: '14px 24px',
      fontSize: '16px',
      fontWeight: '600',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '10px'
    },
    link: {
      color: palette.brand.primary,
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: '500'
    },
    linkHover: {
      textDecoration: 'underline'
    },
    divider: {
      display: 'flex',
      alignItems: 'center',
      margin: '20px 0',
      color: palette.text.secondary
    },
    dividerLine: {
      flex: 1,
      height: '1px',
      backgroundColor: '#e1e5e9'
    },
    dividerText: {
      padding: '0 15px',
      fontSize: '14px'
    },
    checkButton: {
      backgroundColor: '#f3f4f6',
      color: '#374151',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      padding: '6px 12px',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    checkButtonDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed',
      backgroundColor: '#f9fafb',
      color: '#9ca3af'
    },
    strengthBar: {
      width: '100%',
      height: '4px',
      backgroundColor: '#e1e5e9',
      borderRadius: '2px',
      overflow: 'hidden',
      marginBottom: '4px'
    },
    strengthFill: {
      height: '100%',
      transition: 'all 0.3s ease',
      borderRadius: '2px'
    },
    strengthText: {
      fontSize: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>회원가입</h1>
          <p style={styles.subtitle}>건강한 삶을 위한 첫 걸음을 시작하세요</p>
          </div>

        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          {/* 기본 정보 */}
          <div style={{ marginBottom: '0px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: palette.text.primary, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaUser style={{ color: palette.brand.primary }} />
              기본 정보
            </h3>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaUser style={{ color: palette.brand.primary }} />
                이름
              </label>
              <input 
                type="text"
                {...register('name')}
                style={{
                  ...styles.input,
                  ...(errors.name ? styles.inputError : {}),
                  '::placeholder': styles.inputPlaceholder
                }}
                placeholder="이름을 입력하세요"
              />
              {errors.name && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.name.message}
                </p>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaEnvelope style={{ color: palette.brand.primary }} />
                이메일
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="email"
                  {...register('email')}
                  style={{
                    ...styles.input,
                    ...(errors.email ? styles.inputError : {}),
                    paddingRight: '180px',
                    '::placeholder': styles.inputPlaceholder
                  }}
                  placeholder="이메일을 입력하세요"
                />
                <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={checkEmailAvailability}
                  disabled={emailCheckLoading || !watchedValues.email || errors.email}
                  style={{
                    ...styles.checkButton,
                    ...(emailCheckLoading || !watchedValues.email || errors.email ? styles.checkButtonDisabled : {}),
                    fontSize: '11px',
                    padding: '6px 8px'
                  }}
                >
                  {emailCheckLoading ? <FaSpinner className="animate-spin" /> : '중복확인'}
                </button>
                <button
                  type="button"
                    onClick={async () => {
                      if (!watchedValues.email || errors.email) return;
                      try {
                        await authService.sendVerificationCode(watchedValues.email);
                        setSuccess('인증 코드가 발송되었습니다.');
                        setShowEmailVerification(true);
                      } catch (error) {
                        setError('인증 코드 발송에 실패했습니다: ' + (error.message || '알 수 없는 오류'));
                      }
                    }}
                    disabled={!watchedValues.email || errors.email || emailVerified}
                    style={{
                      ...styles.checkButton,
                      backgroundColor: emailVerified ? '#10b981' : '#3b82f6',
                      ...(!watchedValues.email || errors.email ? styles.checkButtonDisabled : {}),
                      fontSize: '11px',
                      padding: '6px 8px'
                    }}
                  >
                    {emailVerified ? <FaCheckCircle /> : <FaShieldAlt />}
                    {emailVerified ? '완료' : '인증'}
                </button>
                  </div>
                </div>
              {errors.email && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.email.message}
                </p>
              )}
              {emailAvailable === true && (
                <p style={styles.successText}>
                  <FaCheckCircle />
                  사용 가능한 이메일입니다.
                </p>
              )}
              {emailAvailable === false && (
                <p style={styles.errorText}>
                  <FaTimes />
                  이미 사용 중인 이메일입니다.
                </p>
              )}
              
              {/* 이메일 인증 코드 입력 필드 */}
              {showEmailVerification && !emailVerified && (
                <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <label style={{ ...styles.label, fontSize: '13px', marginBottom: '6px' }}>
                    <FaShieldAlt style={{ marginRight: '6px', color: '#3b82f6' }} />
                    이메일 인증 코드 (6자리)
              </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input 
                      type="text"
                      value={emailVerificationCode}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setEmailVerificationCode(value);
                        setError('');
                      }}
                  style={{
                    ...styles.input,
                        fontSize: '16px',
                        textAlign: 'center',
                        letterSpacing: '2px',
                        fontFamily: 'monospace',
                        flex: 1
                      }}
                      placeholder="123456"
                      maxLength={6}
                />
                <button
                  type="button"
                      onClick={verifyEmailCode}
                      disabled={emailVerificationCode.length !== 6}
                  style={{
                    ...styles.checkButton,
                        backgroundColor: emailVerificationCode.length === 6 ? '#10b981' : '#9ca3af',
                        padding: '8px 12px',
                        fontSize: '12px'
                  }}
                >
                      <FaCheckCircle />
                      확인
                </button>
              </div>
                  <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                    이메일로 발송된 6자리 인증 코드를 입력해주세요.
                  </p>
                    </div>
                  )}
              
              {emailVerified && (
                <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: '#f0fdf4', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                  <p style={{ color: '#16a34a', fontSize: '13px', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FaCheckCircle />
                    이메일 인증이 완료되었습니다.
                  </p>
                </div>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaPhone style={{ color: palette.brand.primary }} />
                전화번호
              </label>
              <div style={{ position: 'relative' }}>
              <input 
                  type="tel"
                  {...register('phone')}
                  onChange={handlePhoneChange}
                style={{
                  ...styles.input,
                    ...(errors.phone ? styles.inputError : {}),
                    paddingRight: '90px',
                    '::placeholder': styles.inputPlaceholder
                  }}
                  placeholder="010-1234-5678"
                />
                <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={checkPhoneAvailability}
                    disabled={phoneCheckLoading || !watchedValues.phone || errors.phone}
                style={{
                      ...styles.checkButton,
                      ...(phoneCheckLoading || !watchedValues.phone || errors.phone ? styles.checkButtonDisabled : {}),
                      fontSize: '11px',
                      padding: '6px 8px'
                    }}
                  >
                    {phoneCheckLoading ? <FaSpinner className="animate-spin" /> : '중복확인'}
                  </button>
            </div>
              </div>
              {errors.phone && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.phone.message}
                </p>
              )}
              {phoneAvailable === true && (
                <p style={styles.successText}>
                  <FaCheckCircle />
                  사용 가능한 전화번호입니다.
                </p>
              )}
              {phoneAvailable === false && (
                <p style={styles.errorText}>
                  <FaTimes />
                  이미 사용 중인 전화번호입니다.
                </p>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaLock style={{ color: palette.brand.primary }} />
                비밀번호
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? "text" : "password"}
                  {...register('password')}
                  onChange={(e) => {
                    register('password').onChange(e);
                    handlePasswordChange(e);
                  }}
                  style={{
                    ...styles.input,
                    ...(errors.password ? styles.inputError : {}),
                    paddingRight: '50px',
                    '::placeholder': styles.inputPlaceholder
                  }}
                  placeholder="비밀번호를 입력하세요"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: palette.text.secondary,
                    cursor: 'pointer',
                    fontSize: '16px'
                  }}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.password.message}
                </p>
              )}
              
              {/* 비밀번호 강도 표시 */}
              {watchedValues.password && (
                <div style={{ marginTop: '8px' }}>
                  <div style={styles.strengthBar}>
                    <div 
                      style={{
                        ...styles.strengthFill,
                        width: `${(passwordStrength.score / 5) * 100}%`,
                        backgroundColor: passwordStrength.score < 2 ? '#ef4444' : 
                                      passwordStrength.score < 4 ? '#f59e0b' : '#10b981'
                      }}
                    />
                  </div>
                  <div style={styles.strengthText}>
                    <span style={{
                      color: passwordStrength.score < 2 ? '#ef4444' : 
                             passwordStrength.score < 4 ? '#f59e0b' : '#10b981',
                      fontWeight: '600'
                    }}>
                    {passwordStrength.score < 2 ? '약함' : 
                     passwordStrength.score < 4 ? '보통' : '강함'}
                    </span>
                    {passwordStrength.feedback.length > 0 && (
                      <span style={{ color: palette.text.secondary, fontSize: '12px', marginLeft: '8px' }}>
                        ({passwordStrength.feedback.join(', ')})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaLock style={{ color: palette.brand.primary }} />
                비밀번호 확인
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showConfirmPassword ? "text" : "password"}
                  {...register('confirmPassword')}
                  style={{
                    ...styles.input,
                    ...(errors.confirmPassword ? styles.inputError : {}),
                    paddingRight: '50px',
                    '::placeholder': styles.inputPlaceholder
                  }}
                  placeholder="비밀번호를 다시 입력하세요"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: palette.text.secondary,
                    cursor: 'pointer',
                    fontSize: '16px'
                  }}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.confirmPassword.message}
                </p>
              )}
              
              {/* 비밀번호 일치 확인 */}
              {watchedValues.password && watchedValues.confirmPassword && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    color: watchedValues.password === watchedValues.confirmPassword ? '#10b981' : '#ef4444'
                  }}>
                    {watchedValues.password === watchedValues.confirmPassword ? (
                      <>
                        <FaCheckCircle />
                        비밀번호가 일치합니다.
                      </>
                    ) : (
                      <>
                        <FaTimes />
                        비밀번호가 일치하지 않습니다.
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            </div>

          {/* 추가 정보 */}
          <div style={{ marginBottom: '0px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: palette.text.primary, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaChartLine style={{ color: palette.brand.primary }} />
              추가 정보 (선택사항)
            </h3>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaBirthdayCake style={{ color: palette.brand.primary }} />
                생년월일
              </label>
                <input
                type="date"
                {...register('birthDate')}
                style={{
                  ...styles.input,
                  ...(errors.birthDate ? styles.inputError : {})
                }}
              />
              {errors.birthDate && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.birthDate.message}
                </p>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaVenusMars style={{ color: palette.brand.primary }} />
                성별
              </label>
              <select
                {...register('gender')}
                style={{
                  ...styles.input,
                  ...(errors.gender ? styles.inputError : {})
                }}
              >
                <option value="">선택해주세요</option>
                <option value="MALE">남성</option>
                <option value="FEMALE">여성</option>
                <option value="OTHER">기타</option>
              </select>
              {errors.gender && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.gender.message}
                </p>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaRuler style={{ color: palette.brand.primary }} />
                키 (cm)
              </label>
                <input
                type="text"
                {...register('height')}
                style={{
                  ...styles.input,
                  ...(errors.height ? styles.inputError : {}),
                  '::placeholder': styles.inputPlaceholder
                }}
                placeholder="170"
              />
              {errors.height && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.height.message}
                </p>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaWeight style={{ color: palette.brand.primary }} />
                몸무게 (kg)
              </label>
              <input
                type="text"
                {...register('weight')}
                style={{
                  ...styles.input,
                  ...(errors.weight ? styles.inputError : {}),
                  '::placeholder': styles.inputPlaceholder
                }}
                placeholder="70"
              />
              {errors.weight && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.weight.message}
                </p>
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <FaRunning style={{ color: palette.brand.primary }} />
                활동 수준
              </label>
              <select
                {...register('activityLevel')}
                style={{
                  ...styles.input,
                  ...(errors.activityLevel ? styles.inputError : {})
                }}
              >
                <option value="">선택해주세요</option>
                <option value="SEDENTARY">거의 활동하지 않음</option>
                <option value="LIGHT">가벼운 활동 (주 1-3회)</option>
                <option value="MODERATE">보통 활동 (주 3-5회)</option>
                <option value="ACTIVE">활발한 활동 (주 6-7회)</option>
                <option value="VERY_ACTIVE">매우 활발한 활동 (주 7회 이상)</option>
              </select>
              {errors.activityLevel && (
                <p style={styles.errorText}>
                  <FaExclamationTriangle />
                  {errors.activityLevel.message}
                </p>
              )}
            </div>
          </div>

          {/* 에러 및 성공 메시지 */}
            {error && (
            <div style={styles.errorText}>
              <FaExclamationTriangle />
              {error}
            </div>
          )}
          {success && (
            <div style={styles.successText}>
              <FaCheckCircle />
              {success}
              </div>
            )}


          {/* 제출 버튼 */}
            <button 
              type="submit" 
            disabled={loading}
              style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {})
              }}
              onClick={() => {
                // 디버깅 로그 (필요시 주석 해제)
                // console.log('회원가입 버튼 클릭 - isValid:', isValid, 'loading:', loading);
                // console.log('form errors:', errors);
                // console.log('watched values:', watchedValues);
              }}
            >
              {loading ? (
                <>
                <FaSpinner className="animate-spin" />
                처리 중...
                </>
              ) : (
                <>
                <FaUser />
                  회원가입
                </>
              )}
            </button>

          {/* Kakao 회원가입 */}
            <div style={styles.divider}>
            <div style={styles.dividerLine}></div>
              <span style={styles.dividerText}>또는</span>
            <div style={styles.dividerLine}></div>
            </div>
            
            <button
            type="button"
            onClick={handleKakaoSignUp}
            style={styles.kakaoButton}
            >
            <FaUser />
              Kakao로 회원가입
            </button>


          {/* 로그인 링크 */}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <p style={{ color: palette.text.secondary, fontSize: '14px' }}>
              이미 계정이 있으신가요?{' '}
              <Link to="/signin" style={styles.link}>
                로그인하기
              </Link>
            </p>
          </div>
        </form>
        </div>

      {/* 이메일 인증 모달 */}
      {emailVerificationModal && (
        <EmailVerificationModal
          email={watchedValues.email}
          onVerify={async (code) => {
            try {
              const result = await authService.verifyEmailCode(watchedValues.email, code);
              
              if (result.success) {
                // 이메일 인증 완료 후 홈페이지로 리다이렉트
                setTimeout(() => {
                  window.location.href = '/home';
                }, 1500);
              }
              
              return result;
            } catch (error) {
              return { success: false, message: '인증 처리 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류') };
            }
          }}
          onResend={async () => {
            try {
              await authService.sendVerificationCode(watchedValues.email);
            } catch (error) {
              throw new Error('인증 코드 재발송에 실패했습니다: ' + (error.message || '알 수 없는 오류'));
            }
          }}
          onClose={() => setEmailVerificationModal(false)}
        />
      )}
    </div>
  );
}