// 핸드폰 인증 서비스 (카카오 알림톡 연동)
import kakaoNotificationService from './kakaoNotificationService';

class PhoneVerificationService {
  constructor() {
    this.verificationCodes = new Map(); // 메모리에 인증번호 저장
    this.verificationAttempts = new Map(); // 시도 횟수 추적
    this.maxAttempts = 3; // 최대 시도 횟수
    this.codeExpiry = 3 * 60 * 1000; // 3분 (밀리초)
  }

  // 인증번호 생성 (6자리)
  generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // 인증번호 전송 (NICE API 시뮬레이션)
  async sendVerificationCode(phoneNumber) {
    try {
      // 전화번호 형식 검증
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('올바른 핸드폰 번호 형식이 아닙니다.');
      }

      // 기존 인증번호가 있으면 제거
      if (this.verificationCodes.has(phoneNumber)) {
        this.verificationCodes.delete(phoneNumber);
      }

      // 새 인증번호 생성
      const verificationCode = this.generateVerificationCode();
      const expiryTime = Date.now() + this.codeExpiry;

      // 인증번호 저장
      this.verificationCodes.set(phoneNumber, {
        code: verificationCode,
        expiryTime: expiryTime,
        attempts: 0,
        createdAt: Date.now()
      });

      // 시도 횟수 초기화
      this.verificationAttempts.set(phoneNumber, 0);

      // 카카오 알림톡 API 호출
      await this.sendKakaoNotification(phoneNumber, verificationCode);

      // 자동 만료 타이머 설정
      setTimeout(() => {
        this.verificationCodes.delete(phoneNumber);
        this.verificationAttempts.delete(phoneNumber);
      }, this.codeExpiry);

      return {
        success: true,
        message: '인증번호가 전송되었습니다.',
        phoneNumber: this.maskPhoneNumber(phoneNumber),
        expiryTime: expiryTime
      };

    } catch (error) {
      console.error('인증번호 전송 실패:', error);
      throw new Error(error.message || '인증번호 전송에 실패했습니다.');
    }
  }

  // 인증번호 확인
  async verifyCode(phoneNumber, inputCode) {
    try {
      const verificationData = this.verificationCodes.get(phoneNumber);
      
      if (!verificationData) {
        throw new Error('인증번호를 먼저 요청해주세요.');
      }

      // 만료 시간 확인
      if (Date.now() > verificationData.expiryTime) {
        this.verificationCodes.delete(phoneNumber);
        this.verificationAttempts.delete(phoneNumber);
        throw new Error('인증번호가 만료되었습니다. 다시 요청해주세요.');
      }

      // 시도 횟수 확인
      const attempts = this.verificationAttempts.get(phoneNumber) || 0;
      if (attempts >= this.maxAttempts) {
        this.verificationCodes.delete(phoneNumber);
        this.verificationAttempts.delete(phoneNumber);
        throw new Error('인증번호 시도 횟수를 초과했습니다. 다시 요청해주세요.');
      }

      // 인증번호 확인
      if (verificationData.code !== inputCode) {
        const newAttempts = attempts + 1;
        this.verificationAttempts.set(phoneNumber, newAttempts);
        
        const remainingAttempts = this.maxAttempts - newAttempts;
        throw new Error(`인증번호가 올바르지 않습니다. (남은 시도: ${remainingAttempts}회)`);
      }

      // 인증 성공 - 데이터 정리
      this.verificationCodes.delete(phoneNumber);
      this.verificationAttempts.delete(phoneNumber);

      return {
        success: true,
        message: '핸드폰 번호가 인증되었습니다.',
        phoneNumber: phoneNumber,
        verifiedAt: Date.now()
      };

    } catch (error) {
      console.error('인증번호 확인 실패:', error);
      throw new Error(error.message || '인증번호 확인에 실패했습니다.');
    }
  }

  // 전화번호 형식 검증
  validatePhoneNumber(phoneNumber) {
    // 한국 핸드폰 번호 형식 검증 (010, 011, 016, 017, 018, 019)
    const phoneRegex = /^01[0-9]\d{7,8}$/;
    return phoneRegex.test(phoneNumber);
  }

  // 전화번호 마스킹
  maskPhoneNumber(phoneNumber) {
    if (phoneNumber.length >= 7) {
      return phoneNumber.replace(/(\d{3})\d{4}(\d{4})/, '$1-****-$2');
    }
    return phoneNumber;
  }

  // 카카오 알림톡 API 호출
  async sendKakaoNotification(phoneNumber, verificationCode) {
    try {
      // 카카오 알림톡 서비스 사용
      return await kakaoNotificationService.sendKakaoNotification(phoneNumber, verificationCode);
    } catch (error) {
      // 카카오 API 실패 시 개발용 콘솔 출력
      if (process.env.NODE_ENV === 'development') {
        console.log(`📱 [개발용] ${phoneNumber}로 전송된 인증번호: ${verificationCode}`);
        console.log('💡 카카오 API 키를 설정하면 실제 알림톡이 전송됩니다.');
      }
      throw error;
    }
  }

  // 인증 상태 확인
  getVerificationStatus(phoneNumber) {
    const verificationData = this.verificationCodes.get(phoneNumber);
    if (!verificationData) {
      return { verified: false, message: '인증번호를 요청해주세요.' };
    }

    const now = Date.now();
    const remainingTime = Math.max(0, verificationData.expiryTime - now);
    const attempts = this.verificationAttempts.get(phoneNumber) || 0;

    return {
      verified: false,
      remainingTime: Math.floor(remainingTime / 1000),
      attempts: attempts,
      maxAttempts: this.maxAttempts,
      message: `인증번호가 전송되었습니다. (남은 시간: ${Math.floor(remainingTime / 60)}:${Math.floor((remainingTime % 60) / 10)}${Math.floor((remainingTime % 60) % 10)})`
    };
  }

  // 인증번호 재전송
  async resendVerificationCode(phoneNumber) {
    // 기존 인증번호 제거
    this.verificationCodes.delete(phoneNumber);
    this.verificationAttempts.delete(phoneNumber);
    
    // 새 인증번호 전송
    return await this.sendVerificationCode(phoneNumber);
  }

  // 인증 데이터 정리 (페이지 이탈 시)
  cleanup(phoneNumber) {
    this.verificationCodes.delete(phoneNumber);
    this.verificationAttempts.delete(phoneNumber);
  }

  // 모든 인증 데이터 정리
  cleanupAll() {
    this.verificationCodes.clear();
    this.verificationAttempts.clear();
  }
}

// 싱글톤 인스턴스 생성
const phoneVerificationService = new PhoneVerificationService();

export default phoneVerificationService;
