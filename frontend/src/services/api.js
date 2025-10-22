// API 서비스
const API_BASE_URL = (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_BASE_URL) || 'http://localhost:8080/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL.replace(/\/$/, '');
    this.refreshPromise = null; // Single refresh promise for concurrent requests
    this.requestQueue = []; // 대기 중인 요청들
    this.isRefreshing = false; // 갱신 중인지 여부
  }

  // httpOnly 쿠키 기반 인증 (프론트엔드에서 토큰 직접 접근 불가)
  getAccessToken() {
    // httpOnly 쿠키는 자동으로 서버에 전송되므로 프론트엔드에서 직접 읽을 필요 없음
    return null;
  }

  // 공통 요청 메서드
  async request(endpoint, options = {}) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${this.baseURL}${cleanEndpoint}`;
    
    // API 요청 시 사용자 활동 이벤트 발생
    window.dispatchEvent(new CustomEvent('userActivity'));
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // 쿠키 포함
      mode: 'cors', // CORS 모드 명시
      ...options,
    };

    // httpOnly 쿠키 기반 인증 (Authorization 헤더 불필요)
    console.log('API 요청:', url, 'credentials:', config.credentials);
    console.log('현재 쿠키:', document.cookie);

    try {
      const response = await fetch(url, config);
      
      // 네트워크 에러 처리
      if (!response.ok) {
        if (response.status === 401) {
          // 401 에러 시 토큰 갱신 시도
          return await this.handleTokenRefresh(endpoint, options);
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API 요청 실패:', error);
      
      // 네트워크 에러인 경우 더 자세한 정보 제공
      if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        const networkError = new Error('서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해주세요.');
        networkError.name = 'NetworkError';
        throw networkError;
      }
      
      throw error;
    }
  }

  // 토큰 갱신 처리 (동시 요청 대응)
  async handleTokenRefresh(originalEndpoint, originalOptions) {
    // 이미 갱신 중이면 대기
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.requestQueue.push({ resolve, reject, originalEndpoint, originalOptions });
      });
    }

    this.isRefreshing = true;

    try {
      // 토큰 갱신 실행
      const result = await this.performTokenRefresh();
      
      // 대기 중인 요청들 재시도
      this.processRequestQueue();
      
      // 원래 요청 재시도
      return await this.request(originalEndpoint, originalOptions);
    } catch (error) {
      // 갱신 실패 시 대기 중인 요청들 모두 실패 처리
      this.rejectRequestQueue(error);
      throw error;
    } finally {
      this.isRefreshing = false;
    }
  }

  // 대기 중인 요청들 처리
  processRequestQueue() {
    this.requestQueue.forEach(({ resolve, reject, originalEndpoint, originalOptions }) => {
      this.request(originalEndpoint, originalOptions)
        .then(resolve)
        .catch(reject);
    });
    this.requestQueue = [];
  }

  // 대기 중인 요청들 실패 처리
  rejectRequestQueue(error) {
    this.requestQueue.forEach(({ reject }) => {
      reject(error);
    });
    this.requestQueue = [];
  }

  // 토큰 갱신 실행
  async performTokenRefresh(retryCount = 0) {
    const maxRetries = 2;
    
    // localStorage에서 refresh token 읽기 (httpOnly 쿠키는 JavaScript에서 읽을 수 없음)
    const refreshToken = localStorage.getItem('helthapp_refresh_token');
    
    if (!refreshToken) {
      throw new Error('Refresh token이 없습니다');
    }

    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ refreshToken })
      });
        
        if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Refresh token expired');
        }
        throw new Error(`Token refresh failed: ${response.status}`);
      }

      const result = await response.json();
        
      if (result.success) {
        // 새로운 토큰은 쿠키로 설정되므로 별도 처리 불필요
        console.log('토큰 갱신 성공');
        return result;
      } else {
        throw new Error(result.message || 'Token refresh failed');
      }
    } catch (error) {
      console.error('토큰 갱신 실패:', error);
      
      // 재시도 로직
      if (retryCount < maxRetries && this.shouldRetry(error)) {
        console.log(`토큰 갱신 재시도 ${retryCount + 1}/${maxRetries}`);
        await this.delay(Math.pow(2, retryCount) * 1000); // 지수 백오프
        return this.performTokenRefresh(retryCount + 1);
      }
      
      // 갱신 실패 시 모든 인증 데이터 정리
      this.clearAuthData();
      throw error;
    }
  }

  // 재시도 여부 판단
  shouldRetry(error) {
    const retryableErrors = [
      'NetworkError',
      'Failed to fetch',
      'server_error',
      'temporarily_unavailable'
    ];
    
    return retryableErrors.some(retryableError => 
      error.message && error.message.includes(retryableError)
    );
  }

  // 지연 함수
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 인증 데이터 정리
  clearAuthData() {
    // localStorage 정리
    // httpOnly 쿠키 기반 인증 (localStorage 정리 불필요)
    console.log('인증 데이터 정리 완료 (httpOnly 쿠키 기반)');
  }

  // GET 요청
  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  // POST 요청
  async post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT 요청
  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE 요청
  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  // PATCH 요청
  async patch(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // 건강 데이터 관련 메서드들
  async getTodayHealth(date) {
    const dateParam = date ? `?date=${date}` : '';
    return this.get(`/health-data/today${dateParam}`);
  }

  async saveHealthMetric(payload) {
    return this.post('/health-data', payload);
  }

  async getHealthData(startDate, endDate, type) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (type) params.append('type', type);
    
    const queryString = params.toString();
    return this.get(`/health-data${queryString ? `?${queryString}` : ''}`);
  }

  async getHealthStats(period = '7days') {
    return this.get(`/health-data/stats?period=${period}`);
  }

  // 사용자 관련 메서드들
  async getCurrentUser() {
    return this.get('/users/me');
  }

  // 프로필 조회 (AuthController의 /auth/profile 엔드포인트 사용)
  async getProfile() {
    return this.get('/auth/profile');
  }

  async updateUserProfile(userData) {
    return this.put('/users/me', userData);
  }

  // 목표 관련 메서드들
  async getGoals() {
    return this.get('/goals');
  }

  async createGoal(goalData) {
    return this.post('/goals', goalData);
  }

  async updateGoal(goalId, goalData) {
    return this.put(`/goals/${goalId}`, goalData);
  }

  async deleteGoal(goalId) {
    return this.delete(`/goals/${goalId}`);
  }

  // 파일 업로드
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.request('/upload', {
        method: 'POST',
      body: formData,
        headers: {
        // Content-Type을 설정하지 않음 (FormData 자동 설정)
      }
    });
  }

  async deleteFile(filename) {
    return this.delete(`/upload/${filename}`);
  }

  // 회원가입
  async signUp(userData) {
    return this.post('/auth/register', userData);
  }

  // 로그인
  async signIn(email, password) {
    return this.post('/auth/signin', { email, password });
  }

  // 로그아웃
  async signOut() {
    return this.post('/auth/signout');
  }

  // 이메일 중복 확인
  async checkEmailDuplicate(email) {
    return this.post('/auth/check-email', { email });
  }

  // 전화번호 중복 확인
  async checkPhoneDuplicate(phone) {
    return this.post('/auth/check-phone', { phone });
  }

  // 이메일 사용 가능 여부 확인
  async checkEmailAvailability(email) {
    return this.post('/auth/check-email-availability', { email });
  }

  // 전화번호 사용 가능 여부 확인
  async checkPhoneAvailability(phone) {
    return this.post('/auth/check-phone-availability', { phone });
  }

  // 이메일 인증 코드 발송
  async sendVerification(email) {
    return this.post('/auth/send-verification', { email });
  }

  // 이메일 인증 코드 확인
  async verifyEmail(email, code) {
    return this.post('/auth/verify-email', { email, code });
  }

  // 비밀번호 재설정 이메일 발송
  async forgotPassword(email) {
    return this.post('/auth/forgot-password', { email });
  }

  // 비밀번호 재설정
  async resetPassword(token, newPassword) {
    return this.post('/auth/reset-password', { token, newPassword });
  }

  // 프로필 업데이트
  async updateProfile(profileData) {
    return this.put('/auth/profile', profileData);
  }

  // 비밀번호 변경
  async changePassword(passwordData) {
    return this.put('/auth/change-password', passwordData);
  }

  // 이메일 변경
  async changeEmail(emailData) {
    return this.put('/auth/change-email', emailData);
  }

  // 설정 업데이트
  async updateSettings(settings) {
    return this.put('/auth/settings', settings);
  }

  // 계정 삭제
  async deleteAccount() {
    return this.delete('/auth/account');
  }
}

const apiService = new ApiService();
export default apiService;