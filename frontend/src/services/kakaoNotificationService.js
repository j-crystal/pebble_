// 카카오 알림톡 서비스
class KakaoNotificationService {
  constructor() {
    this.verificationCodes = new Map(); // 메모리에 인증번호 저장
    this.verificationAttempts = new Map(); // 시도 횟수 추적
    this.maxAttempts = 3; // 최대 시도 횟수
    this.codeExpiry = 3 * 60 * 1000; // 3분 (밀리초)
    this.apiKey = process.env.REACT_APP_KAKAO_API_KEY || 'YOUR_KAKAO_API_KEY';
  }

  // 인증번호 생성 (6자리)
  generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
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
      // 실제 카카오 알림톡 API 호출
      const response = await fetch('https://kapi.kakao.com/v2/api/talk/memo/default/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          template_object: JSON.stringify({
            object_type: 'text',
            text: `🔐 pebble 인증번호\n\n인증번호: ${verificationCode}\n\n3분 내에 입력해주세요.\n\npebble - AI 기반 건강관리 서비스`,
            link: {
              web_url: 'https://pebble.com',
              mobile_web_url: 'https://pebble.com'
            },
            button_title: 'pebble 바로가기'
          })
        })
      });

      const data = await response.json();
      
      if (data.result_code === 0) {
        return { success: true, message: '인증번호가 전송되었습니다.' };
      } else {
        throw new Error(data.msg || '알림톡 전송에 실패했습니다.');
      }
    } catch (error) {
      console.error('카카오 알림톡 전송 실패:', error);
      throw new Error('알림톡 전송에 실패했습니다.');
    }
  }

  // 인증번호 전송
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

      // 카카오 알림톡 전송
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

  // 카카오 API 키 설정
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  // 카카오 API 키 확인
  getApiKey() {
    return this.apiKey;
  }
}

// 싱글톤 인스턴스 생성
const kakaoNotificationService = new KakaoNotificationService();

export default kakaoNotificationService;
