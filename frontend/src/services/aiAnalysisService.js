import apiService from './api';

class AIAnalysisService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
  }

  /**
   * 체중 입력 시 AI 분석
   */
  async analyzeWeight(weight) {
    try {
      console.log('체중 AI 분석 요청:', weight);
      const response = await apiService.post('/health-data/ai/analyze-weight', { weight });
      console.log('체중 AI 분석 응답:', response);
      console.log('체중 AI 분석 데이터:', response.data);
      console.log('체중 AI 분석 메시지:', response.message);
      return response;
    } catch (error) {
      console.error('체중 AI 분석 실패:', error);
      throw error;
    }
  }

  /**
   * 수면 데이터 AI 분석
   */
  async analyzeSleep(sleepHours) {
    try {
      console.log('수면 AI 분석 요청:', sleepHours);
      const response = await apiService.post('/health-data/ai/analyze-sleep', { sleepHours });
      console.log('수면 AI 분석 응답:', response);
      return response;
    } catch (error) {
      console.error('수면 AI 분석 실패:', error);
      throw error;
    }
  }

  /**
   * 걸음수 AI 분석
   */
  async analyzeSteps(steps) {
    try {
      console.log('걸음수 AI 분석 요청:', steps);
      const response = await apiService.post('/health-data/ai/analyze-steps', { steps });
      console.log('걸음수 AI 분석 응답:', response);
      return response;
    } catch (error) {
      console.error('걸음수 AI 분석 실패:', error);
      throw error;
    }
  }

  /**
   * 물 섭취량 AI 분석
   */
  async analyzeWater(waterIntake) {
    try {
      console.log('물 섭취 AI 분석 요청:', waterIntake);
      const response = await apiService.post('/health-data/ai/analyze-water', { waterIntake });
      console.log('물 섭취 AI 분석 응답:', response);
      return response;
    } catch (error) {
      console.error('물 섭취 AI 분석 실패:', error);
      throw error;
    }
  }

  async analyzeGoal(goalData) {
    try {
      console.log('목표 설정 AI 분석 요청:', goalData);
      const response = await apiService.post('/health-data/ai/analyze-goal', goalData);
      console.log('목표 설정 AI 분석 응답:', response);
      return response;
    } catch (error) {
      console.error('목표 설정 AI 분석 실패:', error);
      throw error;
    }
  }

  /**
   * AI 챗봇 응답
   */
  async chatWithAI(question) {
    try {
      console.log('AI 챗봇 요청:', question);
      const response = await apiService.post('/ai/chat', { question });
      console.log('AI 챗봇 응답:', response);
      return response;
    } catch (error) {
      console.error('AI 챗봇 실패:', error);
      throw error;
    }
  }

  /**
   * 건강 요약 생성
   */
  async generateHealthSummary(summaryType) {
    try {
      console.log('건강 요약 생성 요청:', summaryType);
      const response = await apiService.post('/ai/summary', null, {
        params: { summaryType }
      });
      console.log('건강 요약 생성 응답:', response);
      return response;
    } catch (error) {
      console.error('건강 요약 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 음식 사진 칼로리 분석
   */
  async analyzeFoodPhoto(base64Image) {
    try {
      console.log('음식 사진 분석 요청');
      const response = await apiService.post('/health-data/ai/analyze-food-photo', { 
        image: base64Image 
      });
      console.log('음식 사진 분석 응답:', response);
      return response;
    } catch (error) {
      console.error('음식 사진 분석 실패:', error);
      throw error;
    }
  }

  /**
   * 운동 분석
   */
  async analyzeExercise(exerciseData) {
    try {
      console.log('운동 분석 요청:', exerciseData);
      const response = await apiService.post('/health-data/ai/analyze-exercise', exerciseData);
      console.log('운동 분석 응답:', response);
      return response;
    } catch (error) {
      console.error('운동 분석 실패:', error);
      throw error;
    }
  }

  /**
   * 운동 추천
   */
  async getExerciseRecommendations(userData) {
    try {
      console.log('운동 추천 요청:', userData);
      const response = await apiService.post('/health-data/ai/exercise-recommendations', userData);
      console.log('운동 추천 응답:', response);
      return response;
    } catch (error) {
      console.error('운동 추천 실패:', error);
      throw error;
    }
  }

  // === 목표 설정 과정 AI 가이드 ===

  /**
   * 목표 유형 선택 시 AI 가이드
   */
  async guideGoalTypeSelection() {
    try {
      console.log('목표 유형 선택 AI 가이드 요청');
      const response = await apiService.get('/health-data/ai/guide-goal-type');
      console.log('목표 유형 선택 AI 가이드 응답:', response);
      return response;
    } catch (error) {
      console.error('목표 유형 선택 AI 가이드 실패:', error);
      throw error;
    }
  }

  /**
   * 목표값 입력 시 AI 가이드
   */
  async guideGoalValueInput(goalType, currentValue) {
    try {
      console.log('목표값 입력 AI 가이드 요청:', { goalType, currentValue });
      const response = await apiService.post('/health-data/ai/guide-goal-value', {
        goalType,
        currentValue
      });
      console.log('목표값 입력 AI 가이드 응답:', response);
      return response;
    } catch (error) {
      console.error('목표값 입력 AI 가이드 실패:', error);
      throw error;
    }
  }

  /**
   * 목표 기간 설정 시 AI 가이드
   */
  async guideGoalTimeline(goalType, targetValue, currentValue) {
    try {
      console.log('목표 기간 설정 AI 가이드 요청:', { goalType, targetValue, currentValue });
      const response = await apiService.post('/health-data/ai/guide-goal-timeline', {
        goalType,
        targetValue,
        currentValue
      });
      console.log('목표 기간 설정 AI 가이드 응답:', response);
      return response;
    } catch (error) {
      console.error('목표 기간 설정 AI 가이드 실패:', error);
      throw error;
    }
  }

  /**
   * 목표 설정 완료 후 최종 검토
   */
  async reviewGoalSetting(goalType, targetValue, currentValue, targetDate) {
    try {
      console.log('목표 설정 최종 검토 요청:', { goalType, targetValue, currentValue, targetDate });
      const response = await apiService.post('/health-data/ai/review-goal', {
        goalType,
        targetValue,
        currentValue,
        targetDate
      });
      console.log('목표 설정 최종 검토 응답:', response);
      return response;
    } catch (error) {
      console.error('목표 설정 최종 검토 실패:', error);
      throw error;
    }
  }
}

export default new AIAnalysisService();
