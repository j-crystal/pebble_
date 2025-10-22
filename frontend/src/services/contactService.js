// 문의 관련 서비스
import apiService from './api';

class ContactService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
  }

  // 문의 제출
  async submitInquiry(inquiryData) {
    try {
      const response = await fetch(`${this.baseURL}/contact/inquiry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(inquiryData)
      });

      if (!response.ok) {
        throw new Error('문의 제출 실패');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('문의 제출 에러:', error);
      throw error;
    }
  }

  // 문의 목록 조회 (관리자용)
  async getInquiries(page = 1, limit = 10) {
    try {
      const response = await fetch(`${this.baseURL}/contact/inquiries?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('문의 목록 조회 실패');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('문의 목록 조회 에러:', error);
      throw error;
    }
  }

  // 문의 상세 조회
  async getInquiry(inquiryId) {
    try {
      const response = await fetch(`${this.baseURL}/contact/inquiry/${inquiryId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('문의 상세 조회 실패');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('문의 상세 조회 에러:', error);
      throw error;
    }
  }

  // 문의 답변 (관리자용)
  async replyToInquiry(inquiryId, replyData) {
    try {
      const response = await fetch(`${this.baseURL}/contact/inquiry/${inquiryId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(replyData)
      });

      if (!response.ok) {
        throw new Error('문의 답변 실패');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('문의 답변 에러:', error);
      throw error;
    }
  }

  // 문의 상태 변경 (관리자용)
  async updateInquiryStatus(inquiryId, status) {
    try {
      const response = await fetch(`${this.baseURL}/contact/inquiry/${inquiryId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error('문의 상태 변경 실패');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('문의 상태 변경 에러:', error);
      throw error;
    }
  }
}

export default new ContactService();
