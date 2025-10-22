// 목표 관련 서비스
import apiService from './api';

class GoalService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
  }

  // 목표 목록 조회
  async getGoals() {
    try {
      const response = await apiService.get('/goals');
      return response;
    } catch (error) {
      console.error('목표 목록 조회 실패:', error);
      throw error;
    }
  }

  // 목표 생성
  async createGoal(goalData) {
    try {
      console.log('목표 생성 시작:', goalData);
      const response = await apiService.post('/goals', goalData);
      console.log('목표 생성 성공:', response);
      return response;
    } catch (error) {
      console.error('목표 생성 실패:', error);
      // 에러 메시지를 더 구체적으로 제공
      if (error.message && error.message.includes('400')) {
        throw new Error('목표 데이터 형식이 올바르지 않습니다. 필수 필드를 확인해주세요.');
      } else if (error.message && error.message.includes('401')) {
        throw new Error('로그인이 필요합니다. 다시 로그인해주세요.');
      } else if (error.message && error.message.includes('403')) {
        throw new Error('권한이 없습니다. 다시 로그인해주세요.');
      }
      throw error;
    }
  }

  // 목표 수정
  async updateGoal(goalId, goalData) {
    try {
      const response = await apiService.put(`/goals/${goalId}`, goalData);
      return response;
    } catch (error) {
      console.error('목표 수정 실패:', error);
      throw error;
    }
  }

  // 목표 삭제
  async deleteGoal(goalId) {
    try {
      const response = await apiService.delete(`/goals/${goalId}`);
      return response;
    } catch (error) {
      console.error('목표 삭제 실패:', error);
      throw error;
    }
  }

  // 목표 상세 조회
  async getGoal(goalId) {
    try {
      const response = await apiService.get(`/goals/${goalId}`);
      return response;
    } catch (error) {
      console.error('목표 상세 조회 실패:', error);
      throw error;
    }
  }

  // 목표 진행률 업데이트
  async updateProgress(goalId, currentValue) {
    try {
      const response = await apiService.put(`/goals/${goalId}/progress`, { currentValue });
      return response;
    } catch (error) {
      console.error('진행률 업데이트 실패:', error);
      throw error;
    }
  }

  // 목표 통계 조회
  async getGoalStatistics() {
    try {
      const response = await apiService.get('/goals/statistics');
      return response;
    } catch (error) {
      console.error('목표 통계 조회 실패:', error);
      throw error;
    }
  }

  // 목표 달성 히스토리 조회
  async getGoalHistory(goalId) {
    try {
      const response = await apiService.get(`/goals/${goalId}/history`);
      return response;
    } catch (error) {
      console.error('목표 히스토리 조회 실패:', error);
      throw error;
    }
  }

  // 목표 추천
  async getRecommendedGoals(userData) {
    try {
      const response = await apiService.post('/goals/recommendations', userData);
      return response;
    } catch (error) {
      console.error('목표 추천 실패:', error);
      throw error;
    }
  }

  // 목표 공유
  async shareGoal(goalId, shareData) {
    try {
      const response = await apiService.post(`/goals/${goalId}/share`, shareData);
      return response;
    } catch (error) {
      console.error('목표 공유 실패:', error);
      throw error;
    }
  }
}

export default new GoalService();
