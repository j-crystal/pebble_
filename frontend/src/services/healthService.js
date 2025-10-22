// Health Data Service
import apiService from './api';

class HealthService {
  // Get today's health metrics
  async getTodayHealth(date) {
    try {
      const response = await apiService.getTodayHealth(date);
      return response;
    } catch (error) {
      console.error('Failed to fetch today\'s health data:', error);
      throw error;
    }
  }

  // Save a health metric
  async saveHealthMetric(payload) {
    try {
      const response = await apiService.saveHealthMetric(payload);
      return response;
    } catch (error) {
      console.error('Failed to save health metric:', error);
      throw error;
    }
  }

  // Get health data by date range
  async getHealthData(startDate, endDate, type) {
    try {
      const response = await apiService.getHealthData(startDate, endDate, type);
      return response;
    } catch (error) {
      console.error('Failed to fetch health data:', error);
      throw error;
    }
  }

  // Get health statistics
  async getHealthStats(period = '7days') {
    try {
      const response = await apiService.getHealthStats(period);
      return response;
    } catch (error) {
      console.error('Failed to fetch health stats:', error);
      throw error;
    }
  }

  // Quick input methods for common metrics
  async saveWeight(weight, date) {
    return this.saveHealthMetric({
      date,
      type: 'weight',
      value: weight,
      unit: 'kg'
    });
  }

  async saveSleep(hours, date) {
    return this.saveHealthMetric({
      date,
      type: 'sleep',
      value: hours,
      unit: 'hours'
    });
  }

  async saveWater(ml, date) {
    return this.saveHealthMetric({
      date,
      type: 'water',
      value: ml,
      unit: 'ml'
    });
  }

  async saveExercise(calories, date) {
    return this.saveHealthMetric({
      date,
      type: 'exercise',
      value: calories,
      unit: 'calories'
    });
  }
}

// Singleton instance
const healthService = new HealthService();
export default healthService;
