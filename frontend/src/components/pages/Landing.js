import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaHeartbeat, FaWeight, FaChartLine, FaBullseye, FaTrophy, FaUsers,
  FaMobile, FaShieldAlt, FaClock, FaCheck, FaArrowRight, FaStar,
  FaPlay, FaDownload, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaApple, FaGooglePlay, FaDesktop, FaTabletAlt, FaChevronDown,
  FaRocket, FaAward, FaGlobe, FaLock, FaRobot, FaComments
} from 'react-icons/fa';

export default function Landing() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    
    // 자동으로 후기 슬라이드
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const testimonials = [
    {
      name: '김민수',
      role: '직장인',
      content: 'pebble 덕분에 체중을 10kg 감량할 수 있었습니다. 목표 설정과 진행률 추적 기능이 정말 도움이 됐어요.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      achievement: '10kg 감량 달성'
    },
    {
      name: '이영희',
      role: '주부',
      content: '가족 모두의 건강을 한 번에 관리할 수 있어서 정말 편리합니다. 아이들의 성장 기록도 잘 남겨지고 있어요.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      achievement: '가족 건강 관리'
    },
    {
      name: '박철수',
      role: '운동선수',
      content: '데이터 분석 기능이 정말 훌륭해요. 운동 성과를 정확히 파악하고 개선할 수 있어서 실력 향상에 도움이 됩니다.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      achievement: '운동 성과 향상'
    }
  ];

  const features = [
    {
      icon: FaRobot,
      title: 'AI 건강 분석',
      description: '개인 건강 데이터를 AI가 분석하여 맞춤형 인사이트를 제공합니다.'
    },
    {
      icon: FaBullseye,
      title: '스마트 목표 설정',
      description: 'AI가 개인 데이터를 분석하여 최적의 건강 목표를 추천합니다.'
    },
    {
      icon: FaComments,
      title: 'AI 건강 챗봇',
      description: '24시간 언제든지 건강 관련 질문에 AI가 답변해드립니다.'
    },
    {
      icon: FaChartLine,
      title: '트렌드 분석',
      description: 'AI 기반 건강 트렌드 분석으로 건강 변화를 예측합니다.'
    }
  ];

  const stats = [
    { number: '50,000+', label: '활성 사용자', icon: FaUsers },
    { number: '1,000,000+', label: '기록된 데이터', icon: FaChartLine },
    { number: '95%', label: '사용자 만족도', icon: FaStar },
    { number: '24/7', label: '고객 지원', icon: FaClock }
  ];

  const benefits = [
    {
      title: 'AI 기반 개인 맞춤 분석',
      description: '개인의 건강 데이터를 AI가 분석하여 맞춤형 건강 인사이트를 제공합니다.',
      icon: FaRobot
    },
    {
      title: '스마트 건강 목표 추천',
      description: 'AI가 개인 건강 상태를 고려하여 최적의 목표를 자동으로 추천합니다.',
      icon: FaBullseye
    },
    {
      title: '24시간 AI 건강 상담',
      description: '언제든지 AI 챗봇과 건강 관련 질문을 나누고 조언을 받을 수 있습니다.',
      icon: FaComments
    }
  ];

  return (
    <div className="min-h-screen bg-white">

      {/* 히어로 섹션 */}
      <section className="pt-16 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                AI 기반
                <span className="text-yellow-300"> 건강 관리</span>
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                개인 맞춤형 AI 건강 분석과 스마트 목표 설정으로 더 건강한 삶을 시작하세요. 
                실시간 건강 모니터링부터 AI 챗봇 상담까지, 모든 것을 한 곳에서.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/signup"
                  className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 flex items-center justify-center"
                >
                  <FaRocket className="mr-2" />
                  무료로 시작하기
                    </Link>
                <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all flex items-center justify-center">
                  <FaPlay className="mr-2" />
                  데모 보기
                </button>
              </div>
              <div className="mt-8 flex items-center space-x-6">
                <div className="flex items-center">
                  <FaStar className="h-5 w-5 text-yellow-400 mr-1" />
                  <FaStar className="h-5 w-5 text-yellow-400 mr-1" />
                  <FaStar className="h-5 w-5 text-yellow-400 mr-1" />
                  <FaStar className="h-5 w-5 text-yellow-400 mr-1" />
                  <FaStar className="h-5 w-5 text-yellow-400 mr-2" />
                  <span className="text-blue-100">4.9/5 (1,200+ 리뷰)</span>
                </div>
              </div>
            </div>
            
            <div className={`transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
              <div className="relative">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">오늘의 건강 상태</h3>
                      <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/10 rounded-lg p-4">
                        <div className="flex items-center mb-2">
                          <FaWeight className="h-5 w-5 text-blue-300 mr-2" />
                          <span className="text-sm">체중</span>
                        </div>
                        <div className="text-2xl font-bold">68.5kg</div>
                        <div className="text-xs text-green-300">-0.5kg</div>
                      </div>
                      <div className="bg-white/10 rounded-lg p-4">
                        <div className="flex items-center mb-2">
                          <FaHeartbeat className="h-5 w-5 text-red-300 mr-2" />
                          <span className="text-sm">심박수</span>
                        </div>
                        <div className="text-2xl font-bold">72bpm</div>
                        <div className="text-xs text-green-300">정상</div>
                      </div>
                    </div>
                    <div className="bg-white/10 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">목표 진행률</span>
                        <span className="text-sm font-semibold">75%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-2">
                        <div className="bg-gradient-to-r from-green-400 to-blue-400 h-2 rounded-full" style={{width: '75%'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
                  </div>
                </div>
              </div>
        
        {/* 스크롤 다운 인디케이터 */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <FaChevronDown className="h-6 w-6 text-white/70" />
        </div>
      </section>

      {/* 통계 섹션 */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
                  <div className="text-gray-600">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 기능 섹션 */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">왜 pebble을 선택해야 할까요?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              최신 기술과 의학적 근거를 바탕으로 한 건강 관리 솔루션
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-blue-100 rounded-full">
                      <Icon className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 혜택 섹션 */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">pebble의 특별한 혜택</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              단순한 건강 앱을 넘어선 종합 건강 관리 플랫폼
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="bg-white rounded-lg p-8 shadow-lg">
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg mr-4">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">{benefit.title}</h3>
                  </div>
                  <p className="text-gray-600">{benefit.description}</p>
                </div>
              );
            })}
                </div>
              </div>
      </section>

      {/* 사용자 후기 섹션 */}
      <section id="testimonials" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">사용자들의 생생한 후기</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              실제 사용자들이 경험한 pebble의 효과
            </p>
          </div>

          <div className="relative">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto">
              <div className="text-center">
                <img
                  src={testimonials[activeTestimonial].avatar}
                  alt={testimonials[activeTestimonial].name}
                  className="w-20 h-20 rounded-full mx-auto mb-4"
                />
                <div className="flex justify-center mb-4">
                  {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                    <FaStar key={i} className="h-5 w-5 text-yellow-400" />
                  ))}
                </div>
                <blockquote className="text-xl text-gray-700 mb-6 italic">
                  "{testimonials[activeTestimonial].content}"
                </blockquote>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{testimonials[activeTestimonial].name}</h4>
                  <p className="text-gray-600">{testimonials[activeTestimonial].role}</p>
                  <div className="mt-2">
                    <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {testimonials[activeTestimonial].achievement}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 후기 네비게이션 */}
            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    activeTestimonial === index ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 가격 섹션 */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">간단하고 투명한 가격</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              필요에 맞는 플랜을 선택하세요. 언제든지 변경할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* 무료 플랜 */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">무료</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">₩0</span>
                  <span className="text-gray-600">/월</span>
            </div>
                <p className="text-gray-600">기본 기능을 무료로 이용하세요</p>
            </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">기본 건강 데이터 추적</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">목표 설정 (최대 3개)</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">기본 차트 및 분석</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">이메일 지원</span>
                </li>
              </ul>
              <Link
                to="/signup"
                className="w-full bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold text-center block hover:bg-gray-700 transition-colors"
              >
                무료 시작하기
              </Link>
          </div>
          
            {/* 프리미엄 플랜 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 ring-2 ring-blue-500 transform scale-105">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                  가장 인기
                </span>
              </div>
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">프리미엄</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">₩9,900</span>
                  <span className="text-gray-600">/월</span>
                </div>
                <p className="text-gray-600">모든 기능을 제한 없이 이용하세요</p>
          </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">무제한 건강 데이터 추적</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">무제한 목표 설정</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">고급 분석 및 인사이트</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">우선 고객 지원</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">데이터 내보내기</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">맞춤형 알림 설정</span>
                </li>
              </ul>
              <Link
                to="/signup"
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold text-center block hover:bg-blue-700 transition-colors"
              >
                프리미엄 시작하기
              </Link>
        </div>

            {/* 패밀리 플랜 */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">패밀리</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">₩19,900</span>
                  <span className="text-gray-600">/월</span>
            </div>
                <p className="text-gray-600">가족 모두가 함께 이용하세요 (최대 5명)</p>
            </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">프리미엄 모든 기능</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">가족 계정 관리</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">가족 건강 리포트</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">전용 고객 지원</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">API 접근 권한</span>
                </li>
                <li className="flex items-center">
                  <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-gray-700">화이트라벨 옵션</span>
                </li>
              </ul>
              <Link
                to="/signup"
                className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold text-center block hover:bg-purple-700 transition-colors"
              >
                패밀리 시작하기
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA 섹션 */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">지금 시작하세요</h2>
          <p className="text-xl mb-8">
            건강한 삶을 위한 여정을 pebble과 함께 시작해보세요. 
            무료로 시작할 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
            >
              <FaRocket className="mr-2" />
              무료로 시작하기
            </Link>
            <Link
              to="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-colors flex items-center justify-center"
            >
              <FaEnvelope className="mr-2" />
              문의하기
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
