import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FaUser, FaEnvelope, FaPhone, FaLock, FaBell, FaShieldAlt, FaTrash, 
  FaDownload, FaSave, FaSpinner, FaCheck, FaExclamationTriangle, 
  FaEye, FaEyeSlash, FaKey, FaCog, FaDatabase, FaSignOutAlt 
} from 'react-icons/fa';
import authService from '../../services/authService';

// 개인정보 설정 스키마
const personalInfoSchema = z.object({
  name: z.string().min(2, '이름은 최소 2자 이상이어야 합니다.'),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/, '유효한 전화번호를 입력해주세요.'),
});

// 이메일 변경 스키마
const emailChangeSchema = z.object({
  newEmail: z.string().email('유효한 이메일 주소를 입력해주세요.'),
  currentPassword: z.string().min(1, '현재 비밀번호를 입력해주세요.'),
});

// 비밀번호 변경 스키마
const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, '현재 비밀번호를 입력해주세요.'),
  newPassword: z.string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      '비밀번호는 대문자, 소문자, 숫자, 특수문자를 포함해야 합니다.'),
  confirmPassword: z.string().min(8, '비밀번호 확인은 최소 8자 이상이어야 합니다.'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다.',
  path: ['confirmPassword'],
});

export default function Settings() {
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [requiresReauth, setRequiresReauth] = useState(false);
  const [reauthStep, setReauthStep] = useState(''); // 'email', 'password', 'delete'

  // 폼 설정
  const personalForm = useForm({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: { name: '', phone: '' },
    mode: 'onChange'
  });

  const emailForm = useForm({
    resolver: zodResolver(emailChangeSchema),
    defaultValues: { newEmail: '', currentPassword: '' },
    mode: 'onChange'
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onChange'
  });

  // 사용자 정보 로드
  useEffect(() => {
    const loadUserData = async () => {
      try {
        // 먼저 로컬 사용자 정보 확인
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
          personalForm.reset({
            name: currentUser.name || '',
            phone: currentUser.phone || ''
          });
        } else {
          // 사용자 정보가 없으면 서버에서 다시 로드
          const response = await authService.getProfile();
          if (response.success && response.data) {
            authService.saveCurrentUser(response.data);
            personalForm.reset({
              name: response.data.name || '',
              phone: response.data.phone || ''
            });
          }
        }
      } catch (error) {
        console.error('사용자 정보 로드 실패:', error);
        if (error.message.includes('403') || error.message.includes('401')) {
          setError('인증이 필요합니다. 다시 로그인해주세요.');
          navigate('/signin');
        } else {
          setError('사용자 정보를 불러오는데 실패했습니다.');
        }
      }
    };

    loadUserData();
  }, []);

  // 개인정보 업데이트
  const handlePersonalInfoUpdate = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.updateProfile(data);
      
      if (response.success) {
        setSuccess('개인정보가 성공적으로 업데이트되었습니다.');
      } else {
        setError(response.message || '개인정보 업데이트에 실패했습니다.');
      }
    } catch (error) {
      console.error('개인정보 업데이트 에러:', error);
      setError('개인정보 업데이트 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 이메일 변경 (재인증 필요)
  const handleEmailChange = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 재인증 요청
      setRequiresReauth(true);
      setReauthStep('email');
      setLoading(false);
    } catch (error) {
      console.error('이메일 변경 에러:', error);
      setError('이메일 변경 중 오류가 발생했습니다.');
      setLoading(false);
    }
  };

  // 비밀번호 변경 (재인증 필요)
  const handlePasswordChange = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 재인증 요청
      setRequiresReauth(true);
      setReauthStep('password');
      setLoading(false);
    } catch (error) {
      console.error('비밀번호 변경 에러:', error);
      setError('비밀번호 변경 중 오류가 발생했습니다.');
      setLoading(false);
    }
  };

  // 재인증 처리
  const handleReauth = async (password) => {
    setLoading(true);
    setError('');

    try {
      // 현재 비밀번호 확인
      const response = await authService.signIn(user.email, password);
      
      if (response.success) {
        setRequiresReauth(false);
        
        // 재인증 성공 후 원래 작업 수행
        if (reauthStep === 'email') {
          await performEmailChange(emailForm.getValues());
        } else if (reauthStep === 'password') {
          await performPasswordChange(passwordForm.getValues());
        } else if (reauthStep === 'delete') {
          await performAccountDeletion();
        }
      } else {
        setError('비밀번호가 올바르지 않습니다.');
      }
    } catch (error) {
      setError('재인증 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 실제 이메일 변경 수행
  const performEmailChange = async (data) => {
    try {
      const response = await authService.updateEmail(data.newEmail);
      
      if (response.success) {
        setSuccess('이메일이 성공적으로 변경되었습니다.');
        emailForm.reset();
      } else {
        setError(response.message || '이메일 변경에 실패했습니다.');
      }
    } catch (error) {
      setError('이메일 변경 중 오류가 발생했습니다.');
    }
  };

  // 실제 비밀번호 변경 수행
  const performPasswordChange = async (data) => {
    try {
      const response = await authService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });
      
      if (response.success) {
        setSuccess('비밀번호가 성공적으로 변경되었습니다.');
        passwordForm.reset();
      } else {
        setError(response.message || '비밀번호 변경에 실패했습니다.');
      }
    } catch (error) {
      setError('비밀번호 변경 중 오류가 발생했습니다.');
    }
  };

  // 계정 삭제
  const handleAccountDeletion = () => {
    setRequiresReauth(true);
    setReauthStep('delete');
  };

  // 실제 계정 삭제 수행
  const performAccountDeletion = async () => {
    try {
      const response = await authService.deleteAccount();
      
      if (response.success) {
        setSuccess('계정이 성공적으로 삭제되었습니다.');
        setTimeout(() => {
          authService.signOut();
          navigate('/');
        }, 2000);
      } else {
        setError(response.message || '계정 삭제에 실패했습니다.');
      }
    } catch (error) {
      setError('계정 삭제 중 오류가 발생했습니다.');
    }
  };

  // 데이터 내보내기
  const handleDataExport = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.exportUserData();
      
      if (response.success) {
        // 데이터 다운로드
        const blob = new Blob([JSON.stringify(response.data, null, 2)], {
          type: 'application/json'
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `helthapp-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        setSuccess('데이터가 성공적으로 내보내졌습니다.');
      } else {
        setError(response.message || '데이터 내보내기에 실패했습니다.');
      }
    } catch (error) {
      setError('데이터 내보내기 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'personal', label: '개인정보', icon: FaUser },
    { id: 'security', label: '보안', icon: FaShieldAlt },
    { id: 'notifications', label: '알림', icon: FaBell },
    { id: 'data', label: '데이터 관리', icon: FaDatabase },
  ];

  const renderPersonalInfo = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">개인정보</h3>
        <form onSubmit={personalForm.handleSubmit(handlePersonalInfoUpdate)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">이름</label>
            <input
              type="text"
              {...personalForm.register('name')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {personalForm.formState.errors.name && (
              <p className="mt-1 text-sm text-red-600">{personalForm.formState.errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">전화번호</label>
            <input
              type="tel"
              {...personalForm.register('phone')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="010-1234-5678"
            />
            {personalForm.formState.errors.phone && (
              <p className="mt-1 text-sm text-red-600">{personalForm.formState.errors.phone.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !personalForm.formState.isValid}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? <FaSpinner className="animate-spin mr-2" /> : <FaSave className="mr-2" />}
            저장
          </button>
        </form>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">이메일 변경</h3>
        <form onSubmit={emailForm.handleSubmit(handleEmailChange)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">현재 이메일</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">새 이메일</label>
            <input
              type="email"
              {...emailForm.register('newEmail')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {emailForm.formState.errors.newEmail && (
              <p className="mt-1 text-sm text-red-600">{emailForm.formState.errors.newEmail.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !emailForm.formState.isValid}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? <FaSpinner className="animate-spin mr-2" /> : <FaEnvelope className="mr-2" />}
            이메일 변경
          </button>
        </form>
      </div>

      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">비밀번호 변경</h3>
        <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">현재 비밀번호</label>
            <div className="relative">
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                {...passwordForm.register('currentPassword')}
                className="mt-1 block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <FaEyeSlash className="h-4 w-4 text-gray-400" /> : <FaEye className="h-4 w-4 text-gray-400" />}
              </button>
            </div>
            {passwordForm.formState.errors.currentPassword && (
              <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">새 비밀번호</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                {...passwordForm.register('newPassword')}
                className="mt-1 block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <FaEyeSlash className="h-4 w-4 text-gray-400" /> : <FaEye className="h-4 w-4 text-gray-400" />}
              </button>
            </div>
            {passwordForm.formState.errors.newPassword && (
              <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">비밀번호 확인</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                {...passwordForm.register('confirmPassword')}
                className="mt-1 block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash className="h-4 w-4 text-gray-400" /> : <FaEye className="h-4 w-4 text-gray-400" />}
              </button>
            </div>
            {passwordForm.formState.errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !passwordForm.formState.isValid}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? <FaSpinner className="animate-spin mr-2" /> : <FaKey className="mr-2" />}
            비밀번호 변경
          </button>
        </form>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">알림 설정</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">이메일 알림</h4>
              <p className="text-sm text-gray-500">목표 달성률, 건강 데이터 업데이트 등</p>
            </div>
            <input type="checkbox" className="h-4 w-4 text-blue-600" defaultChecked />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">푸시 알림</h4>
              <p className="text-sm text-gray-500">실시간 알림 및 리마인더</p>
            </div>
            <input type="checkbox" className="h-4 w-4 text-blue-600" defaultChecked />
          </div>
        </div>
      </div>
    </div>
  );

  const renderDataManagement = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">데이터 관리</h3>
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <div className="flex items-center">
              <FaDownload className="h-5 w-5 text-blue-400 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-blue-800">데이터 내보내기</h4>
                <p className="text-sm text-blue-700">모든 개인 데이터를 JSON 형식으로 다운로드</p>
              </div>
            </div>
            <button
              onClick={handleDataExport}
              disabled={loading}
              className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? <FaSpinner className="animate-spin mr-2" /> : <FaDownload className="mr-2" />}
              데이터 내보내기
            </button>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex items-center">
              <FaTrash className="h-5 w-5 text-red-400 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-red-800">계정 삭제</h4>
                <p className="text-sm text-red-700">모든 데이터가 영구적으로 삭제됩니다. 30일 유예 기간이 있습니다.</p>
              </div>
            </div>
            <button
              onClick={handleAccountDeletion}
              className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center"
            >
              <FaTrash className="mr-2" />
              계정 삭제
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderReauthModal = () => (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <FaShieldAlt className="h-6 w-6 text-red-600" />
          </div>
          <div className="mt-2 px-7 py-3">
            <h3 className="text-lg font-medium text-gray-900 text-center">
              보안 확인
            </h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-sm text-gray-500 text-center">
                {reauthStep === 'email' && '이메일 변경을 위해 현재 비밀번호를 입력해주세요.'}
                {reauthStep === 'password' && '비밀번호 변경을 위해 현재 비밀번호를 입력해주세요.'}
                {reauthStep === 'delete' && '계정 삭제를 위해 현재 비밀번호를 입력해주세요.'}
              </p>
            </div>
            <div className="mt-4">
              <input
                type="password"
                placeholder="현재 비밀번호"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleReauth(e.target.value);
                  }
                }}
              />
            </div>
            <div className="items-center px-4 py-3">
              <button
                onClick={() => setRequiresReauth(false)}
                className="px-4 py-2 bg-gray-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 mr-2"
              >
                취소
              </button>
              <button
                onClick={() => {
                  const password = document.querySelector('input[type="password"]').value;
                  handleReauth(password);
                }}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300 disabled:opacity-50"
              >
                {loading ? <FaSpinner className="animate-spin mx-auto" /> : '확인'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-8">설정</h1>

            {/* 탭 네비게이션 */}
            <div className="border-b border-gray-200 mb-8">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center`}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* 에러 및 성공 메시지 */}
            {error && (
              <div className="mb-4 rounded-md bg-red-50 p-4">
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
              <div className="mb-4 rounded-md bg-green-50 p-4">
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

            {/* 탭 컨텐츠 */}
            {activeTab === 'personal' && renderPersonalInfo()}
            {activeTab === 'security' && renderSecurity()}
            {activeTab === 'notifications' && renderNotifications()}
            {activeTab === 'data' && renderDataManagement()}
          </div>
        </div>
      </div>

      {/* 재인증 모달 */}
      {requiresReauth && renderReauthModal()}
    </div>
  );
}