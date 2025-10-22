import apiService from './api';

class AIService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
  }

  /**
   * 1️⃣ AI 기반 건강 상태 요약 생성
   */
  async generateHealthSummary(summaryType = 'weekly') {
    try {
      const response = await apiService.post('/ai/summary', null, {
        params: { summaryType }
      });
      return response;
    } catch (error) {
      console.error('건강 요약 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 2️⃣ AI 추천 기능
   */
  async getHealthRecommendations() {
    try {
      const response = await apiService.get('/ai/recommendations');
      return response;
    } catch (error) {
      console.error('건강 추천 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 3️⃣ 트렌드 분석
   */
  async analyzeHealthTrends(days = 30) {
    try {
      const response = await apiService.get('/ai/trends', {
        params: { days }
      });
      return response;
    } catch (error) {
      console.error('트렌드 분석 실패:', error);
      throw error;
    }
  }

  /**
   * 4️⃣ 챗봇 응답 생성
   */
  async generateChatbotResponse(question) {
    try {
      const response = await apiService.post('/ai/chat', {
        question: question
      });
      return response;
    } catch (error) {
      console.error('챗봇 응답 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 건강 요약 히스토리 조회
   */
  async getHealthSummaries(page = 0, size = 10) {
    try {
      const response = await apiService.get('/ai/summaries', {
        params: { page, size }
      });
      return response;
    } catch (error) {
      console.error('건강 요약 히스토리 조회 실패:', error);
      throw error;
    }
  }
}

export default new AIService();

