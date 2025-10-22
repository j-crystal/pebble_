import React, { useState, useEffect, useRef } from 'react';
import { palette, buttonPrimary, buttonSecondary, shadow } from '../../utils/ui';
import { FaEnvelope, FaTimes, FaCheckCircle, FaClock, FaRedo } from 'react-icons/fa';

export default function EmailVerificationModal({ email, onVerify, onClose, onResend }) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5분 = 300초
  const [canResend, setCanResend] = useState(false);
  
  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // 타이머
  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // 포맷된 시간 (MM:SS)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 코드 입력 핸들러
  const handleChange = (index, value) => {
    // 숫자만 허용
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError('');

    // 다음 입력 칸으로 자동 이동
    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }

    // 모든 칸이 채워지면 자동 검증
    if (newCode.every(digit => digit !== '')) {
      handleVerify(newCode.join(''));
    }
  };

  // 키보드 이벤트 핸들러
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  // 붙여넣기 핸들러
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newCode = pastedData.split('');
    
    setCode([
      newCode[0] || '',
      newCode[1] || '',
      newCode[2] || '',
      newCode[3] || '',
      newCode[4] || '',
      newCode[5] || '',
    ]);

    // 마지막 입력 칸으로 포커스
    const lastIndex = Math.min(pastedData.length, 5);
    inputRefs[lastIndex].current?.focus();

    // 6자리가 모두 채워지면 자동 검증
    if (pastedData.length === 6) {
      handleVerify(pastedData);
    }
  };

  // 인증 코드 검증
  const handleVerify = async (verificationCode) => {
    setLoading(true);
    setError('');

    try {
      const result = await onVerify(verificationCode);
      
      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        setError(result.message || '인증 코드가 올바르지 않습니다.');
        setCode(['', '', '', '', '', '']);
        inputRefs[0].current?.focus();
      }
    } catch (err) {
      setError(err.message || '인증에 실패했습니다. 다시 시도해주세요.');
      setCode(['', '', '', '', '', '']);
      inputRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  // 재발송
  const handleResend = async () => {
    if (!canResend) return;
    
    setLoading(true);
    setError('');
    
    try {
      await onResend();
      setTimeLeft(300);
      setCanResend(false);
      setCode(['', '', '', '', '', '']);
      inputRefs[0].current?.focus();
    } catch (err) {
      setError('인증 코드 재발송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div style={styles.header}>
          <button style={styles.closeButton} onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* 아이콘 */}
        <div style={styles.iconWrapper}>
          {success ? (
            <FaCheckCircle style={{...styles.icon, color: '#10b981'}} />
          ) : (
            <FaEnvelope style={styles.icon} />
          )}
        </div>

        {/* 제목 */}
        <h2 style={styles.title}>
          {success ? '인증 완료!' : '이메일 인증'}
        </h2>

        {/* 설명 */}
        <p style={styles.description}>
          {success ? (
            '이메일 인증이 완료되었습니다.'
          ) : (
            <>
              <strong>{email}</strong>으로<br />
              6자리 인증 코드를 발송했습니다.
            </>
          )}
        </p>

        {!success && (
          <>
            {/* 인증 코드 입력 */}
            <div style={styles.codeInputContainer}>
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={inputRefs[index]}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  style={{
                    ...styles.codeInput,
                    ...(digit ? styles.codeInputFilled : {}),
                    ...(error ? styles.codeInputError : {})
                  }}
                  disabled={loading || success}
                  autoFocus={index === 0}
                />
              ))}
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div style={styles.errorMessage}>
                <FaTimes style={styles.errorIcon} />
                {error}
              </div>
            )}

            {/* 타이머 & 재발송 */}
            <div style={styles.footer}>
              <div style={styles.timer}>
                <FaClock style={styles.timerIcon} />
                <span style={{color: timeLeft < 60 ? '#ef4444' : palette.textMuted}}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <button
                onClick={handleResend}
                disabled={!canResend || loading}
                style={{
                  ...styles.resendButton,
                  ...(canResend ? {} : styles.resendButtonDisabled)
                }}
              >
                <FaRedo style={styles.resendIcon} />
                {canResend ? '재발송' : '재발송 대기'}
              </button>
            </div>

            {/* 도움말 */}
            <p style={styles.helpText}>
              인증 코드가 오지 않나요? 스팸 메일함을 확인해보세요.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
    padding: '20px',
  },
  modal: {
    backgroundColor: palette.surface,
    borderRadius: '24px',
    padding: '32px',
    maxWidth: '480px',
    width: '100%',
    boxShadow: shadow.xl,
    position: 'relative',
  },
  header: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: '8px',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    color: palette.textMuted,
    cursor: 'pointer',
    padding: '4px',
    transition: 'color 0.2s ease',
  },
  iconWrapper: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: palette.brandSoft,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
  },
  icon: {
    fontSize: '40px',
    color: palette.brand,
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    color: palette.text,
    textAlign: 'center',
    marginBottom: '12px',
  },
  description: {
    fontSize: '15px',
    color: palette.textMuted,
    textAlign: 'center',
    marginBottom: '32px',
    lineHeight: 1.6,
  },
  codeInputContainer: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    marginBottom: '24px',
  },
  codeInput: {
    width: '56px',
    height: '64px',
    fontSize: '24px',
    fontWeight: 700,
    textAlign: 'center',
    border: `2px solid ${palette.border}`,
    borderRadius: '12px',
    outline: 'none',
    transition: 'all 0.2s ease',
    backgroundColor: palette.surface,
  },
  codeInputFilled: {
    borderColor: palette.brand,
    backgroundColor: palette.brandSoft,
    color: palette.brand,
  },
  codeInputError: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  errorMessage: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px 16px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    color: '#dc2626',
    fontSize: '14px',
    marginBottom: '20px',
  },
  errorIcon: {
    fontSize: '14px',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '20px',
    borderTop: `1px solid ${palette.border}`,
  },
  timer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '15px',
    fontWeight: 600,
  },
  timerIcon: {
    fontSize: '14px',
    color: palette.textMuted,
  },
  resendButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    backgroundColor: palette.brand,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  resendButtonDisabled: {
    backgroundColor: palette.border,
    color: palette.textMuted,
    cursor: 'not-allowed',
  },
  resendIcon: {
    fontSize: '12px',
  },
  helpText: {
    fontSize: '13px',
    color: palette.textMuted,
    textAlign: 'center',
    marginTop: '20px',
    marginBottom: 0,
  },
};

