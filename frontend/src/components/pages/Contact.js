import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaEnvelope, FaUser, FaComment, FaPaperPlane, FaSpinner, 
  FaCheck, FaExclamationTriangle, FaQuestionCircle, FaSearch,
  FaPhone, FaMapMarkerAlt, FaClock 
} from 'react-icons/fa';
import contactService from '../../services/contactService';

// 문의 폼 스키마
const contactSchema = z.object({
  name: z.string().min(2, '이름은 최소 2자 이상이어야 합니다.'),
  email: z.string().email('유효한 이메일 주소를 입력해주세요.'),
  phone: z.string().regex(/^010-?\d{4}-?\d{4}$/, '유효한 전화번호를 입력해주세요. (예: 010-1234-5678 또는 01012345678)').optional().or(z.literal('')),
  subject: z.string().min(5, '제목은 최소 5자 이상이어야 합니다.'),
  message: z.string().min(10, '문의 내용은 최소 10자 이상이어야 합니다.'),
  category: z.enum(['general', 'technical', 'billing', 'feature', 'bug'], {
    errorMap: () => ({ message: '문의 유형을 선택해주세요.' })
  }),
  priority: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: '우선순위를 선택해주세요.' })
  })
});

// FAQ 데이터
const faqData = [
  {
    id: 1,
    question: '회원가입은 어떻게 하나요?',
    answer: '홈페이지 상단의 "회원가입" 버튼을 클릭하거나, Kakao 계정으로 간편 가입이 가능합니다.'
  },
  {
    id: 2,
    question: '비밀번호를 잊어버렸어요.',
    answer: '로그인 페이지에서 "비밀번호를 잊으셨나요?" 링크를 클릭하여 이메일로 재설정 링크를 받으실 수 있습니다.'
  },
  {
    id: 3,
    question: '건강 데이터는 어떻게 입력하나요?',
    answer: '홈 대시보드의 "데이터 입력" 버튼을 클릭하거나, 프로필 페이지에서 개인 정보를 입력할 수 있습니다.'
  },
  {
    id: 4,
    question: '목표 설정은 어떻게 하나요?',
    answer: '목표 페이지에서 새로운 목표를 추가하고, 진행 상황을 추적할 수 있습니다.'
  },
  {
    id: 5,
    question: '앱에서 오류가 발생했어요.',
    answer: '기술적 문제가 발생한 경우, 문의 유형을 "기술 지원"으로 선택하여 상세한 오류 내용을 알려주세요.'
  },
  {
    id: 6,
    question: '계정을 삭제하고 싶어요.',
    answer: '설정 페이지의 "데이터 관리" 섹션에서 계정 삭제가 가능합니다. 30일 유예 기간이 있습니다.'
  }
];

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      category: 'general',
      priority: 'medium'
    },
    mode: 'onChange'
  });

  // 문의 제출
  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await contactService.submitInquiry(data);
      
      if (response.success) {
        setSuccess('문의가 성공적으로 제출되었습니다. 빠른 시일 내에 답변드리겠습니다.');
        reset();
      } else {
        setError(response.message || '문의 제출에 실패했습니다.');
      }
    } catch (error) {
      console.error('문의 제출 에러:', error);
      setError('문의 제출 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // FAQ 검색
  const filteredFaqs = faqData.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // FAQ 토글
  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  // 전화번호 자동 포맷팅
  const formatPhoneNumber = (value) => {
    // 숫자만 추출
    const numbers = value.replace(/\D/g, '');
    
    // 010으로 시작하는 11자리 숫자인 경우
    if (numbers.startsWith('010') && numbers.length === 11) {
      return `010-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
    }
    
    // 이미 하이픈이 있는 경우 그대로 반환
    if (value.includes('-')) {
      return value;
    }
    
    return value;
  };

  // 전화번호 입력 핸들러
  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    e.target.value = formatted;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">문의하기</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            궁금한 점이 있으시거나 도움이 필요하시면 언제든지 문의해주세요.
          </p>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* 문의 폼 */}
          <div className="bg-white shadow-lg rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">문의하기</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* 개인정보 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <FaUser className="inline h-4 w-4 mr-1" />
                    이름 *
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                      errors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                    placeholder="홍길동"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
        </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <FaEnvelope className="inline h-4 w-4 mr-1" />
                    이메일 *
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                      errors.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                    placeholder="example@email.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>
              </div>

                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <FaPhone className="inline h-4 w-4 mr-1" />
                  전화번호 (선택사항)
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  onChange={handlePhoneChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.phone ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                  placeholder="010-1234-5678 또는 01012345678"
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                )}
                </div>

              {/* 문의 유형 및 우선순위 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    문의 유형 *
                  </label>
                  <select
                    {...register('category')}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                      errors.category ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                  >
                    <option value="general">일반 문의</option>
                    <option value="technical">기술 지원</option>
                    <option value="billing">결제 문의</option>
                    <option value="feature">기능 요청</option>
                    <option value="bug">버그 신고</option>
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                  )}
              </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    우선순위 *
                  </label>
                  <select
                    {...register('priority')}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                      errors.priority ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                    }`}
                  >
                    <option value="low">낮음</option>
                    <option value="medium">보통</option>
                    <option value="high">높음</option>
                  </select>
                  {errors.priority && (
                    <p className="mt-1 text-sm text-red-600">{errors.priority.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  제목 *
                </label>
                <input
                  type="text"
                  {...register('subject')}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.subject ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                  }`}
                  placeholder="문의 제목을 입력해주세요"
                />
                {errors.subject && (
                  <p className="mt-1 text-sm text-red-600">{errors.subject.message}</p>
                )}
              </div>

                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <FaComment className="inline h-4 w-4 mr-1" />
                  문의 내용 *
                </label>
                <textarea
                  {...register('message')}
                  rows={6}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.message ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                  }`}
                  placeholder="문의 내용을 자세히 입력해주세요"
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>
                )}
              </div>

              {/* 에러 및 성공 메시지 */}
              {error && (
                <div className="rounded-md bg-red-50 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <FaExclamationTriangle className="h-5 w-5 text-red-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            </div>
              )}

              {success && (
                <div className="rounded-md bg-green-50 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <FaCheck className="h-5 w-5 text-green-400" />
              </div>
                    <div className="ml-3">
                      <p className="text-sm text-green-800">{success}</p>
            </div>
          </div>
        </div>
              )}

              <button
                type="submit"
                disabled={loading || !isValid}
                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                  loading || !isValid
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                }`}
              >
                {loading ? (
                  <FaSpinner className="animate-spin h-5 w-5" />
                ) : (
                  <>
                    <FaPaperPlane className="h-5 w-5 mr-2" />
                    문의 제출
                  </>
                )}
              </button>
            </form>
          </div>
          
          {/* FAQ 섹션 */}
          <div className="bg-white shadow-lg rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">자주 묻는 질문</h2>
            
            {/* 검색 */}
            <div className="mb-6">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="FAQ 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>
            
            {/* FAQ 목록 */}
            <div className="space-y-4">
              {filteredFaqs.map((faq) => (
                <div key={faq.id} className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200 rounded-lg"
                  >
                    <span className="font-medium text-gray-900">{faq.question}</span>
                    <FaQuestionCircle className={`h-4 w-4 text-gray-400 transform transition-transform ${
                      expandedFaq === faq.id ? 'rotate-180' : ''
                    }`} />
                  </button>
                  
                  {expandedFaq === faq.id && (
                    <div className="px-4 pb-3">
                      <p className="text-gray-600 text-sm">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
              </div>
              
            {/* 연락처 정보 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">연락처 정보</h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <FaEnvelope className="h-4 w-4 mr-3 text-blue-500" />
                  jangsj1215@naver.com
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <FaPhone className="h-4 w-4 mr-3 text-blue-500" />
                  02-1234-5678
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <FaMapMarkerAlt className="h-4 w-4 mr-3 text-blue-500" />
                  서울시 강남구 테헤란로 123
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <FaClock className="h-4 w-4 mr-3 text-blue-500" />
                  평일 09:00 - 18:00
              </div>
            </div>
          </div>
        </div>
          </div>
        </div>
    </div>
  );
}
