// 건강 데이터 관련 서비스
import apiService from './api';

class HealthDataService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
  }

  // 건강 데이터 생성
  async createHealthData(healthData) {
    try {
      const response = await apiService.post('/health-data', healthData);
      return response;
    } catch (error) {
      console.error('건강 데이터 생성 실패:', error);
      throw error;
    }
  }

  // 건강 데이터 목록 조회
  async getHealthData(params = {}) {
    try {
      console.log('건강 데이터 목록 조회 시작:', params);
      const queryParams = new URLSearchParams();
      if (params.startDate) queryParams.append('startDate', params.startDate);
      if (params.endDate) queryParams.append('endDate', params.endDate);
      if (params.type) queryParams.append('type', params.type);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);

      const response = await apiService.get(`/health-data?${queryParams.toString()}`);
      console.log('건강 데이터 목록 조회 성공:', response);
      return response;
    } catch (error) {
      console.error('건강 데이터 목록 조회 실패:', error);
      // 더 구체적인 에러 메시지 제공
      if (error.message && error.message.includes('400')) {
        throw new Error('건강 데이터 조회 요청이 올바르지 않습니다.');
      } else if (error.message && error.message.includes('401')) {
        throw new Error('로그인이 필요합니다. 다시 로그인해주세요.');
      } else if (error.message && error.message.includes('403')) {
        throw new Error('권한이 없습니다. 다시 로그인해주세요.');
      }
      throw error;
    }
  }

  // 건강 데이터 상세 조회
  async getHealthDataById(id) {
    try {
      const response = await apiService.get(`/health-data/${id}`);
      return response;
    } catch (error) {
      console.error('건강 데이터 상세 조회 실패:', error);
      throw error;
    }
  }

  // 건강 데이터 수정
  async updateHealthData(id, healthData) {
    try {
      const response = await apiService.put(`/health-data/${id}`, healthData);
      return response;
    } catch (error) {
      console.error('건강 데이터 수정 실패:', error);
      throw error;
    }
  }

  // 건강 데이터 삭제
  async deleteHealthData(id) {
    try {
      const response = await apiService.delete(`/health-data/${id}`);
      return response;
    } catch (error) {
      console.error('건강 데이터 삭제 실패:', error);
      throw error;
    }
  }

  // 오늘의 건강 데이터 조회
  async getTodayHealthData(date = null) {
    try {
      const params = date ? `?date=${date}` : '';
      const response = await apiService.get(`/health-data/today${params}`);
      return response;
    } catch (error) {
      console.error('오늘의 건강 데이터 조회 실패:', error);
      throw error;
    }
  }

  // 현재 건강 데이터 조회 (목표 설정용)
  async getCurrentHealthData() {
    try {
      const response = await apiService.get('/health-data/current');
      return response;
    } catch (error) {
      console.error('현재 건강 데이터 조회 실패:', error);
      throw error;
    }
  }

  // 건강 데이터 통계 조회
  async getHealthDataStatistics(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      if (params.startDate) queryParams.append('startDate', params.startDate);
      if (params.endDate) queryParams.append('endDate', params.endDate);
      if (params.type) queryParams.append('type', params.type);

      const response = await apiService.get(`/health-data/statistics?${queryParams.toString()}`);
      return response;
    } catch (error) {
      console.error('건강 데이터 통계 조회 실패:', error);
      throw error;
    }
  }

  // 건강 데이터 차트 데이터 조회
  async getHealthDataChartData(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      if (params.startDate) queryParams.append('startDate', params.startDate);
      if (params.endDate) queryParams.append('endDate', params.endDate);
      if (params.type) queryParams.append('type', params.type);
      if (params.period) queryParams.append('period', params.period);

      const response = await apiService.get(`/health-data/chart?${queryParams.toString()}`);
      return response;
    } catch (error) {
      console.error('건강 데이터 차트 데이터 조회 실패:', error);
      throw error;
    }
  }
}

export default new HealthDataService();

