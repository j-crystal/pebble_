import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaHeartbeat, FaWeight, FaChartLine, FaBullseye, FaTrophy, FaUsers,
  FaMobile, FaShieldAlt, FaClock, FaCheck, FaArrowRight, FaStar,
  FaPlay, FaDownload, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaApple, FaGooglePlay, FaDesktop, FaTabletAlt, FaRobot, FaComments
} from 'react-icons/fa';

export default function Service() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      id: 1,
      title: 'AI 건강 분석',
      description: '개인 건강 데이터를 AI가 분석하여 맞춤형 인사이트를 제공합니다.',
      icon: FaRobot,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      details: [
        '개인 맞춤형 건강 분석',
        'AI 기반 패턴 인식',
        '건강 상태 예측',
        '맞춤형 개선 제안'
      ]
    },
    {
      id: 2,
      title: '스마트 목표 설정',
      description: 'AI가 개인 데이터를 분석하여 최적의 건강 목표를 추천합니다.',
      icon: FaBullseye,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      details: [
        'AI 기반 목표 추천',
        '개인 맞춤형 계획',
        '진행률 자동 추적',
        '목표 달성 예측'
      ]
    },
    {
      id: 3,
      title: 'AI 건강 챗봇',
      description: '24시간 언제든지 건강 관련 질문에 AI가 답변해드립니다.',
      icon: FaComments,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      details: [
        '24시간 AI 상담',
        '개인 건강 데이터 기반 답변',
        '건강 질문 즉시 답변',
        '맞춤형 건강 조언'
      ]
    },
    {
      id: 4,
      title: '트렌드 분석',
      description: 'AI 기반 건강 트렌드 분석으로 건강 변화를 예측하고 개선합니다.',
      icon: FaChartLine,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      details: [
        'AI 트렌드 분석',
        '건강 변화 예측',
        '패턴 기반 인사이트',
        '미래 건강 상태 예측'
      ]
    }
  ];

  const pricingPlans = [
    {
      name: '무료',
      price: '0',
      period: '월',
      description: '기본 기능을 무료로 이용하세요',
      features: [
        '기본 건강 데이터 추적',
        '목표 설정 (최대 3개)',
        '기본 차트 및 분석',
        '이메일 지원'
      ],
      buttonText: '무료 시작하기',
      buttonColor: 'bg-gray-600 hover:bg-gray-700',
      popular: false
    },
    {
      name: '프리미엄',
      price: '9,900',
      period: '월',
      description: '모든 기능을 제한 없이 이용하세요',
      features: [
        '무제한 건강 데이터 추적',
        '무제한 목표 설정',
        '고급 분석 및 인사이트',
        '우선 고객 지원',
        '데이터 내보내기',
        '맞춤형 알림 설정'
      ],
      buttonText: '프리미엄 시작하기',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      popular: true
    },
    {
      name: '패밀리',
      price: '19,900',
      period: '월',
      description: '가족 모두가 함께 이용하세요 (최대 5명)',
      features: [
        '프리미엄 모든 기능',
        '가족 계정 관리',
        '가족 건강 리포트',
        '전용 고객 지원',
        'API 접근 권한',
        '화이트라벨 옵션'
      ],
      buttonText: '패밀리 시작하기',
      buttonColor: 'bg-purple-600 hover:bg-purple-700',
      popular: false
    }
  ];

  const testimonials = [
    {
      name: '김민수',
      role: '직장인',
      content: 'HelthApp 덕분에 체중을 10kg 감량할 수 있었습니다. 목표 설정과 진행률 추적 기능이 정말 도움이 됐어요.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    },
    {
      name: '이영희',
      role: '주부',
      content: '가족 모두의 건강을 한 번에 관리할 수 있어서 정말 편리합니다. 아이들의 성장 기록도 잘 남겨지고 있어요.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
    },
    {
      name: '박철수',
      role: '운동선수',
      content: '데이터 분석 기능이 정말 훌륭해요. 운동 성과를 정확히 파악하고 개선할 수 있어서 실력 향상에 도움이 됩니다.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
    }
  ];

  const stats = [
    { number: '50,000+', label: '활성 사용자' },
    { number: '1,000,000+', label: '기록된 건강 데이터' },
    { number: '95%', label: '사용자 만족도' },
    { number: '24/7', label: '고객 지원' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* 히어로 섹션 */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className={`text-5xl md:text-6xl font-bold mb-6 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              AI 기반 건강 관리
            </h1>
            <p className={`text-xl md:text-2xl mb-8 max-w-3xl mx-auto transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              AI가 분석하는 개인 맞춤형 건강 인사이트와 스마트 목표 설정으로 
              더 건강한 삶을 위한 여정을 시작하세요.
            </p>
            <div className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <Link
                to="/signup"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
              >
                무료로 시작하기
                <FaArrowRight className="ml-2" />
            </Link>
              <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-colors flex items-center justify-center">
                <FaPlay className="mr-2" />
                데모 보기
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 통계 섹션 */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
                </div>
            ))}
              </div>
            </div>
      </section>

      {/* 기능 소개 섹션 */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">강력한 기능들</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              건강 관리를 위한 모든 기능을 한 곳에서 만나보세요
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* 기능 목록 */}
            <div className="space-y-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.id}
                    className={`p-6 rounded-lg border-2 transition-all duration-300 cursor-pointer ${
                      activeFeature === index
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setActiveFeature(index)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-lg ${feature.bgColor}`}>
                        <Icon className={`h-6 w-6 ${feature.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                        <p className="text-gray-600 mb-3">{feature.description}</p>
                        <ul className="space-y-1">
                          {feature.details.map((detail, idx) => (
                            <li key={idx} className="flex items-center text-sm text-gray-500">
                              <FaCheck className="h-3 w-3 text-green-500 mr-2" />
                              {detail}
                </li>
                          ))}
              </ul>
            </div>
          </div>
        </div>
                );
              })}
            </div>

            {/* 기능 이미지/데모 */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl p-8">
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">
                      {features[activeFeature]?.title}
                    </h4>
                    <div className={`p-2 rounded-lg ${features[activeFeature]?.bgColor}`}>
                      {features[activeFeature] && (() => {
                        const IconComponent = features[activeFeature].icon;
                        return <IconComponent className={`h-5 w-5 ${features[activeFeature].color}`} />;
                      })()}
                    </div>
                  </div>
                  <div className="space-y-3">
                    {features[activeFeature]?.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center">
                        <FaCheck className="h-4 w-4 text-green-500 mr-3" />
                        <span className="text-gray-700">{detail}</span>
                      </div>
                    ))}
            </div>
            </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* 가격 섹션 */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">간단한 가격</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              필요에 맞는 플랜을 선택하세요. 언제든지 업그레이드하거나 다운그레이드할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white rounded-2xl shadow-lg p-8 ${
                  plan.popular ? 'ring-2 ring-blue-500 transform scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                      가장 인기
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gray-900">₩{plan.price}</span>
                    <span className="text-gray-600">/{plan.period}</span>
            </div>
                  <p className="text-gray-600">{plan.description}</p>
            </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center">
                      <FaCheck className="h-5 w-5 text-green-500 mr-3" />
                      <span className="text-gray-700">{feature}</span>
                </li>
                  ))}
              </ul>

                <Link
                  to="/signup"
                  className={`w-full ${plan.buttonColor} text-white py-3 px-6 rounded-lg font-semibold text-center block transition-colors`}
                >
                  {plan.buttonText}
                </Link>
            </div>
            ))}
          </div>
        </div>
      </section>

      {/* 사용자 후기 섹션 */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">사용자 후기</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              실제 사용자들의 생생한 후기를 들어보세요
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600 text-sm">{testimonial.role}</p>
            </div>
            </div>
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="h-4 w-4 text-yellow-400" />
                  ))}
            </div>
                <p className="text-gray-700 italic">"{testimonial.content}"</p>
            </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA 섹션 */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">지금 시작하세요</h2>
          <p className="text-xl mb-8">
            건강한 삶을 위한 여정을 HelthApp과 함께 시작해보세요. 
            무료로 시작할 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
            >
              무료로 시작하기
              <FaArrowRight className="ml-2" />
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
