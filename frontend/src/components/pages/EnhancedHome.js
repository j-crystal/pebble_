import React, { useState, useEffect } from 'react';
import { 
  FaRobot, FaChartLine, FaLightbulb, FaComments, 
  FaSpinner, FaExclamationTriangle, FaCheckCircle,
  FaWeight, FaRunning, FaBed, FaTint, FaDumbbell,
  FaPlus, FaEdit, FaTrash, FaBullseye, FaTrophy,
  FaCalendarAlt, FaTrendingUp, FaHeartbeat, FaWalking,
  FaApple, FaHeart, FaLeaf, FaBrain
} from 'react-icons/fa';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import healthDataService from '../../services/healthDataService';
import goalService from '../../services/goalService';
import aiService from '../../services/aiService';
import aiAnalysisService from '../../services/aiAnalysisService';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// 목표 스키마
const goalSchema = z.object({
  type: z.enum(['weight_management', 'daily_steps', 'sleep_quality', 'water_intake', 'exercise_minutes', 'calorie_intake', 'stress_management', 'nutrition_balance'], {
    errorMap: () => ({ message: '목표 유형을 선택해주세요.' })
  }),
  title: z.string().min(1, '목표 제목을 입력해주세요.').max(200, '제목은 200자 이하로 입력해주세요.'),
  description: z.string().max(1000, '설명은 1000자 이하로 입력해주세요.').optional(),
  targetValue: z.number().min(0.1, '목표값을 입력해주세요.').max(999999, '목표값이 너무 큽니다.'),
  currentValue: z.number().min(0, '현재값은 0 이상이어야 합니다.').max(999999, '현재값이 너무 큽니다.'),
  targetDate: z.string().min(1, '목표 날짜를 선택해주세요.'),
  priority: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: '우선순위를 선택해주세요.' })
  })
});

// 목표 타입별 설정 - 건강 관리 앱에 최적화
const goalTypes = {
  weight_management: { 
    label: '체중 관리', 
    unit: 'kg', 
    icon: FaWeight, 
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    description: '건강한 체중을 유지하거나 조절합니다.',
    tips: '주 0.5-1kg 변화가 안전한 속도입니다.',
    defaultTarget: 5,
    minValue: 1,
    maxValue: 50
  },
  daily_steps: { 
    label: '일일 걸음수', 
    unit: '보', 
    icon: FaWalking, 
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    description: '매일 충분한 활동량을 확보합니다.',
    tips: '하루 10,000보가 건강한 목표입니다.',
    defaultTarget: 10000,
    minValue: 1000,
    maxValue: 50000
  },
  sleep_quality: { 
    label: '수면 시간', 
    unit: '시간', 
    icon: FaBed, 
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
    description: '충분하고 질 좋은 수면을 목표로 합니다.',
    tips: '7-9시간의 수면이 건강에 좋습니다.',
    defaultTarget: 8,
    minValue: 4,
    maxValue: 12
  },
  water_intake: { 
    label: '물 섭취량', 
    unit: 'L', 
    icon: FaTint, 
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    description: '충분한 수분 섭취를 목표로 합니다.',
    tips: '하루 2-3L의 물 섭취를 권장합니다.',
    defaultTarget: 2.5,
    minValue: 1,
    maxValue: 5
  },
  exercise_minutes: { 
    label: '운동 시간', 
    unit: '분', 
    icon: FaDumbbell, 
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    description: '주간 운동 시간을 늘립니다.',
    tips: '주 150분 이상의 중강도 운동을 권장합니다.',
    defaultTarget: 150,
    minValue: 30,
    maxValue: 600
  },
  calorie_intake: { 
    label: '칼로리 섭취', 
    unit: 'kcal', 
    icon: FaApple, 
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    description: '일일 칼로리 섭취량을 관리합니다.',
    tips: '개인 체중과 활동량에 맞는 칼로리를 섭취하세요.',
    defaultTarget: 2000,
    minValue: 800,
    maxValue: 4000
  },
  stress_management: { 
    label: '스트레스 관리', 
    unit: '점', 
    icon: FaHeart, 
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    description: '스트레스 수준을 관리하고 감소시킵니다.',
    tips: '명상, 요가, 호흡법 등으로 스트레스를 관리하세요.',
    defaultTarget: 3,
    minValue: 1,
    maxValue: 10
  },
  nutrition_balance: { 
    label: '영양 균형', 
    unit: '점', 
    icon: FaLeaf, 
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100',
    description: '균형 잡힌 영양 섭취를 목표로 합니다.',
    tips: '다양한 영양소를 골고루 섭취하세요.',
    defaultTarget: 8,
    minValue: 1,
    maxValue: 10
  }
};

