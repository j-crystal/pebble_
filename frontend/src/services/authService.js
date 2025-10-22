// 인증 관련 서비스
import apiService from './api';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.isInitialized = false;
    // 비동기 초기화는 별도로 처리
  }

  // 프로필 조회 (서버에서 현재 사용자 정보 가져오기)
  async getProfile() {
    try {
      const response = await apiService.getProfile();
      return response;
    } catch (error) {
      console.error('프로필 조회 실패:', error);
      throw error;
    }
  }

  // httpOnly 쿠키 기반 사용자 로드 (서버에서 프로필 조회)
  async loadCurrentUser() {
    try {
      const response = await apiService.getProfile();
      if (response.success) {
        this.currentUser = response.data;
        return this.currentUser;
      } else {
        this.currentUser = null;
        return null;
      }
    } catch (error) {
      // 400, 401, 403 에러는 인증되지 않은 사용자 (정상적인 상황)
      if (error.message && (error.message.includes('400') || error.message.includes('401') || error.message.includes('403'))) {
        this.currentUser = null;
        return null;
      }
      console.log('사용자 로그인 상태 확인:', error.message);
      this.currentUser = null;
      return null;
    }
  }

  // 현재 사용자 저장 (httpOnly 쿠키 기반)
  saveCurrentUser(user) {
    this.currentUser = user;
    
    // localStorage에도 저장 (Kakao 로그인 등에서 사용)
    if (user) {
      localStorage.setItem('helthapp_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('helthapp_current_user');
    }
    
    // 로그인 상태 변경 이벤트 발생
    this.dispatchAuthChangeEvent();
    
    // 비활성화 타이머 리셋 이벤트 발생
    if (user) {
      window.dispatchEvent(new CustomEvent('userActivity'));
    }
  }

  // 인증 상태 변경 이벤트 발생
  dispatchAuthChangeEvent() {
    const event = new CustomEvent('authStateChanged', {
      detail: { user: this.currentUser }
    });
    window.dispatchEvent(event);
  }

  // 회원가입
  async signUp(userData) {
    try {
      const response = await apiService.signUp(userData);
      
      // 회원가입 성공 시 자동 로그인
      if (response.success && response.data) {
        // 토큰은 httpOnly 쿠키로 관리되므로 localStorage에 저장하지 않음
        this.saveCurrentUser(response.data);
        this.dispatchAuthChangeEvent();
      }
      
      return response;
    } catch (error) {
      console.error('회원가입 실패:', error);
      throw error;
    }
  }

  // 로그인
  async signIn(email, password) {
    try {
      console.log('로그인 시작:', email);
      const response = await apiService.signIn(email, password);
      
      // 로그인 성공 시 사용자 정보 저장
      if (response.success && response.data) {
        console.log('로그인 성공, 사용자 정보 저장');
        // httpOnly 쿠키 기반 인증 - 토큰은 쿠키로 자동 설정됨
        // refresh token만 localStorage에 저장 (토큰 갱신용)
        if (response.data.refreshToken) {
          localStorage.setItem('helthapp_refresh_token', response.data.refreshToken);
          console.log('refresh token 저장됨');
        }
        this.saveCurrentUser(response.data);
        this.dispatchAuthChangeEvent();
        
        // 쿠키 확인 (디버깅용)
        console.log('현재 쿠키:', document.cookie);
      }
      
      return response;
    } catch (error) {
      console.error('로그인 실패:', error);
      throw error;
    }
  }

  // 로그아웃
  async logout() {
    try {
      // 백엔드에 로그아웃 요청
      await apiService.signOut();
    } catch (error) {
      console.error('로그아웃 API 호출 실패:', error);
      // API 호출 실패해도 로컬 로그아웃은 진행
    }
    
    // Kakao 로그인 사용자인 경우 Kakao 로그아웃도 처리
    if (this.currentUser && this.currentUser.kakaoId) {
      try {
        // Kakao 로그아웃 처리 (선택적)
        if (window.Kakao && window.Kakao.Auth) {
          window.Kakao.Auth.logout(() => {
            console.log('Kakao 로그아웃 완료');
          });
        }
      } catch (error) {
        console.error('Kakao 로그아웃 실패:', error);
        // Kakao 로그아웃 실패해도 계속 진행
      }
    }
    
    // 로컬 로그아웃 처리 (httpOnly 쿠키는 서버에서 자동 삭제됨)
    localStorage.removeItem('helthapp_refresh_token');
    localStorage.removeItem('helthapp_current_user');
    
    // 사용자별 건강 데이터는 유지 (다시 로그인할 때 사용)
    // 필요시 사용자별 데이터도 삭제하려면 아래 주석 해제
    // this.clearUserHealthData();
    
    this.saveCurrentUser(null);
    this.dispatchAuthChangeEvent();
    
    return { success: true, message: '로그아웃되었습니다.' };
  }

  // 사용자별 건강 데이터 정리 (선택적)
  clearUserHealthData() {
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      const userId = currentUser.id || currentUser.email || 'anonymous';
      const keysToRemove = [
        `pebble_health_data_${userId}`,
        `pebble_health_recent_${userId}`,
        `pebble_health_goals_${userId}`,
        `pebble_health_profile_${userId}`
      ];
      
      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
      });
    }
  }

  // 현재 사용자 정보 가져오기
  getCurrentUser() {
    // 메모리에 사용자 정보가 있으면 반환
    if (this.currentUser) {
      return this.currentUser;
    }
    
    // 메모리에 없으면 localStorage에서 읽어오기
    try {
      const storedUser = localStorage.getItem('helthapp_current_user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        this.currentUser = user;
        return user;
      }
    } catch (error) {
      console.error('사용자 정보 읽기 실패:', error);
    }
    
    return null;
  }

  // 로그인 상태 확인 (비동기)
  async isLoggedIn() {
    try {
      // 먼저 로컬에서 사용자 정보 확인
      const currentUser = this.getCurrentUser();
      
      if (currentUser) {
        // 서버에서 실제 인증 상태 확인
        try {
          const response = await this.getProfile();
          if (response.success && response.data) {
            this.saveCurrentUser(response.data);
            return true;
          } else {
            this.logout();
            return false;
          }
        } catch (error) {
          // 400, 401, 403 에러는 인증되지 않은 사용자
          if (error.message && (error.message.includes('400') || error.message.includes('401') || error.message.includes('403'))) {
            this.logout();
            return false;
          }
          console.error('인증 상태 확인 실패:', error);
          this.logout();
          return false;
        }
      } else {
        return false;
      }
    } catch (error) {
      console.error('로그인 상태 확인 실패:', error);
      return false;
    }
  }

  // 인증 상태 초기화
  async initializeAuth() {
    if (this.isInitialized) return;
    
    try {
      await this.loadCurrentUser();
      this.isInitialized = true;
    } catch (error) {
      console.log('인증 상태 초기화 실패:', error.message);
      this.currentUser = null;
      this.isInitialized = true;
    }
  }

  // 이메일 중복 검사
  async checkEmailDuplicate(email) {
    try {
      const response = await apiService.checkEmailDuplicate(email);
      return response;
    } catch (error) {
      console.error('이메일 중복 확인 실패:', error);
      // API 호출 실패 시 기본값 반환
      return {
        available: true,
        message: '이메일 중복 확인을 할 수 없습니다.'
      };
    }
  }

  // 핸드폰 번호 중복 검사
  async checkPhoneDuplicate(phone) {
    try {
      const response = await apiService.checkPhoneDuplicate(phone);
      return response;
    } catch (error) {
      console.error('핸드폰 번호 중복 확인 실패:', error);
      // API 호출 실패 시 기본값 반환
      return {
        available: true,
        message: '핸드폰 번호 중복 확인을 할 수 없습니다.'
      };
    }
  }

  // 이메일 사용 가능 여부 확인 (새로운 메서드)
  async checkEmailAvailability(email) {
    try {
      const response = await apiService.checkEmailAvailability(email);
      return response;
    } catch (error) {
      console.error('이메일 사용 가능 여부 확인 실패:', error);
      
      // 네트워크 에러인 경우 사용자에게 알림
      if (error.name === 'NetworkError') {
        return {
          success: false,
          data: null,
          message: '서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.'
        };
      }
      
      // API 호출 실패 시 기본값 반환 (사용 가능으로 처리)
      return {
        success: true,
        data: false, // false = 사용 가능
        message: '이메일 중복 확인을 할 수 없습니다.'
      };
    }
  }

  // 핸드폰 번호 사용 가능 여부 확인 (새로운 메서드)
  async checkPhoneAvailability(phone) {
    try {
      const response = await apiService.checkPhoneAvailability(phone);
      return response;
    } catch (error) {
      console.error('핸드폰 번호 사용 가능 여부 확인 실패:', error);
      // API 호출 실패 시 기본값 반환 (사용 가능으로 처리)
      return {
        success: true,
        data: false, // false = 사용 가능
        message: '핸드폰 번호 중복 확인을 할 수 없습니다.'
      };
    }
  }

  // 프로필 업데이트
  async updateProfile(profileData) {
    try {
      console.log('프로필 업데이트 시작:', profileData);
      const response = await apiService.updateProfile(profileData);
      
      if (response.success && response.data) {
        console.log('프로필 업데이트 성공, 사용자 정보 갱신');
        this.saveCurrentUser(response.data);
        this.dispatchAuthChangeEvent();
        
        // 사용자 활동 이벤트 발생 (비활성 타이머 리셋)
        window.dispatchEvent(new CustomEvent('userActivity'));
      }
      
      return response;
    } catch (error) {
      console.error('프로필 업데이트 실패:', error);
      throw error;
    }
  }

  // 비밀번호 변경
  async changePassword(passwordData) {
    try {
      const response = await apiService.changePassword(passwordData);
      return response;
    } catch (error) {
      console.error('비밀번호 변경 실패:', error);
      throw error;
    }
  }

  // 이메일 변경
  async changeEmail(emailData) {
    try {
      const response = await apiService.changeEmail(emailData);
      return response;
    } catch (error) {
      console.error('이메일 변경 실패:', error);
      throw error;
    }
  }

  // 설정 업데이트
  async updateSettings(settings) {
    try {
      const response = await apiService.updateSettings(settings);
      return response;
    } catch (error) {
      console.error('설정 업데이트 실패:', error);
      throw error;
    }
  }

  // 비밀번호 재설정 이메일 발송
  async sendPasswordResetEmail(email) {
    try {
      const response = await apiService.post('/password-reset/send-email', { email });
      return response;
    } catch (error) {
      console.error('비밀번호 재설정 이메일 발송 에러:', error);
      return { success: false, message: '이메일 발송 중 오류가 발생했습니다.' };
    }
  }

  // 비밀번호 재설정
  async resetPassword(token, newPassword) {
    try {
      const response = await apiService.post('/password-reset/reset', { 
        token, 
        password: newPassword 
      });
      return response;
    } catch (error) {
      console.error('비밀번호 재설정 에러:', error);
      return { success: false, message: '비밀번호 재설정 중 오류가 발생했습니다.' };
    }
  }

  // 재설정 토큰 유효성 검사
  async validateResetToken(token) {
    try {
      const response = await apiService.get(`/password-reset/validate-token?token=${token}`);
      return response;
    } catch (error) {
      console.error('토큰 유효성 검사 에러:', error);
      return { success: false, message: '토큰 검증 중 오류가 발생했습니다.' };
    }
  }

  // 계정 삭제
  async deleteAccount() {
    try {
      const response = await apiService.deleteAccount();
      
      if (response.success) {
        this.saveCurrentUser(null);
        localStorage.clear();
      }
      
      return response;
    } catch (error) {
      console.error('계정 삭제 실패:', error);
      throw error;
    }
  }

  // 이메일 인증 코드 발송
  async sendVerificationCode(email) {
    try {
      console.log('이메일 인증 코드 발송 요청:', email);
      const response = await apiService.post('/auth/send-verification', { email });
      console.log('이메일 인증 코드 발송 응답:', response);
      return response;
    } catch (error) {
      console.error('인증 코드 발송 실패:', error);
      console.error('에러 상세:', error.response?.data || error.message);
      
      // 네트워크 에러인 경우 사용자 친화적 메시지
      if (error.name === 'NetworkError') {
        throw new Error('서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해주세요.');
      }
      
      // 백엔드에서 온 에러 메시지가 있으면 사용
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      throw error;
    }
  }

  // 이메일 인증 코드 검증
  async verifyCode(email, code) {
    try {
      console.log('이메일 인증 코드 검증 요청:', { email, code });
      const response = await apiService.post('/auth/verify-email', { email, code });
      console.log('이메일 인증 코드 검증 응답:', response);
      return response;
    } catch (error) {
      console.error('이메일 인증 실패:', error);
      console.error('에러 상세:', error.response?.data || error.message);
      
      // 백엔드에서 온 에러 메시지가 있으면 사용
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      throw error;
    }
  }

  // 이메일 인증 코드 검증 (별칭 메서드)
  async verifyEmailCode(email, code) {
    return this.verifyCode(email, code);
  }

  // 비밀번호 재설정 (이메일 인증 후)
  async resetPassword(email, newPassword) {
    try {
      const response = await apiService.post('/auth/reset-password-verified', { 
        email, 
        newPassword 
      });
      return response;
    } catch (error) {
      console.error('비밀번호 재설정 실패:', error);
      throw error;
    }
  }

  // Kakao 로그인
  async kakaoLogin(kakaoUserData) {
    try {
      const response = await apiService.post('/auth/kakao-login', kakaoUserData);

      // 로그인 성공 시 사용자 정보 저장
      if (response.success && response.data) {
        // 임시로 localStorage에 토큰 저장 (쿠키 문제 해결 전까지)
        if (response.data.token) {
          localStorage.setItem('helthapp_token', response.data.token);
        }
        if (response.data.refreshToken) {
          localStorage.setItem('helthapp_refresh_token', response.data.refreshToken);
        }
        this.saveCurrentUser(response.data);
        this.dispatchAuthChangeEvent();
      }

      return response;
    } catch (error) {
      console.error('Kakao 로그인 실패:', error);
      throw error;
    }
  }

  // Kakao 회원가입
  async kakaoSignup(kakaoUserData) {
    try {
      const response = await apiService.post('/auth/kakao-signup', kakaoUserData);

      // 회원가입 성공 시 사용자 정보 저장
      if (response.success && response.data) {
        // 임시로 localStorage에 토큰 저장 (쿠키 문제 해결 전까지)
        if (response.data.token) {
          localStorage.setItem('helthapp_token', response.data.token);
        }
        if (response.data.refreshToken) {
          localStorage.setItem('helthapp_refresh_token', response.data.refreshToken);
        }
        this.saveCurrentUser(response.data);
        this.dispatchAuthChangeEvent();
      }

      return response;
    } catch (error) {
      console.error('Kakao 회원가입 실패:', error);
      throw error;
    }
  }
}

// 싱글톤 인스턴스 생성
const authService = new AuthService();
export default authService;