export default function EnhancedHome() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 기존 Home 상태
  const [healthData, setHealthData] = useState([]);
  const [goals, setGoals] = useState([]);
  const [currentHealthData, setCurrentHealthData] = useState({
    weight: 0,
    steps: 0,
    sleepHours: 0,
    waterIntake: 0
  });

  // AI 기능 상태
  const [aiSummary, setAiSummary] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // 목표 관리 상태
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [showProgress, setShowProgress] = useState({});
  const [aiGoalFeedback, setAiGoalFeedback] = useState('');
  const [aiGoalLoading, setAiGoalLoading] = useState(false);

  // 폼 관리
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      type: 'weight_management',
      title: '',
      description: '',
      targetValue: 0,
      currentValue: 0,
      targetDate: '',
      priority: 'medium'
    }
  });

  // 컴포넌트 마운트 시 데이터 로드
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadHealthData(),
        loadCurrentHealthData(),
        loadGoals(),
        loadAIRecommendations()
      ]);
    } catch (error) {
      console.error('초기 데이터 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };



  // 현재 건강 데이터 로드
  const loadCurrentHealthData = async () => {
    try {
      const response = await healthDataService.getCurrentHealthData();
      if (response && response.success && response.data) {
        const data = response.data;
        
        // latest 데이터에서 현재 값 추출
        const latest = data.latest || {};
        const currentData = {
          weight: latest.weight || 0,
          steps: latest.steps || 0,
          sleepHours: latest.sleepHours || 0,
          waterIntake: latest.waterIntake || 0
        };
        
        setCurrentHealthData(currentData);
        console.log('현재 건강 데이터 로드 성공:', currentData);
      } else {
        console.warn('현재 건강 데이터 응답이 올바르지 않습니다:', response);
        setCurrentHealthData({
          weight: 0,
          steps: 0,
          sleepHours: 0,
          waterIntake: 0
        });
      }
    } catch (error) {
      console.error('현재 건강 데이터 로드 실패:', error);
      setCurrentHealthData({
        weight: 0,
        steps: 0,
        sleepHours: 0,
        waterIntake: 0
      });
    }
  };

  // === 기존 Home 기능들 ===
  const loadHealthData = async () => {
    try {
      // 최근 30일간의 건강 데이터를 가져옴
      const response = await healthDataService.getHealthData({
        limit: 30,
        page: 0
      });
      
      if (response && response.success) {
        // Page 객체에서 content 추출
        const data = response.data?.content || response.data || [];
        setHealthData(Array.isArray(data) ? data : []);
        console.log('건강 데이터 로드 성공:', data);
      } else {
        console.warn('건강 데이터 응답이 올바르지 않습니다:', response);
        setHealthData([]);
      }
    } catch (error) {
      console.error('건강 데이터 로드 실패:', error);
      
      // 더 구체적인 에러 메시지 제공
      if (error.message.includes('HTTP 400')) {
        setError('건강 데이터 조회 중 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      } else if (error.message.includes('HTTP 401')) {
        setError('로그인이 필요합니다. 다시 로그인해주세요.');
      } else if (error.message.includes('NetworkError')) {
        setError('서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해주세요.');
      } else {
        setError('건강 데이터를 불러오는데 실패했습니다: ' + error.message);
      }
      setHealthData([]);
    }
  };


  // 목표 페이지로 이동
  const navigateToGoals = () => {
    window.location.href = '/goals';
  };

  // === AI 기능들 ===
  const generateAISummary = async (type = 'weekly') => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      // 건강 데이터가 있는지 확인
      if (!healthData || healthData.length === 0) {
        setError('건강 데이터가 없습니다. 먼저 건강 데이터를 입력해주세요.');
        return;
      }

      const response = await aiService.generateHealthSummary(type);
      if (response && response.success) {
        setAiSummary(response.data);
        setSuccess(`${type === 'daily' ? '일일' : type === 'weekly' ? '주간' : '월간'} 건강 요약이 생성되었습니다.`);
      } else {
        setError(response?.message || '건강 요약 생성에 실패했습니다.');
      }
    } catch (error) {
      console.error('건강 요약 생성 실패:', error);
      if (error.response?.status === 400) {
        setError('건강 데이터가 부족합니다. 더 많은 데이터를 입력한 후 다시 시도해주세요.');
      } else {
        setError('건강 요약 생성 중 오류가 발생했습니다. AI 서버를 확인해주세요.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadAIRecommendations = async () => {
    try {
      const response = await aiService.getHealthRecommendations();
      if (response && response.success) {
        setAiRecommendations(response.data);
        console.log('AI 추천 로드 성공:', response.data);
      } else {
        console.warn('AI 추천 응답이 올바르지 않습니다:', response);
        // 기본 추천 제공
        setAiRecommendations({
          recommendations: [
            "규칙적인 운동을 시작해보세요",
            "충분한 수면을 취하세요 (7-8시간)",
            "하루 2L 이상의 물을 마시세요",
            "균형 잡힌 식단을 유지하세요"
          ]
        });
      }
    } catch (error) {
      console.error('AI 추천 로드 실패:', error);
      
      // 더 구체적인 에러 메시지 제공
      if (error.message.includes('HTTP 400')) {
        console.error('AI 추천 조회 중 서버 오류가 발생했습니다.');
      } else if (error.message.includes('HTTP 401')) {
        console.error('로그인이 필요합니다.');
      } else if (error.message.includes('NetworkError')) {
        console.error('서버에 연결할 수 없습니다.');
      }
      
      // 에러 시에도 기본 추천 제공
      setAiRecommendations({
        recommendations: [
          "건강한 생활 습관을 만들어보세요",
          "정기적인 건강 체크를 해보세요",
          "스트레스 관리를 위해 충분한 휴식을 취하세요"
        ]
      });
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput, timestamp: new Date() };
    setChatHistory(prev => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');

    try {
      const response = await aiService.generateChatbotResponse(currentInput);
      if (response && response.success) {
        const botMessage = { role: 'bot', content: response.data, timestamp: new Date() };
        setChatHistory(prev => [...prev, botMessage]);
      } else {
        const errorMessage = { role: 'bot', content: '죄송합니다. 답변을 생성할 수 없습니다. AI 서버를 확인해주세요.', timestamp: new Date() };
        setChatHistory(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('챗봇 응답 생성 실패:', error);
      const errorMessage = { role: 'bot', content: '오류가 발생했습니다. AI 서버를 확인해주세요.', timestamp: new Date() };
      setChatHistory(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  };

  // === 목표 관리 함수들 ===
  const loadGoals = async () => {
    try {
      setLoading(true);
      const response = await goalService.getGoals();
      if (response && response.success) {
        setGoals(response.data || []);
      } else {
        setError('목표를 불러오는데 실패했습니다.');
      }
    } catch (error) {
      console.error('목표 로드 실패:', error);
      setError('목표를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmitGoal = async (data) => {
    try {
      setLoading(true);
      setError('');
      
      const goalData = {
        ...data,
        targetDate: new Date(data.targetDate).toISOString()
      };

      let response;
      if (editingGoal) {
        response = await goalService.updateGoal(editingGoal.id, goalData);
      } else {
        response = await goalService.createGoal(goalData);
      }

      if (response && response.success) {
        setSuccess(editingGoal ? '목표가 수정되었습니다.' : '목표가 생성되었습니다.');
        setShowGoalForm(false);
        setEditingGoal(null);
        reset();
        loadGoals();
      } else {
        setError(response?.message || '목표 저장에 실패했습니다.');
      }
    } catch (error) {
      console.error('목표 저장 실패:', error);
      setError('목표 저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditGoal = (goal) => {
    setEditingGoal(goal);
    setValue('type', goal.type);
    setValue('title', goal.title);
    setValue('description', goal.description || '');
    setValue('targetValue', goal.targetValue);
    setValue('currentValue', goal.currentValue);
    setValue('targetDate', goal.targetDate ? goal.targetDate.split('T')[0] : '');
    setValue('priority', goal.priority);
    setShowGoalForm(true);
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm('정말로 이 목표를 삭제하시겠습니까?')) return;

    try {
      setLoading(true);
      const response = await goalService.deleteGoal(goalId);
      if (response && response.success) {
        setSuccess('목표가 삭제되었습니다.');
        loadGoals();
      } else {
        setError('목표 삭제에 실패했습니다.');
      }
    } catch (error) {
      console.error('목표 삭제 실패:', error);
      setError('목표 삭제 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const toggleProgress = (goalId) => {
    setShowProgress(prev => ({
      ...prev,
      [goalId]: !prev[goalId]
    }));
  };

  const calculateProgress = (goal) => {
    if (goal.targetValue <= 0) return 0;
    const progress = (goal.currentValue / goal.targetValue) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return 'bg-green-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high': return '높음';
      case 'medium': return '보통';
      case 'low': return '낮음';
      default: return '미설정';
    }
  };

  // === AI 가이드 함수들 ===
  const loadGoalTypeGuide = async () => {
    try {
      setAiGoalLoading(true);
      setAiGoalFeedback('');
      
      const response = await aiAnalysisService.guideGoalTypeSelection();
      if (response && response.success) {
        setAiGoalFeedback(response.data);
      } else {
        setAiGoalFeedback('목표 유형 선택 가이드를 불러오는 중입니다. 각 목표 유형의 특징을 살펴보고 본인에게 적합한 것을 선택해보세요! 🎯');
      }
    } catch (error) {
      console.error('목표 유형 가이드 로드 실패:', error);
      setAiGoalFeedback('목표 유형 선택 가이드를 불러오는 중입니다. 각 목표 유형의 특징을 살펴보고 본인에게 적합한 것을 선택해보세요! 🎯');
    } finally {
      setAiGoalLoading(false);
    }
  };

  const loadGoalValueGuide = async () => {
    try {
      const goalType = watch('type');
      const currentValue = watch('currentValue');
      
      if (!goalType || !currentValue) return;
      
      setAiGoalLoading(true);
      setAiGoalFeedback('');
      
      const response = await aiAnalysisService.guideGoalValueInput(goalType, currentValue);
      if (response && response.success) {
        setAiGoalFeedback(response.data);
      } else {
        setAiGoalFeedback('목표값 설정 가이드를 불러오는 중입니다. 현재값을 기준으로 현실적인 목표를 설정해보세요! 📊');
      }
    } catch (error) {
      console.error('목표값 가이드 로드 실패:', error);
      setAiGoalFeedback('목표값 설정 가이드를 불러오는 중입니다. 현재값을 기준으로 현실적인 목표를 설정해보세요! 📊');
    } finally {
      setAiGoalLoading(false);
    }
  };

  const loadGoalTimelineGuide = async () => {
    try {
      const goalType = watch('type');
      const targetValue = watch('targetValue');
      const currentValue = watch('currentValue');
      
      if (!goalType || !targetValue || !currentValue) return;
      
      setAiGoalLoading(true);
      setAiGoalFeedback('');
      
      const response = await aiAnalysisService.guideGoalTimeline(goalType, targetValue, currentValue);
      if (response && response.success) {
        setAiGoalFeedback(response.data);
      } else {
        setAiGoalFeedback('목표 기간 설정 가이드를 불러오는 중입니다. 현실적이고 달성 가능한 일정을 설정해보세요! ⏰');
      }
    } catch (error) {
      console.error('목표 기간 가이드 로드 실패:', error);
      setAiGoalFeedback('목표 기간 설정 가이드를 불러오는 중입니다. 현실적이고 달성 가능한 일정을 설정해보세요! ⏰');
    } finally {
      setAiGoalLoading(false);
    }
  };

  // === 렌더링 함수들 ===

  const renderDashboardSection = () => (
    <div className="space-y-6">
      {/* 건강 데이터 입력 섹션 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <FaPlus className="mr-2 text-green-600" />
            건강 데이터 입력
          </h3>
          <p className="text-sm text-gray-500">오늘의 건강 상태를 기록해보세요</p>
        </div>

        {/* 목표 연관성 표시 */}
        {goals.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <FaBullseye className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-blue-900 mb-2">🎯 현재 설정된 목표와 연관된 데이터</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {goals.slice(0, 3).map((goal) => {
                    const goalType = goalTypes[goal.type];
                    const progress = calculateProgress(goal);
                    const Icon = goalType?.icon || FaBullseye;
                    
                    return (
                      <div key={goal.id} className="bg-white border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center space-x-2 mb-2">
                          <Icon className={`h-4 w-4 ${goalType?.color || 'text-gray-600'}`} />
                          <span className="text-sm font-medium text-gray-900">{goal.title}</span>
                        </div>
                        <div className="text-xs text-gray-600 mb-2">
                          {goal.currentValue} / {goal.targetValue} {goalType?.unit}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-300 ${getProgressColor(progress)}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {progress.toFixed(1)}% 완료
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-blue-700 mt-3">
                  💡 데이터를 입력할 때마다 AI가 목표 달성에 도움이 되는 피드백을 제공합니다!
                </p>
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { 
              title: '체중', 
              icon: FaWeight, 
              path: '/weight', 
              color: 'text-blue-600', 
              bgColor: 'bg-blue-50',
              description: '체중과 체성분 기록',
              aiFeature: 'AI가 체중 변화를 분석하고 목표 달성에 도움을 드립니다'
            },
            { 
              title: '수면', 
              icon: FaBed, 
              path: '/sleep', 
              color: 'text-purple-600', 
              bgColor: 'bg-purple-50',
              description: '수면 시간과 품질 기록',
              aiFeature: 'AI가 수면 패턴을 분석하고 개선 방안을 제안합니다'
            },
            { 
              title: '운동', 
              icon: FaDumbbell, 
              path: '/exercise', 
              color: 'text-green-600', 
              bgColor: 'bg-green-50',
              description: '운동 활동 기록',
              aiFeature: 'AI가 운동 효과를 분석하고 최적화 방안을 제안합니다'
            },
            { 
              title: '영양', 
              icon: FaHeartbeat, 
              path: '/nutrition', 
              color: 'text-orange-600', 
              bgColor: 'bg-orange-50',
              description: '식단과 칼로리 기록',
              aiFeature: 'AI가 음식 사진을 분석하여 칼로리를 자동 계산합니다'
            },
            { 
              title: '걸음수', 
              icon: FaRunning, 
              path: '/steps', 
              color: 'text-green-600', 
              bgColor: 'bg-green-50',
              description: '걸음수 기록',
              aiFeature: 'AI가 활동량을 분석하고 목표 달성을 위한 조언을 제공합니다'
            },
            { 
              title: '물 섭취', 
              icon: FaTint, 
              path: '/water', 
              color: 'text-cyan-600', 
              bgColor: 'bg-cyan-50',
              description: '수분 섭취량 기록',
              aiFeature: 'AI가 수분 섭취 패턴을 분석하고 목표 달성을 위한 조언을 제공합니다'
            },
            { 
              title: '기분', 
              icon: FaHeartbeat, 
              path: '/mood', 
              color: 'text-pink-600', 
              bgColor: 'bg-pink-50',
              description: '기분과 스트레스 기록'
            }
          ].map((item, index) => (
            <button
              key={index}
              onClick={() => window.location.href = item.path}
              className={`${item.bgColor} border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 text-left group relative`}
            >
              <div className="flex items-center mb-2">
                <item.icon className={`${item.color} text-xl mr-3`} />
                <span className="font-medium text-gray-900">{item.title}</span>
                {item.aiFeature && (
                  <div className="ml-auto">
                    <FaRobot className="h-4 w-4 text-blue-500" />
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-600 group-hover:text-gray-700 mb-2">
                {item.description}
              </p>
              {item.aiFeature && (
                <div className="bg-white bg-opacity-60 rounded-lg p-2 mt-2">
                  <div className="flex items-start space-x-1">
                    <FaLightbulb className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {item.aiFeature}
                    </p>
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 기존 건강 데이터 대시보드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <FaWeight className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">현재 체중</p>
              <p className="text-2xl font-semibold text-gray-900">
                {currentHealthData.weight || 0}kg
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <FaRunning className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">오늘 걸음수</p>
              <p className="text-2xl font-semibold text-gray-900">
                {currentHealthData.steps || 0}보
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <FaBed className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">수면시간</p>
              <p className="text-2xl font-semibold text-gray-900">
                {currentHealthData.sleepHours || 0}시간
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <FaTint className="h-8 w-8 text-cyan-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">물 섭취량</p>
              <p className="text-2xl font-semibold text-gray-900">
                {currentHealthData.waterIntake || 0}L
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI 요약 섹션 */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <FaRobot className="h-6 w-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-blue-900">AI 건강 요약</h3>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => generateAISummary('daily')}
              disabled={loading}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50"
            >
              일일
            </button>
            <button
              onClick={() => generateAISummary('weekly')}
              disabled={loading}
              className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50"
            >
              주간
            </button>
            <button
              onClick={() => generateAISummary('monthly')}
              disabled={loading}
              className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 disabled:opacity-50"
            >
              월간
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <FaSpinner className="h-6 w-6 text-blue-500 animate-spin" />
            <span className="ml-3 text-blue-600">AI가 건강 데이터를 분석하고 있습니다...</span>
          </div>
        )}

        {aiSummary && !loading && (
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <p className="text-gray-800 whitespace-pre-line">{aiSummary.aiGeneratedSummary}</p>
            {aiSummary.recommendations && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-2">추천사항</h4>
                <p className="text-gray-700 whitespace-pre-line">{aiSummary.recommendations}</p>
              </div>
            )}
          </div>
        )}

        {!aiSummary && !loading && (
          <div className="text-center py-8">
            <FaChartLine className="h-12 w-12 text-blue-400 mx-auto mb-4" />
            <p className="text-blue-600">AI 건강 요약을 생성해보세요.</p>
          </div>
        )}
      </div>

      {/* 기존 차트 섹션 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">건강 데이터 차트</h3>
        {healthData && healthData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minHeight={200}>
              <LineChart 
                data={healthData.slice(0, 7).reverse().map(item => ({
                  date: new Date(item.recordDate).toLocaleDateString('ko-KR', { 
                    month: 'short', 
                    day: 'numeric' 
                  }),
                  걸음수: item.steps || 0,
                  '물 섭취량(L)': item.waterIntake ? parseFloat(item.waterIntake).toFixed(1) : 0,
                  '수면시간(시간)': item.sleepHours ? parseFloat(item.sleepHours).toFixed(1) : 0,
                  '체중(kg)': item.weight ? parseFloat(item.weight).toFixed(1) : 0
                }))}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 11, fill: '#666' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e0e0e0' }}
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#666' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e0e0e0' }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#666' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e0e0e0' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.98)', 
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    padding: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                  labelStyle={{ fontWeight: 'bold', marginBottom: '8px' }}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="걸음수" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="수면시간(시간)" 
                  stroke="#3b82f6" 
                  strokeWidth={2.5}
                  dot={{ fill: '#3b82f6', r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="물 섭취량(L)" 
                  stroke="#06b6d4" 
                  strokeWidth={2.5}
                  dot={{ fill: '#06b6d4', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <FaChartLine className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">건강 데이터가 없습니다</p>
              <p className="text-sm">건강 데이터를 입력하면 트렌드 차트가 표시됩니다</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderGoalsSection = () => (
    <div className="space-y-6">
      {/* 목표 헤더 */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">목표 관리</h2>
        <button
          onClick={navigateToGoals}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <FaBullseye className="h-4 w-4" />
          <span>목표 관리</span>
        </button>
      </div>

      {/* 목표 목록 */}
      {goals.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
          <FaBullseye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">아직 설정된 목표가 없습니다</h3>
          <p className="text-gray-600 mb-4">첫 번째 목표를 설정해보세요!</p>
          <button
            onClick={navigateToGoals}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            목표 설정하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.slice(0, 3).map((goal) => (
            <div key={goal.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow" onClick={navigateToGoals}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{goal.title}</h3>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    goal.priority === 'high' ? 'bg-red-100 text-red-800' :
                    goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {goal.priority === 'high' ? '높음' : goal.priority === 'medium' ? '보통' : '낮음'}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">현재값:</span>
                  <span className="font-medium">{goal.currentValue}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">목표값:</span>
                  <span className="font-medium">{goal.targetValue}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">목표일:</span>
                  <span className="font-medium">{new Date(goal.targetDate).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">진행률</span>
                  <span className="text-sm font-bold text-blue-600">
                    {Math.round((goal.currentValue / goal.targetValue) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((goal.currentValue / goal.targetValue) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderChatSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FaComments className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">AI 건강 상담</h2>
        </div>
        <button
          onClick={() => setActiveSection('dashboard')}
          className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
        >
          대시보드로 돌아가기
        </button>
      </div>

      {/* 채팅 히스토리 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 h-96 overflow-y-auto">
        {chatHistory.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <FaBrain className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">AI와 대화를 시작해보세요!</p>
              <p className="text-sm">건강에 대해 궁금한 것을 물어보세요.</p>
              <div className="mt-4 space-y-2">
                <p className="text-sm text-gray-500">예시 질문:</p>
                <p className="text-sm text-gray-500">• "이번 주 건강 상태 요약해줘"</p>
                <p className="text-sm text-gray-500">• "최근 수면 패턴은 어때?"</p>
                <p className="text-sm text-gray-500">• "운동 추천해줘"</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-900 border border-gray-200'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 채팅 입력 */}
      <div className="flex space-x-2">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="건강에 대해 궁금한 것을 물어보세요..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={sendChatMessage}
          disabled={!chatInput.trim()}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          전송
        </button>
      </div>
    </div>
  );


  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">건강 관리 대시보드</h1>
          <p className="text-gray-600">AI가 분석한 건강 상태와 목표 관리를 한 곳에서 확인하세요.</p>
        </div>

        {/* 알림 메시지 */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
            <FaExclamationTriangle className="h-5 w-5 text-red-500" />
            <span className="text-red-700">{error}</span>
          </div>
        )}
        
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-3">
            <FaCheckCircle className="h-5 w-5 text-green-500" />
            <span className="text-green-700">{success}</span>
          </div>
        )}

        {/* 탭 네비게이션 */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'dashboard', label: '대시보드', icon: FaChartLine },
              { id: 'goals', label: '목표 관리', icon: FaBullseye },
              { id: 'chat', label: 'AI 챗봇', icon: FaComments }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`flex items-center space-x-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                  activeSection === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* 탭 컨텐츠 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            {activeSection === 'dashboard' && renderDashboardSection()}
            {activeSection === 'goals' && renderGoalsSection()}
            {activeSection === 'chat' && renderChatSection()}
          </div>
        </div>
      </div>
    </div>
  );
}
